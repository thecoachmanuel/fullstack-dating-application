import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/db';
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

    const { recipientId, amount, note } = await req.json();
    const transferAmount = Number(amount);

    if (!recipientId || !transferAmount || transferAmount <= 0) {
      return NextResponse.json({ error: 'Valid recipient and amount are required' }, { status: 400 });
    }

    if (auth.userId === recipientId) {
      return NextResponse.json({ error: 'Cannot transfer funds to yourself' }, { status: 400 });
    }

    await connectToDatabase();

    const senderWallet = await Wallet.findOne({ userId: auth.userId });
    if (!senderWallet || senderWallet.balance < transferAmount) {
      return NextResponse.json({ error: 'Insufficient wallet balance' }, { status: 400 });
    }

    let recipientWallet = await Wallet.findOne({ userId: recipientId });
    if (!recipientWallet) {
      recipientWallet = await Wallet.create({ userId: recipientId, balance: 0 });
    }

    // Execute transfer
    senderWallet.balance -= transferAmount;
    recipientWallet.balance += transferAmount;

    await senderWallet.save();
    await recipientWallet.save();

    // Log sender transaction (debit)
    await Transaction.create({
      userId: auth.userId,
      type: 'transfer',
      amount: -transferAmount,
      currency: senderWallet.currency,
      recipientId,
      status: 'completed',
      description: `Transfer to user: ${note || 'Personal transfer'}`,
    });

    // Log recipient transaction (credit)
    await Transaction.create({
      userId: recipientId,
      type: 'transfer',
      amount: transferAmount,
      currency: recipientWallet.currency,
      recipientId: auth.userId,
      status: 'completed',
      description: `Received transfer: ${note || 'Personal transfer'}`,
    });

    const sender = await User.findById(auth.userId);

    // Notify recipient
    await sendPushNotification({
      userId: recipientId,
      senderId: auth.userId,
      type: 'wallet',
      title: 'Money Received! 💰',
      message: `${sender?.name || 'Someone'} sent you $${transferAmount.toFixed(2)}.`,
      link: '/wallet',
    });

    return NextResponse.json({
      success: true,
      message: 'Transfer completed successfully',
      newBalance: senderWallet.balance,
    });
  } catch (error) {
    console.error('Transfer funds error:', error);
    return NextResponse.json({ error: error.message || 'Transfer failed' }, { status: 500 });
  }
}
