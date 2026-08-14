import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/db';
import User from '@/models/User';
import { getAuthUser } from '@/lib/auth';

export async function POST(req) {
  try {
    const auth = await getAuthUser(req);
    if (!auth) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { targetUserId, action } = await req.json(); // action: 'block' or 'unblock'
    if (!targetUserId) {
      return NextResponse.json({ error: 'targetUserId is required' }, { status: 400 });
    }

    await connectToDatabase();

    if (action === 'unblock') {
      await User.findByIdAndUpdate(auth.userId, {
        $pull: { blockedUsers: targetUserId },
      });
      return NextResponse.json({ success: true, message: 'User unblocked' });
    } else {
      await User.findByIdAndUpdate(auth.userId, {
        $addToSet: { blockedUsers: targetUserId },
      });
      return NextResponse.json({ success: true, message: 'User blocked' });
    }
  } catch (error) {
    console.error('Block user error:', error);
    return NextResponse.json({ error: 'Failed to update block list' }, { status: 500 });
  }
}
