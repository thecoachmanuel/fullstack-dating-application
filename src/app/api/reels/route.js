import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/db';
import Reel from '@/models/Reel';
import { getAuthUser } from '@/lib/auth';

export async function GET(req) {
  try {
    await connectToDatabase();
    const { searchParams } = new URL(req.url);
    const page = parseInt(searchParams.get('page') || '1', 10);
    const limit = parseInt(searchParams.get('limit') || '10', 10);
    const skip = (page - 1) * limit;

    const reels = await Reel.find({})
      .populate('creatorId', 'name photos isVerified subscriptionTier')
      .sort({ viewsCount: -1, createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Reel.countDocuments({});

    return NextResponse.json({
      reels,
      pagination: {
        page,
        limit,
        total,
      },
    });
  } catch (error) {
    console.error('Fetch reels error:', error);
    return NextResponse.json({ error: 'Failed to fetch reels' }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    const auth = await getAuthUser(req);
    if (!auth) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { videoUrl, thumbnailUrl, caption, musicTitle } = await req.json();
    if (!videoUrl) {
      return NextResponse.json({ error: 'videoUrl is required' }, { status: 400 });
    }

    await connectToDatabase();

    const reel = await Reel.create({
      creatorId: auth.userId,
      videoUrl,
      thumbnailUrl: thumbnailUrl || '',
      caption: caption || '',
      musicTitle: musicTitle || 'Original Audio',
    });

    const populatedReel = await Reel.findById(reel._id).populate(
      'creatorId',
      'name photos isVerified subscriptionTier'
    );

    return NextResponse.json({ reel: populatedReel }, { status: 201 });
  } catch (error) {
    console.error('Create reel error:', error);
    return NextResponse.json({ error: error.message || 'Failed to create reel' }, { status: 500 });
  }
}
