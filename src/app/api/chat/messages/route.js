import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/db';
import Message from '@/models/Message';
import Conversation from '@/models/Conversation';
import User from '@/models/User';
import { getAuthUser } from '@/lib/auth';
import { sendPushNotification } from '@/lib/push';

export async function GET(req) {
  try {
    const auth = await getAuthUser(req);
    if (!auth) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const conversationId = searchParams.get('conversationId');

    if (!conversationId) {
      return NextResponse.json({ error: 'conversationId is required' }, { status: 400 });
    }

    await connectToDatabase();

    const messages = await Message.find({ conversationId })
      .populate('senderId', 'name photos isVerified')
      .sort({ createdAt: 1 })
      .limit(100);

    return NextResponse.json({ messages });
  } catch (error) {
    console.error('Fetch messages error:', error);
    return NextResponse.json({ error: 'Failed to fetch messages' }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    const auth = await getAuthUser(req);
    if (!auth) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { conversationId, receiverId, text, mediaUrl, mediaType, isViewOnce, giftData } = await req.json();

    if (!conversationId) {
      return NextResponse.json({ error: 'conversationId is required' }, { status: 400 });
    }

    await connectToDatabase();

    const message = await Message.create({
      conversationId,
      senderId: auth.userId,
      receiverId,
      text: text || '',
      mediaUrl: mediaUrl || '',
      mediaType: mediaType || 'text',
      isViewOnce: Boolean(isViewOnce),
      giftData: giftData || null,
    });

    // Update conversation lastMessage & timestamp
    await Conversation.findByIdAndUpdate(conversationId, {
      lastMessage: {
        text: isViewOnce ? '📷 [View-once media]' : text || `[${mediaType}]`,
        senderId: auth.userId,
        createdAt: new Date(),
        mediaType: mediaType || 'text',
      },
      updatedAt: new Date(),
    });

    const populatedMessage = await Message.findById(message._id).populate(
      'senderId',
      'name photos isVerified'
    );

    // Send push notification to participants/receiver
    const sender = await User.findById(auth.userId);
    const conversation = await Conversation.findById(conversationId);

    if (conversation) {
      const recipientIds = conversation.participants.filter((p) => p.toString() !== auth.userId);
      for (const rId of recipientIds) {
        await sendPushNotification({
          userId: rId,
          senderId: auth.userId,
          type: 'message',
          title: `New Message from ${sender?.name || 'Someone'}`,
          message: isViewOnce ? 'Sent you a view-once media photo/video' : text ? (text.length > 50 ? text.substring(0, 47) + '...' : text) : 'Sent you an attachment',
          link: `/conversations`,
        });
      }
    }

    return NextResponse.json({ message: populatedMessage }, { status: 201 });
  } catch (error) {
    console.error('Send message error:', error);
    return NextResponse.json({ error: error.message || 'Failed to send message' }, { status: 500 });
  }
}
