import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/db';
import Reel from '@/models/Reel';
import UserInteraction from '@/models/UserInteraction';
import { getAuthUser } from '@/lib/auth';

export async function POST(req, { params }) {
  try {
    const { id } = await params;
    const { watchTime = 5 } = await req.json();
    const auth = await getAuthUser(req);

    await connectToDatabase();

    await Reel.findByIdAndUpdate(id, { $inc: { viewsCount: 1 } });

    if (auth) {
      await UserInteraction.create({
        userId: auth.userId,
        contentType: 'reel',
        contentId: id,
        interactionType: 'watch_time',
        interactionValue: Number(watchTime),
      });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Reel view track error:', error);
    return NextResponse.json({ error: 'Failed to record view' }, { status: 500 });
  }
}
