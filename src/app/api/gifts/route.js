import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/db';
import VirtualGift from '@/models/VirtualGift';

export async function GET() {
  try {
    await connectToDatabase();
    const gifts = await VirtualGift.find({ isActive: true }).sort({ cost: 1 });
    return NextResponse.json({ gifts });
  } catch (error) {
    console.error('Fetch gifts error:', error);
    return NextResponse.json({ error: 'Failed to fetch gifts' }, { status: 500 });
  }
}
