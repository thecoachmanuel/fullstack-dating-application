import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/db';
import CallSession from '@/models/CallSession';
import { getAuthUser } from '@/lib/auth';

export async function GET(req, { params }) {
  try {
    const { id } = await params;
    await connectToDatabase();

    const callSession = await CallSession.findById(id)
      .populate('callerId', 'name photos isVerified')
      .populate('receiverId', 'name photos isVerified');

    if (!callSession) {
      return NextResponse.json({ error: 'Call session not found' }, { status: 404 });
    }

    return NextResponse.json({ callSession });
  } catch (error) {
    console.error('Get call status error:', error);
    return NextResponse.json({ error: 'Failed to get call status' }, { status: 500 });
  }
}

export async function PUT(req, { params }) {
  try {
    const auth = await getAuthUser(req);
    if (!auth) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    const body = await req.json();
    const { status, sdpAnswer, iceCandidate, isCaller } = body;

    await connectToDatabase();

    const callSession = await CallSession.findById(id);
    if (!callSession) {
      return NextResponse.json({ error: 'Call session not found' }, { status: 404 });
    }

    if (status) {
      callSession.status = status;
      if (status === 'connected') callSession.startedAt = new Date();
      if (status === 'ended' || status === 'rejected') callSession.endedAt = new Date();
    }

    if (sdpAnswer) {
      callSession.sdpAnswer = sdpAnswer;
    }

    if (iceCandidate) {
      if (isCaller) {
        callSession.callerCandidates.push(iceCandidate);
      } else {
        callSession.receiverCandidates.push(iceCandidate);
      }
    }

    await callSession.save();

    return NextResponse.json({ callSession });
  } catch (error) {
    console.error('Update call error:', error);
    return NextResponse.json({ error: 'Failed to update call session' }, { status: 500 });
  }
}
