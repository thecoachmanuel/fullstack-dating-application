import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/db';
import CallSession from '@/models/CallSession';
import User from '@/models/User';
import { getAuthUser } from '@/lib/auth';
import { sendPushNotification } from '@/lib/push';

// Get active incoming call for current user
export async function GET(req) {
  try {
    const auth = await getAuthUser(req);
    if (!auth) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await connectToDatabase();

    const activeIncomingCall = await CallSession.findOne({
      receiverId: auth.userId,
      status: { $in: ['initiating', 'ringing'] },
    })
      .populate('callerId', 'name photos subscriptionTier isVerified')
      .sort({ createdAt: -1 });

    return NextResponse.json({ incomingCall: activeIncomingCall });
  } catch (error) {
    console.error('Fetch incoming call error:', error);
    return NextResponse.json({ error: 'Failed to check calls' }, { status: 500 });
  }
}

// Initiate a call
export async function POST(req) {
  try {
    const auth = await getAuthUser(req);
    if (!auth) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { receiverId, type = 'video', sdpOffer } = await req.json();

    if (!receiverId) {
      return NextResponse.json({ error: 'receiverId is required' }, { status: 400 });
    }

    await connectToDatabase();

    const caller = await User.findById(auth.userId);
    if (!caller) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Enforce Subscription Feature: HD Video & Audio Calling is exclusive to VIP & Elite tiers
    if (caller.subscriptionTier === 'free') {
      return NextResponse.json(
        {
          error: '👑 HD Video and Audio calling is an exclusive VIP Gold & Elite Super VIP feature. Please upgrade your subscription to start calls.',
          requiresUpgrade: true,
        },
        { status: 403 }
      );
    }

    const callSession = await CallSession.create({
      callerId: auth.userId,
      receiverId,
      type,
      status: 'ringing',
      sdpOffer: sdpOffer || null,
    });

    // Dispatch push notification to receiver
    await sendPushNotification({
      userId: receiverId,
      senderId: auth.userId,
      type: 'call',
      title: `Incoming ${type === 'video' ? 'Video' : 'Audio'} Call 📞`,
      message: `${caller?.name || 'Someone'} is calling you on EuroMeet.`,
      link: `/conversations`,
    });

    const populatedCall = await CallSession.findById(callSession._id).populate(
      'receiverId',
      'name photos'
    );

    return NextResponse.json({ callSession: populatedCall }, { status: 201 });
  } catch (error) {
    console.error('Initiate call error:', error);
    return NextResponse.json({ error: error.message || 'Failed to initiate call' }, { status: 500 });
  }
}
