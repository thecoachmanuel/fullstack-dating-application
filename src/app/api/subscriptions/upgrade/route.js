import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/db';
import User from '@/models/User';
import Wallet from '@/models/Wallet';
import Transaction from '@/models/Transaction';
import Notification from '@/models/Notification';
import { getAuthUser } from '@/lib/auth';

const TIER_PRICES = {
  free: 0,
  vip: 19.99,
  elite: 49.99,
};

const TIER_NAMES = {
  free: 'Standard Free',
  vip: 'VIP Gold',
  elite: 'Elite Super VIP',
};

export async function POST(req) {
  try {
    const auth = await getAuthUser(req);
    if (!auth) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { tier } = await req.json();
    if (!['free', 'vip', 'elite'].includes(tier)) {
      return NextResponse.json({ error: 'Invalid subscription tier' }, { status: 400 });
    }

    await connectToDatabase();

    const user = await User.findById(auth.userId);
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    if (user.subscriptionTier === tier) {
      return NextResponse.json({ error: `You are already subscribed to ${TIER_NAMES[tier]}` }, { status: 400 });
    }

    const price = TIER_PRICES[tier];

    if (price > 0) {
      let wallet = await Wallet.findOne({ userId: auth.userId });
      if (!wallet || wallet.balance < price) {
        return NextResponse.json({
          error: `Insufficient wallet balance ($${wallet?.balance?.toFixed(2) || '0.00'}). Please add at least $${price.toFixed(2)} to upgrade.`,
        }, { status: 400 });
      }

      // Deduct balance and create transaction
      wallet.balance -= price;
      await wallet.save();

      await Transaction.create({
        userId: auth.userId,
        amount: -price,
        type: 'subscription',
        status: 'completed',
        currency: 'USD',
        description: `Upgraded to ${TIER_NAMES[tier]} plan`,
      });
    }

    // Update user subscription tier, badges and karma points
    user.subscriptionTier = tier;
    if (tier === 'vip' && !user.badges.includes('VIP Gold')) {
      user.badges.push('VIP Gold');
    }
    if (tier === 'elite' && !user.badges.includes('Elite Diamond')) {
      user.badges.push('Elite Diamond');
    }
    user.profileScore = (user.profileScore || 100) + (tier === 'elite' ? 500 : tier === 'vip' ? 200 : 0);
    await user.save();

    // Create Notification
    await Notification.create({
      userId: auth.userId,
      type: 'system',
      title: `🎉 ${TIER_NAMES[tier]} Activated!`,
      message: `Your account has been upgraded to ${TIER_NAMES[tier]}. Enjoy all your exclusive tier privileges!`,
      link: '/subscriptions',
    });

    return NextResponse.json({
      success: true,
      message: `Successfully upgraded to ${TIER_NAMES[tier]}!`,
      user: {
        subscriptionTier: user.subscriptionTier,
        badges: user.badges,
        profileScore: user.profileScore,
      },
    });
  } catch (error) {
    console.error('Subscription upgrade error:', error);
    return NextResponse.json({ error: error.message || 'Failed to process subscription' }, { status: 500 });
  }
}
