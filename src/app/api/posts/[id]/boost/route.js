import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/db';
import Post from '@/models/Post';
import Wallet from '@/models/Wallet';
import Transaction from '@/models/Transaction';
import { getAuthUser } from '@/lib/auth';

export async function POST(req, { params }) {
  try {
    const auth = await getAuthUser(req);
    if (!auth) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    const { tier = 'standard', durationHours = 24 } = await req.json();

    const tierCosts = {
      basic: 5,
      standard: 15,
      ultra: 35,
    };

    const cost = tierCosts[tier] || 15;

    await connectToDatabase();

    const post = await Post.findById(id);
    if (!post) {
      return NextResponse.json({ error: 'Post not found' }, { status: 404 });
    }

    if (post.authorId.toString() !== auth.userId && auth.role !== 'admin') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    // Check user wallet
    const wallet = await Wallet.findOne({ userId: auth.userId });
    if (!wallet || wallet.balance < cost) {
      return NextResponse.json({ error: 'Insufficient wallet balance' }, { status: 400 });
    }

    // Deduct wallet balance
    wallet.balance -= cost;
    await wallet.save();

    // Create transaction log
    await Transaction.create({
      userId: auth.userId,
      type: 'boost',
      amount: cost,
      currency: wallet.currency,
      status: 'completed',
      description: `Post boost (${tier} tier, ${durationHours} hours)`,
    });

    const boostedUntil = new Date(Date.now() + durationHours * 60 * 60 * 1000);
    post.isBoosted = true;
    post.boostedUntil = boostedUntil;
    post.boostTier = tier;
    await post.save();

    return NextResponse.json({
      success: true,
      message: 'Post boosted successfully!',
      post,
      newBalance: wallet.balance,
    });
  } catch (error) {
    console.error('Boost post error:', error);
    return NextResponse.json({ error: error.message || 'Failed to boost post' }, { status: 500 });
  }
}
