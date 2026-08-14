import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/db';
import Post from '@/models/Post';
import Reel from '@/models/Reel';
import UserInteraction from '@/models/UserInteraction';
import User from '@/models/User';
import { getAuthUser } from '@/lib/auth';

export async function GET(req) {
  try {
    const auth = await getAuthUser(req);
    await connectToDatabase();

    const { searchParams } = new URL(req.url);
    const limit = parseInt(searchParams.get('limit') || '30', 10);

    let blockedIds = [];
    if (auth) {
      const currentUser = await User.findById(auth.userId);
      blockedIds = currentUser?.blockedUsers || [];
    }

    // 1. Fetch recent boosted (sponsored) and organic posts
    const allPosts = await Post.find({
      authorId: { $nin: blockedIds },
    })
      .populate('authorId', 'name photos isVerified subscriptionTier')
      .sort({ createdAt: -1 })
      .limit(limit);

    // 2. Fetch top reels
    const reels = await Reel.find({
      creatorId: { $nin: blockedIds },
    })
      .populate('creatorId', 'name photos isVerified subscriptionTier')
      .sort({ viewsCount: -1, likesCount: -1 })
      .limit(6);

    const now = Date.now();

    // 3. Score all posts
    const scoredPosts = allPosts.map((post) => {
      const postObj = post.toObject();
      const hoursOld = (now - new Date(post.createdAt).getTime()) / (1000 * 60 * 60);
      const engagement = (post.likesCount || 0) * 2 + (post.commentsCount || 0) * 3;
      const boostFactor = post.isBoosted ? 50 : 0;
      
      const authorTier = post.authorId?.subscriptionTier || 'free';
      const tierMultiplier = authorTier === 'elite' ? 2.5 : authorTier === 'vip' ? 1.5 : 1.0;

      const baseScore = (engagement + boostFactor + 10) / Math.pow(hoursOld + 2, 1.2);
      const finalScore = baseScore * tierMultiplier;

      return {
        ...postObj,
        isSponsored: !!post.isBoosted,
        sponsoredLabel: post.isBoosted ? 'Sponsored' : null,
        algorithmScore: Math.round(finalScore * 10) / 10,
        authorTier,
      };
    });

    // 4. Facebook-Style Ad Insertion Logic:
    // Split into sponsored queue and organic queue, then inject sponsored ads at slot 1, slot 5, slot 9, etc.
    const sponsoredPosts = scoredPosts
      .filter((p) => p.isSponsored)
      .sort((a, b) => b.algorithmScore - a.algorithmScore);

    const organicPosts = scoredPosts
      .filter((p) => !p.isSponsored)
      .sort((a, b) => b.algorithmScore - a.algorithmScore);

    const mergedFeed = [];
    let sponsoredIdx = 0;
    let organicIdx = 0;

    for (let pos = 0; pos < scoredPosts.length; pos++) {
      // Inject sponsored at position 1 (second post) and then every 4th post if available
      const shouldInsertSponsored = (pos === 1 || (pos > 1 && (pos - 1) % 4 === 0)) && sponsoredIdx < sponsoredPosts.length;

      if (shouldInsertSponsored) {
        mergedFeed.push(sponsoredPosts[sponsoredIdx++]);
      } else if (organicIdx < organicPosts.length) {
        mergedFeed.push(organicPosts[organicIdx++]);
      } else if (sponsoredIdx < sponsoredPosts.length) {
        mergedFeed.push(sponsoredPosts[sponsoredIdx++]);
      }
    }

    return NextResponse.json({
      feed: mergedFeed,
      featuredReels: reels,
    });
  } catch (error) {
    console.error('AI Feed error:', error);
    return NextResponse.json({ error: 'Failed to generate feed' }, { status: 500 });
  }
}
