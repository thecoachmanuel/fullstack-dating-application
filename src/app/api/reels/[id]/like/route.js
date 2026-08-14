import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/db';
import Reel from '@/models/Reel';
import UserInteraction from '@/models/UserInteraction';
import { getAuthUser } from '@/lib/auth';

export async function POST(req, { params }) {
  try {
    const auth = await getAuthUser(req);
    if (!auth) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    await connectToDatabase();

    const reel = await Reel.findById(id);
    if (!reel) {
      return NextResponse.json({ error: 'Reel not found' }, { status: 404 });
    }

    const isLiked = reel.likes.includes(auth.userId);

    if (isLiked) {
      reel.likes.pull(auth.userId);
      reel.likesCount = Math.max(0, reel.likesCount - 1);
    } else {
      reel.likes.addToSet(auth.userId);
      reel.likesCount += 1;

      // Track interaction for AI algorithmic feed
      await UserInteraction.create({
        userId: auth.userId,
        contentType: 'reel',
        contentId: reel._id,
        interactionType: 'like',
        interactionValue: 2,
      });
    }

    await reel.save();

    return NextResponse.json({
      isLiked: !isLiked,
      likesCount: reel.likesCount,
    });
  } catch (error) {
    console.error('Like reel error:', error);
    return NextResponse.json({ error: 'Failed to like reel' }, { status: 500 });
  }
}
