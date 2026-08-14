import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/db';
import Like from '@/models/Like';
import Conversation from '@/models/Conversation';
import User from '@/models/User';
import { getAuthUser } from '@/lib/auth';
import { sendPushNotification } from '@/lib/push';

export async function POST(req) {
  try {
    const auth = await getAuthUser(req);
    if (!auth) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { targetUserId } = await req.json();
    if (!targetUserId) {
      return NextResponse.json({ error: 'targetUserId is required' }, { status: 400 });
    }

    if (auth.userId === targetUserId) {
      return NextResponse.json({ error: 'Cannot like yourself' }, { status: 400 });
    }

    await connectToDatabase();

    const currentUser = await User.findById(auth.userId);

    // Check if the other user already liked current user
    const reciprocalLike = await Like.findOne({
      likerId: targetUserId,
      likedId: auth.userId,
    });

    let isMatch = false;
    let matchTime = null;

    if (reciprocalLike) {
      isMatch = true;
      matchTime = new Date();

      // Update the existing like
      reciprocalLike.isMatch = true;
      reciprocalLike.matchedAt = matchTime;
      await reciprocalLike.save();

      // Create a new conversation for them if one does not already exist
      let conversation = await Conversation.findOne({
        isGroup: false,
        participants: { $all: [auth.userId, targetUserId] },
      });

      if (!conversation) {
        await Conversation.create({
          participants: [auth.userId, targetUserId],
          isGroup: false,
        });
      }

      // Notify the target user of the mutual match
      await sendPushNotification({
        userId: targetUserId,
        senderId: auth.userId,
        type: 'match',
        title: "It's a Match! 🎉",
        message: `You and ${currentUser?.name || 'Someone'} matched! Start a conversation now.`,
        link: `/conversations`,
      });
    } else {
      // Send a push notification for the like
      await sendPushNotification({
        userId: targetUserId,
        senderId: auth.userId,
        type: 'like',
        title: 'New Like! ❤️',
        message: `${currentUser?.name || 'Someone'} liked your profile.`,
        link: `/discover`,
      });
    }

    // Save current user's like
    const likeDoc = await Like.findOneAndUpdate(
      { likerId: auth.userId, likedId: targetUserId },
      {
        likerId: auth.userId,
        likedId: targetUserId,
        isMatch,
        matchedAt: matchTime,
      },
      { upsert: true, new: true }
    );

    return NextResponse.json({
      success: true,
      isMatch,
      like: likeDoc,
    });
  } catch (error) {
    console.error('Like user error:', error);
    return NextResponse.json({ error: error.message || 'Failed to like user' }, { status: 500 });
  }
}
