import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/db';
import Like from '@/models/Like';
import { getAuthUser } from '@/lib/auth';

export async function GET(req) {
  try {
    const auth = await getAuthUser(req);
    if (!auth) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await connectToDatabase();

    // Find all matches where current user is liker or liked
    const matches = await Like.find({
      isMatch: true,
      $or: [{ likerId: auth.userId }, { likedId: auth.userId }],
    })
      .populate('likerId', 'name photos bio age lastSeen isOnline subscriptionTier')
      .populate('likedId', 'name photos bio age lastSeen isOnline subscriptionTier')
      .sort({ matchedAt: -1, createdAt: -1 });

    const seenUsers = new Set();
    const formattedMatches = [];

    for (const m of matches) {
      if (!m.likerId || !m.likedId) continue;

      const isLiker = m.likerId._id.toString() === auth.userId;
      const otherUser = isLiker ? m.likedId : m.likerId;
      const otherUserId = otherUser._id.toString();

      if (!seenUsers.has(otherUserId)) {
        seenUsers.add(otherUserId);
        formattedMatches.push({
          id: m._id,
          matchedAt: m.matchedAt || m.createdAt,
          user: otherUser,
        });
      }
    }

    return NextResponse.json({ matches: formattedMatches });
  } catch (error) {
    console.error('Fetch matches error:', error);
    return NextResponse.json({ error: 'Failed to fetch matches' }, { status: 500 });
  }
}
