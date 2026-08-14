import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/db';
import Listing from '@/models/Listing';
import User from '@/models/User';
import { getAuthUser } from '@/lib/auth';

export async function GET(req) {
  try {
    await connectToDatabase();

    const { searchParams } = new URL(req.url);
    const category = searchParams.get('category');
    const search = searchParams.get('search');
    const sellerId = searchParams.get('sellerId');
    const minPrice = searchParams.get('minPrice');
    const maxPrice = searchParams.get('maxPrice');
    const page = parseInt(searchParams.get('page') || '1', 10);
    const limit = parseInt(searchParams.get('limit') || '20', 10);
    const skip = (page - 1) * limit;

    let query = { status: 'active' };

    if (sellerId) {
      delete query.status; // allow seller to see own sold/archived listings
      query.sellerId = sellerId;
    }

    if (category && category !== 'all') {
      query.category = category;
    }

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { location: { $regex: search, $options: 'i' } },
      ];
    }

    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = Number(minPrice);
      if (maxPrice) query.price.$lte = Number(maxPrice);
    }

    const rawListings = await Listing.find(query)
      .populate('sellerId', 'name photos isVerified subscriptionTier')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    // Sort with Elite and VIP Featured placement at top
    const formattedListings = rawListings.map((item) => {
      const sellerTier = item.sellerId?.subscriptionTier || 'free';
      const isFeatured = sellerTier === 'elite' || sellerTier === 'vip';
      return {
        ...item.toObject(),
        isFeatured,
        sellerTier,
      };
    });

    formattedListings.sort((a, b) => {
      if (a.isFeatured && !b.isFeatured) return -1;
      if (!a.isFeatured && b.isFeatured) return 1;
      return 0;
    });

    const total = await Listing.countDocuments(query);

    return NextResponse.json({
      listings: formattedListings,
      pagination: {
        page,
        limit,
        total,
      },
    });
  } catch (error) {
    console.error('Fetch listings error:', error);
    return NextResponse.json({ error: 'Failed to fetch listings' }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    const auth = await getAuthUser(req);
    if (!auth) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { title, description, price, currency = 'USD', category, condition, location, images } =
      await req.json();

    if (!title || !price || !category) {
      return NextResponse.json({ error: 'Title, price, and category are required' }, { status: 400 });
    }

    await connectToDatabase();

    const user = await User.findById(auth.userId);

    // Free users can create up to 3 active listings
    if (user?.subscriptionTier === 'free') {
      const activeCount = await Listing.countDocuments({ sellerId: auth.userId, status: 'active' });
      if (activeCount >= 5) {
        return NextResponse.json({
          error: 'Free tier maximum active listings reached (5 items). Upgrade to VIP or Elite for unlimited listings.',
        }, { status: 403 });
      }
    }

    const listing = await Listing.create({
      sellerId: auth.userId,
      title,
      description,
      price: Number(price),
      currency,
      category,
      condition: condition || 'good',
      location: location || 'Europe',
      images: images || [],
      status: 'active',
    });

    return NextResponse.json({ listing }, { status: 201 });
  } catch (error) {
    console.error('Create listing error:', error);
    return NextResponse.json({ error: error.message || 'Failed to create listing' }, { status: 500 });
  }
}
