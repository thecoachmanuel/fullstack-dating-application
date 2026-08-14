import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/db';
import VirtualGift from '@/models/VirtualGift';
import UserGift from '@/models/UserGift';
import Wallet from '@/models/Wallet';
import Transaction from '@/models/Transaction';
import User from '@/models/User';
import { getAuthUser } from '@/lib/auth';
import { sendPushNotification } from '@/lib/push';

export async function POST(req) {
  try {
    const auth = await getAuthUser(req);
    if (!auth) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { giftId, recipientId, message } = await req.json();

    if (!giftId || !recipientId) {
      return NextResponse.json({ error: 'giftId and recipientId are required' }, { status: 400 });
    }

    if (auth.userId === recipientId) {
      return NextResponse.json({ error: 'Cannot send gift to yourself' }, { status: 400 });
    }

    await connectToDatabase();

    const gift = await VirtualGift.findById(giftId);
    if (!gift) {
      return NextResponse.json({ error: 'Gift not found' }, { status: 404 });
    }

    const senderWallet = await Wallet.findOne({ userId: auth.userId });
    if (!senderWallet || senderWallet.balance < gift.cost) {
      return NextResponse.json({ error: 'Insufficient wallet balance' }, { status: 400 });
    }

    let recipientWallet = await Wallet.findOne({ userId: recipientId });
    if (!recipientWallet) {
      recipientWallet = await Wallet.create({ userId: recipientId, balance: 0 });
    }

    // Deduct from sender, credit 70% to recipient (30% platform commission)
    senderWallet.balance -= gift.cost;
    const recipientEarning = gift.cost * 0.7;
    recipientWallet.balance += recipientEarning;

    await senderWallet.save();
    await recipientWallet.save();

    // Create UserGift record
    const userGift = await UserGift.create({
      senderId: auth.userId,
      recipientId,
      giftId: gift._id,
      message: message || '',
      cost: gift.cost,
    });

    // Create transaction records
    await Transaction.create({
      userId: auth.userId,
      type: 'gift',
      amount: -gift.cost,
      currency: senderWallet.currency,
      recipientId,
      status: 'completed',
      description: `Sent gift: ${gift.icon} ${gift.name}`,
    });

    await Transaction.create({
      userId: recipientId,
      type: 'gift',
      amount: recipientEarning,
      currency: recipientWallet.currency,
      recipientId: auth.userId,
      status: 'completed',
      description: `Received gift: ${gift.icon} ${gift.name}`,
    });

    const sender = await User.findById(auth.userId);

    // Send push notification
    await sendPushNotification({
      userId: recipientId,
      senderId: auth.userId,
      type: 'gift',
      title: `You received a gift! ${gift.icon}`,
      message: `${sender?.name || 'Someone'} sent you a ${gift.name}!`,
      link: '/wallet',
    });

    return NextResponse.json({
      success: true,
      message: `Gift ${gift.name} sent successfully!`,
      userGift,
      newBalance: senderWallet.balance,
    });
  } catch (error) {
    console.error('Send gift error:', error);
    return NextResponse.json({ error: error.message || 'Failed to send gift' }, { status: 500 });
  }
}
