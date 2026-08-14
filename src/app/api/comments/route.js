import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/db';
import Comment from '@/models/Comment';
import Post from '@/models/Post';
import Reel from '@/models/Reel';
import User from '@/models/User';
import { getAuthUser } from '@/lib/auth';
import { sendPushNotification } from '@/lib/push';

export async function POST(req) {
  try {
    const auth = await getAuthUser(req);
    if (!auth) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { targetType, targetId, text } = await req.json();

    if (!targetType || !targetId || !text) {
      return NextResponse.json({ error: 'targetType, targetId, and text are required' }, { status: 400 });
    }

    await connectToDatabase();

    const comment = await Comment.create({
      targetType,
      targetId,
      authorId: auth.userId,
      text,
    });

    // Increment count on target
    let targetAuthorId = null;
    if (targetType === 'post') {
      const post = await Post.findByIdAndUpdate(targetId, { $inc: { commentsCount: 1 } });
      targetAuthorId = post?.authorId;
    } else if (targetType === 'reel') {
      const reel = await Reel.findByIdAndUpdate(targetId, { $inc: { commentsCount: 1 } });
      targetAuthorId = reel?.creatorId;
    }

    // Send push notification to target author
    if (targetAuthorId && targetAuthorId.toString() !== auth.userId) {
      const commenter = await User.findById(auth.userId);
      await sendPushNotification({
        userId: targetAuthorId,
        senderId: auth.userId,
        type: 'message',
        title: 'New Comment 💬',
        message: `${commenter?.name || 'Someone'} commented on your ${targetType}.`,
        link: targetType === 'post' ? `/profile/${targetAuthorId}` : `/reels`,
      });
    }

    const populatedComment = await Comment.findById(comment._id).populate('authorId', 'name photos isVerified');

    return NextResponse.json({ comment: populatedComment }, { status: 201 });
  } catch (error) {
    console.error('Create comment error:', error);
    return NextResponse.json({ error: error.message || 'Failed to create comment' }, { status: 500 });
  }
}
