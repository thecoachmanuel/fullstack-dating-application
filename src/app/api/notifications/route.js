import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/db';
import Notification from '@/models/Notification';
import Message from '@/models/Message';
import Conversation from '@/models/Conversation';
import { getAuthUser } from '@/lib/auth';

export async function GET(req) {
  try {
    const auth = await getAuthUser(req);
    if (!auth) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await connectToDatabase();

    // 1. Fetch unread notifications and recent notification list
    const notifications = await Notification.find({ userId: auth.userId })
      .populate('senderId', 'name photos isVerified')
      .sort({ createdAt: -1 })
      .limit(30);

    const unreadNotificationsCount = await Notification.countDocuments({
      userId: auth.userId,
      read: false,
    });

    // 2. Compute total unread messages across user's active conversations
    const userConversations = await Conversation.find({
      participants: auth.userId,
    }).select('_id');

    const conversationIds = userConversations.map((c) => c._id);

    const unreadMessagesCount = await Message.countDocuments({
      conversationId: { $in: conversationIds },
      senderId: { $ne: auth.userId },
      readBy: { $ne: auth.userId },
    });

    return NextResponse.json({
      notifications,
      unreadNotificationsCount,
      unreadMessagesCount,
    });
  } catch (error) {
    console.error('Fetch notifications error:', error);
    return NextResponse.json({ error: 'Failed to fetch notifications' }, { status: 500 });
  }
}

export async function PUT(req) {
  try {
    const auth = await getAuthUser(req);
    if (!auth) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { notificationId, markAll } = await req.json();
    await connectToDatabase();

    if (markAll) {
      await Notification.updateMany(
        { userId: auth.userId, read: false },
        { $set: { read: true } }
      );
    } else if (notificationId) {
      await Notification.findOneAndUpdate(
        { _id: notificationId, userId: auth.userId },
        { $set: { read: true } }
      );
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Update notification error:', error);
    return NextResponse.json({ error: 'Failed to update notification' }, { status: 500 });
  }
}
