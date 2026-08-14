import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/db';
import User from '@/models/User';
import Like from '@/models/Like';
import { getAuthUser } from '@/lib/auth';

export async function GET(req) {
  try {
    const auth = await getAuthUser(req);
    await connectToDatabase();

    const { searchParams } = new URL(req.url);
    const search = searchParams.get('search');
    const gender = searchParams.get('gender');
    const minAge = searchParams.get('minAge');
    const maxAge = searchParams.get('maxAge');

    let query = { isBanned: false };

    if (auth) {
      const currentUser = await User.findById(auth.userId);
      const blockedIds = currentUser?.blockedUsers || [];

      // Get users already liked by current user
      const existingLikes = await Like.find({ likerId: auth.userId }).select('likedId');
      const likedUserIds = existingLikes.map((l) => l.likedId);

      const excludedIds = [auth.userId, ...blockedIds, ...likedUserIds];
      query._id = { $nin: excludedIds };

      if (!gender && currentUser?.interestedIn?.length > 0) {
        query.gender = { $in: currentUser.interestedIn };
      }
    }

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { bio: { $regex: search, $options: 'i' } },
        { interests: { $in: [new RegExp(search, 'i')] } },
      ];
    }

    if (gender) {
      query.gender = gender;
    }

    if (minAge || maxAge) {
      query.age = {};
      if (minAge) query.age.$gte = Number(minAge);
      if (maxAge) query.age.$lte = Number(maxAge);
    }

    const users = await User.find(query)
      .select('-passwordHash')
      .sort({ profileScore: -1, lastSeen: -1 })
      .limit(50);

    return NextResponse.json({ users });
  } catch (error) {
    console.error('Fetch users error:', error);
    return NextResponse.json({ error: 'Failed to fetch users' }, { status: 500 });
  }
}

export async function PUT(req) {
  try {
    const auth = await getAuthUser(req);
    if (!auth) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    await connectToDatabase();

    // Prevent updating sensitive fields directly
    delete body.passwordHash;
    delete body.role;
    delete body.email;

    const updatedUser = await User.findByIdAndUpdate(
      auth.userId,
      { $set: body },
      { new: true, runValidators: true }
    ).select('-passwordHash');

    return NextResponse.json({ user: updatedUser });
  } catch (error) {
    console.error('Update user error:', error);
    return NextResponse.json({ error: error.message || 'Failed to update profile' }, { status: 500 });
  }
}
