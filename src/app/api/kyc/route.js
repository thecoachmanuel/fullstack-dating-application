import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/db';
import KycDocument from '@/models/KycDocument';
import User from '@/models/User';
import { getAuthUser } from '@/lib/auth';

export async function GET(req) {
  try {
    const auth = await getAuthUser(req);
    if (!auth) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await connectToDatabase();
    const kycDoc = await KycDocument.findOne({ userId: auth.userId }).sort({ createdAt: -1 });

    return NextResponse.json({ kycDoc });
  } catch (error) {
    console.error('Fetch KYC error:', error);
    return NextResponse.json({ error: 'Failed to fetch KYC status' }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    const auth = await getAuthUser(req);
    if (!auth) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { documentType, documentNumber, frontImageUrl, backImageUrl, selfieUrl } = await req.json();

    if (!documentType || !documentNumber || !frontImageUrl || !selfieUrl) {
      return NextResponse.json({ error: 'Please provide all required KYC documents' }, { status: 400 });
    }

    await connectToDatabase();

    const kycDoc = await KycDocument.create({
      userId: auth.userId,
      documentType,
      documentNumber,
      frontImageUrl,
      backImageUrl: backImageUrl || '',
      selfieUrl,
      status: 'pending',
    });

    // Update user KYC status to pending
    await User.findByIdAndUpdate(auth.userId, { kycStatus: 'pending' });

    return NextResponse.json({
      success: true,
      message: 'KYC submitted successfully and is pending review',
      kycDoc,
    });
  } catch (error) {
    console.error('Submit KYC error:', error);
    return NextResponse.json({ error: error.message || 'Failed to submit KYC' }, { status: 500 });
  }
}
