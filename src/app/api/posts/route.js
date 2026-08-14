import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/db';
import Post from '@/models/Post';
import User from '@/models/User';
import { getAuthUser } from '@/lib/auth';

export async function GET(req) {
  try {
    const auth = await getAuthUser(req);
    await connectToDatabase();

    const { searchParams } = new URL(req.url);
    const authorId = searchParams.get('authorId');
    const page = parseInt(searchParams.get('page') || '1', 10);
    const limit = parseInt(searchParams.get('limit') || '20', 10);
    const skip = (page - 1) * limit;

    let query = {};

    if (authorId) {
      query.authorId = authorId;
    } else if (auth) {
      const currentUser = await User.findById(auth.userId);
      if (currentUser?.blockedUsers?.length > 0) {
        query.authorId = { $nin: currentUser.blockedUsers };
      }
    }

    // Sort boosted posts first, then newest
    const posts = await Post.find(query)
      .populate('authorId', 'name photos isVerified subscriptionTier')
      .sort({ isBoosted: -1, createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Post.countDocuments(query);

    return NextResponse.json({
      posts,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('Fetch posts error:', error);
    return NextResponse.json({ error: 'Failed to fetch posts' }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    const auth = await getAuthUser(req);
    if (!auth) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { content, mediaUrls, mediaType, tags } = await req.json();

    if (!content && (!mediaUrls || mediaUrls.length === 0)) {
      return NextResponse.json({ error: 'Post content or media is required' }, { status: 400 });
    }

    await connectToDatabase();

    const newPost = await Post.create({
      authorId: auth.userId,
      content: content || '',
      mediaUrls: mediaUrls || [],
      mediaType: mediaType || (mediaUrls?.length ? 'image' : 'text'),
      tags: tags || [],
    });

    const populatedPost = await Post.findById(newPost._id).populate(
      'authorId',
      'name photos isVerified subscriptionTier'
    );

    return NextResponse.json({ post: populatedPost }, { status: 201 });
  } catch (error) {
    console.error('Create post error:', error);
    return NextResponse.json({ error: error.message || 'Failed to create post' }, { status: 500 });
  }
}
