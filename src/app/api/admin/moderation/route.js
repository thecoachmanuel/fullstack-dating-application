import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/db';
import Report from '@/models/Report';
import Post from '@/models/Post';
import Reel from '@/models/Reel';
import User from '@/models/User';
import Listing from '@/models/Listing';
import { getAuthUser } from '@/lib/auth';

export async function GET(req) {
  try {
    const auth = await getAuthUser(req);
    if (!auth || auth.role !== 'admin') {
      return NextResponse.json({ error: 'Forbidden: Admin access required' }, { status: 403 });
    }

    await connectToDatabase();

    const { searchParams } = new URL(req.url);
    const status = searchParams.get('status') || 'pending';

    const reports = await Report.find({ status })
      .populate('reporterId', 'name email photos')
      .populate('reportedId', 'name email photos isBanned')
      .sort({ createdAt: -1 });

    return NextResponse.json({ reports });
  } catch (error) {
    console.error('Admin moderation list error:', error);
    return NextResponse.json({ error: 'Failed to fetch reports' }, { status: 500 });
  }
}

export async function PUT(req) {
  try {
    const auth = await getAuthUser(req);
    if (!auth || auth.role !== 'admin') {
      return NextResponse.json({ error: 'Forbidden: Admin access required' }, { status: 403 });
    }

    const { reportId, action, banUser, deleteContent } = await req.json();

    if (!reportId) {
      return NextResponse.json({ error: 'reportId is required' }, { status: 400 });
    }

    await connectToDatabase();

    const report = await Report.findById(reportId);
    if (!report) {
      return NextResponse.json({ error: 'Report not found' }, { status: 404 });
    }

    if (banUser && report.reportedId) {
      await User.findByIdAndUpdate(report.reportedId, { isBanned: true });
    }

    if (deleteContent) {
      if (report.contentType === 'post') {
        await Post.findByIdAndDelete(report.contentId);
      } else if (report.contentType === 'reel') {
        await Reel.findByIdAndDelete(report.contentId);
      } else if (report.contentType === 'listing') {
        await Listing.findByIdAndDelete(report.contentId);
      }
    }

    report.status = action || 'resolved';
    report.actionTaken = `Action: ${action}. Delete content: ${!!deleteContent}. Ban user: ${!!banUser}.`;
    await report.save();

    return NextResponse.json({ success: true, message: 'Report handled successfully', report });
  } catch (error) {
    console.error('Admin moderation action error:', error);
    return NextResponse.json({ error: 'Failed to process report' }, { status: 500 });
  }
}
