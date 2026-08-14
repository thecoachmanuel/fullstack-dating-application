import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/db';
import Conversation from '@/models/Conversation';
import User from '@/models/User';
import { getAuthUser } from '@/lib/auth';

export async function GET(req) {
  try {
    const auth = await getAuthUser(req);
    if (!auth) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await connectToDatabase();

    const conversations = await Conversation.find({
      participants: auth.userId,
    })
      .populate('participants', 'name photos isOnline lastSeen isVerified subscriptionTier')
      .populate('lastMessage.senderId', 'name')
      .sort({ updatedAt: -1 });

    return NextResponse.json({ conversations });
  } catch (error) {
    console.error('Fetch conversations error:', error);
    return NextResponse.json({ error: 'Failed to fetch conversations' }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    const auth = await getAuthUser(req);
    if (!auth) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { recipientId, isGroup, groupName, memberIds } = await req.json();
    await connectToDatabase();

    if (isGroup) {
      if (!groupName || !memberIds || memberIds.length === 0) {
        return NextResponse.json({ error: 'Group name and members are required' }, { status: 400 });
      }

      const allMembers = Array.from(new Set([auth.userId, ...memberIds]));
      const conversation = await Conversation.create({
        isGroup: true,
        groupName,
        groupAdmin: auth.userId,
        participants: allMembers,
      });

      const populated = await Conversation.findById(conversation._id).populate(
        'participants',
        'name photos isOnline lastSeen isVerified'
      );

      return NextResponse.json({ conversation: populated }, { status: 201 });
    } else {
      if (!recipientId) {
        return NextResponse.json({ error: 'recipientId is required' }, { status: 400 });
      }

      let conversation = await Conversation.findOne({
        isGroup: false,
        participants: { $all: [auth.userId, recipientId], $size: 2 },
      }).populate('participants', 'name photos isOnline lastSeen isVerified subscriptionTier');

      if (!conversation) {
        conversation = await Conversation.create({
          isGroup: false,
          participants: [auth.userId, recipientId],
        });

        conversation = await Conversation.findById(conversation._id).populate(
          'participants',
          'name photos isOnline lastSeen isVerified subscriptionTier'
        );
      }

      return NextResponse.json({ conversation });
    }
  } catch (error) {
    console.error('Create conversation error:', error);
    return NextResponse.json({ error: error.message || 'Failed to create conversation' }, { status: 500 });
  }
}
