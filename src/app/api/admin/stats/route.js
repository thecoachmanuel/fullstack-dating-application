import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/db';
import User from '@/models/User';
import Transaction from '@/models/Transaction';
import KycDocument from '@/models/KycDocument';
import Report from '@/models/Report';
import Listing from '@/models/Listing';
import Post from '@/models/Post';
import { getAuthUser } from '@/lib/auth';

export async function GET(req) {
  try {
    const auth = await getAuthUser(req);
    if (!auth || auth.role !== 'admin') {
      return NextResponse.json({ error: 'Forbidden: Admin access required' }, { status: 403 });
    }

    await connectToDatabase();

    const [totalUsers, verifiedUsers, pendingKyc, pendingReports, totalListings, totalPosts] = await Promise.all([
      User.countDocuments({}),
      User.countDocuments({ isVerified: true }),
      KycDocument.countDocuments({ status: 'pending' }),
      Report.countDocuments({ status: 'pending' }),
      Listing.countDocuments({ status: 'active' }),
      Post.countDocuments({}),
    ]);

    // Calculate total transactions volume
    const revenueAgg = await Transaction.aggregate([
      { $match: { type: { $in: ['deposit', 'boost', 'subscription'] }, status: 'completed' } },
      { $group: { _id: null, total: { $sum: '$amount' } } },
    ]);

    const totalRevenue = revenueAgg[0]?.total || 0;

    // Recent activity
    const recentUsers = await User.find({}).select('-passwordHash').sort({ createdAt: -1 }).limit(5);
    const recentTransactions = await Transaction.find({}).populate('userId', 'name email').sort({ createdAt: -1 }).limit(5);

    return NextResponse.json({
      stats: {
        totalUsers,
        verifiedUsers,
        pendingKyc,
        pendingReports,
        totalListings,
        totalPosts,
        totalRevenue: Math.abs(totalRevenue),
      },
      recentUsers,
      recentTransactions,
    });
  } catch (error) {
    console.error('Admin stats error:', error);
    return NextResponse.json({ error: 'Failed to fetch admin stats' }, { status: 500 });
  }
}
