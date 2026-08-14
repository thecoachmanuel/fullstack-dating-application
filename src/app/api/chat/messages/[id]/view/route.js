import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/db';
import Message from '@/models/Message';
import { getAuthUser } from '@/lib/auth';

export async function POST(req, { params }) {
  try {
    const auth = await getAuthUser(req);
    if (!auth) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    await connectToDatabase();

    const message = await Message.findById(id);
    if (!message) {
      return NextResponse.json({ error: 'Message not found' }, { status: 404 });
    }

    if (!message.isViewOnce) {
      return NextResponse.json({ success: true });
    }

    // Mark as viewed by this user
    const alreadyViewed = message.viewedBy.some((v) => v.userId.toString() === auth.userId);
    if (!alreadyViewed) {
      message.viewedBy.push({ userId: auth.userId, viewedAt: new Date() });
      await message.save();
    }

    return NextResponse.json({ success: true, viewed: true });
  } catch (error) {
    console.error('Mark message viewed error:', error);
    return NextResponse.json({ error: 'Failed to record view' }, { status: 500 });
  }
}
