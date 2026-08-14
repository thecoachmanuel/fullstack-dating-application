import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/db';
import SiteSetting from '@/models/SiteSetting';
import { getAuthUser } from '@/lib/auth';

export async function GET() {
  try {
    await connectToDatabase();
    let settings = await SiteSetting.findOne();
    if (!settings) {
      settings = await SiteSetting.create({
        appName: 'EuroMeet Online',
        seoDescription: 'The premier social, dating, and marketplace super app.',
      });
    }
    return NextResponse.json({ settings });
  } catch (error) {
    console.error('Fetch site settings error:', error);
    return NextResponse.json({ error: 'Failed to fetch settings' }, { status: 500 });
  }
}

export async function PUT(req) {
  try {
    const auth = await getAuthUser(req);
    if (!auth || auth.role !== 'admin') {
      return NextResponse.json({ error: 'Forbidden: Admin access required' }, { status: 403 });
    }

    const body = await req.json();
    await connectToDatabase();

    const updated = await SiteSetting.findOneAndUpdate({}, { $set: body }, { upsert: true, new: true });
    return NextResponse.json({ settings: updated });
  } catch (error) {
    console.error('Update site settings error:', error);
    return NextResponse.json({ error: 'Failed to update settings' }, { status: 500 });
  }
}
