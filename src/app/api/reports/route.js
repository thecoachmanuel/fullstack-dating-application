import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/db';
import Report from '@/models/Report';
import { getAuthUser } from '@/lib/auth';

export async function POST(req) {
  try {
    const auth = await getAuthUser(req);
    if (!auth) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { reportedId, contentType, contentId, reason, details } = await req.json();

    if (!contentType || !contentId || !reason) {
      return NextResponse.json({ error: 'Content details and reason are required' }, { status: 400 });
    }

    await connectToDatabase();

    const report = await Report.create({
      reporterId: auth.userId,
      reportedId: reportedId || null,
      contentType,
      contentId,
      reason,
      details: details || '',
      status: 'pending',
    });

    return NextResponse.json({
      success: true,
      message: 'Report submitted. Our moderation team will review this shortly.',
      report,
    });
  } catch (error) {
    console.error('Submit report error:', error);
    return NextResponse.json({ error: 'Failed to submit report' }, { status: 500 });
  }
}
