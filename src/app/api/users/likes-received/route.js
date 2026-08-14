import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/db';
import Like from '@/models/Like';
import User from '@/models/User';
import { getAuthUser } from '@/lib/auth';

export async function GET(req) {
  try {
    const auth = await getAuthUser(req);
    if (!auth) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await connectToDatabase();

    const currentUser = await User.findById(auth.userId);
    if (!currentUser) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Find likes received by current user where match is not yet completed
    const likesReceived = await Like.find({
      likedId: auth.userId,
      isMatch: false,
    })
      .populate('likerId', 'name photos age bio location isVerified subscriptionTier')
      .sort({ createdAt: -1 });

    const count = likesReceived.length;
    const isVipOrElite = currentUser.subscriptionTier === 'vip' || currentUser.subscriptionTier === 'elite';

    if (!isVipOrElite) {
      // Return teaser for free tier users
      return NextResponse.json({
        locked: true,
        count,
        users: [],
        message: '🔒 Upgrade to VIP Gold to unlock who liked you before swiping!',
      });
    }

    const users = likesReceived.map((l) => l.likerId).filter(Boolean);

    return NextResponse.json({
      locked: false,
      count,
      users,
    });
  } catch (error) {
    console.error('Fetch likes received error:', error);
    return NextResponse.json({ error: 'Failed to fetch incoming likes' }, { status: 500 });
  }
}
