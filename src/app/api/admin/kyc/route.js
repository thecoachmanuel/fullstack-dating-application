import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/db';
import KycDocument from '@/models/KycDocument';
import User from '@/models/User';
import { getAuthUser } from '@/lib/auth';
import { sendPushNotification } from '@/lib/push';

export async function GET(req) {
  try {
    const auth = await getAuthUser(req);
    if (!auth || auth.role !== 'admin') {
      return NextResponse.json({ error: 'Forbidden: Admin access required' }, { status: 403 });
    }

    await connectToDatabase();

    const { searchParams } = new URL(req.url);
    const status = searchParams.get('status') || 'pending';

    const kycDocs = await KycDocument.find({ status })
      .populate('userId', 'name email photos kycStatus isVerified')
      .sort({ createdAt: -1 });

    return NextResponse.json({ kycDocs });
  } catch (error) {
    console.error('Admin KYC list error:', error);
    return NextResponse.json({ error: 'Failed to fetch KYC submissions' }, { status: 500 });
  }
}

export async function PUT(req) {
  try {
    const auth = await getAuthUser(req);
    if (!auth || auth.role !== 'admin') {
      return NextResponse.json({ error: 'Forbidden: Admin access required' }, { status: 403 });
    }

    const { docId, status, rejectionReason } = await req.json(); // status: 'approved' | 'rejected'

    if (!docId || !status) {
      return NextResponse.json({ error: 'docId and status are required' }, { status: 400 });
    }

    await connectToDatabase();

    const kycDoc = await KycDocument.findById(docId);
    if (!kycDoc) {
      return NextResponse.json({ error: 'KYC Document not found' }, { status: 404 });
    }

    kycDoc.status = status;
    kycDoc.reviewedBy = auth.userId;
    kycDoc.reviewedAt = new Date();
    if (rejectionReason) kycDoc.rejectionReason = rejectionReason;
    await kycDoc.save();

    // Update user profile status
    const isApproved = status === 'approved';
    await User.findByIdAndUpdate(kycDoc.userId, {
      kycStatus: status,
      isVerified: isApproved,
    });

    // Notify user
    await sendPushNotification({
      userId: kycDoc.userId,
      senderId: auth.userId,
      type: 'kyc',
      title: isApproved ? 'Identity Verified! 🛡️' : 'KYC Verification Update',
      message: isApproved
        ? 'Your identity verification was approved! You now have a verified badge.'
        : `Your verification could not be approved: ${rejectionReason || 'Please resubmit clearer documents.'}`,
      link: '/verify-identity',
    });

    return NextResponse.json({ success: true, message: `KYC document ${status}`, kycDoc });
  } catch (error) {
    console.error('Admin KYC review error:', error);
    return NextResponse.json({ error: 'Failed to review KYC' }, { status: 500 });
  }
}
