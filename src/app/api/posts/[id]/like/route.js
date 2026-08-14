import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/db';
import Post from '@/models/Post';
import User from '@/models/User';
import UserInteraction from '@/models/UserInteraction';
import { getAuthUser } from '@/lib/auth';
import { sendPushNotification } from '@/lib/push';

export async function POST(req, { params }) {
  try {
    const auth = await getAuthUser(req);
    if (!auth) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    await connectToDatabase();

    const post = await Post.findById(id);
    if (!post) {
      return NextResponse.json({ error: 'Post not found' }, { status: 404 });
    }

    const isLiked = post.likes.includes(auth.userId);

    if (isLiked) {
      post.likes.pull(auth.userId);
      post.likesCount = Math.max(0, post.likesCount - 1);
    } else {
      post.likes.addToSet(auth.userId);
      post.likesCount += 1;

      // Track interaction for AI algorithm
      await UserInteraction.create({
        userId: auth.userId,
        contentType: 'post',
        contentId: post._id,
        interactionType: 'like',
        interactionValue: 2,
      });

      // Send push notification if not liking own post
      if (post.authorId.toString() !== auth.userId) {
        const liker = await User.findById(auth.userId);
        await sendPushNotification({
          userId: post.authorId,
          senderId: auth.userId,
          type: 'like',
          title: 'Post Liked ❤️',
          message: `${liker?.name || 'Someone'} liked your post.`,
          link: `/profile/${post.authorId}`,
        });
      }
    }

    await post.save();

    return NextResponse.json({
      isLiked: !isLiked,
      likesCount: post.likesCount,
    });
  } catch (error) {
    console.error('Like post error:', error);
    return NextResponse.json({ error: 'Failed to like post' }, { status: 500 });
  }
}
