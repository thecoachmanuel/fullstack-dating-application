import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/db';
import User from '@/models/User';
import Post from '@/models/Post';

export async function GET(req, { params }) {
  try {
    const { id } = await params;
    await connectToDatabase();

    const user = await User.findById(id).select('-passwordHash');
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Fetch user posts
    const posts = await Post.find({ authorId: user._id }).sort({ createdAt: -1 });

    return NextResponse.json({ user, posts });
  } catch (error) {
    console.error('Fetch single user error:', error);
    return NextResponse.json({ error: 'Failed to fetch user' }, { status: 500 });
  }
}
