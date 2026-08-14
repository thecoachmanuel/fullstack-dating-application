import dns from 'node:dns';
try {
  dns.setServers(['8.8.8.8', '1.1.1.1', '8.8.4.4']);
} catch (e) {}

import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import connectToDatabase from '../lib/db.js';
import User from '../models/User.js';
import Wallet from '../models/Wallet.js';
import VirtualGift from '../models/VirtualGift.js';
import SiteSetting from '../models/SiteSetting.js';
import Post from '../models/Post.js';
import Reel from '../models/Reel.js';
import Listing from '../models/Listing.js';

async function seed() {
  console.log('--- Starting MongoDB Seed for EuroMeet Online ---');
  await connectToDatabase();

  // 1. Seed Site Settings
  const existingSettings = await SiteSetting.findOne();
  if (!existingSettings) {
    await SiteSetting.create({
      appName: 'EuroMeet Online',
      seoDescription: 'The premier social, dating, and marketplace super app.',
      defaultCurrency: 'USD',
      features: {
        videoCalling: true,
        marketplace: true,
        reels: true,
        walletTransfers: true,
        virtualGifts: true,
        aiFeed: true,
      },
    });
    console.log('✓ Site settings seeded');
  }

  // 2. Seed Virtual Gifts
  const gifts = [
    { name: 'Red Rose', description: 'A timeless romantic single rose', icon: '🌹', cost: 10, currency: 'USD', category: 'romantic' },
    { name: 'Diamond Ring', description: 'Sparkling engagement diamond ring', icon: '💍', cost: 100, currency: 'USD', category: 'luxury' },
    { name: 'Champagne Toast', description: 'Celebratory bottle of bubbly', icon: '🍾', cost: 35, currency: 'USD', category: 'celebration' },
    { name: 'Teddy Bear', description: 'Cuddly and sweet plush companion', icon: '🧸', cost: 20, currency: 'USD', category: 'romantic' },
    { name: 'Chocolate Box', description: 'Assorted artisan Swiss chocolates', icon: '🍫', cost: 15, currency: 'USD', category: 'romantic' },
    { name: 'Luxury Yacht', description: 'Ultimate VIP statement of wealth', icon: '🛥️', cost: 500, currency: 'USD', category: 'luxury' },
    { name: 'Heart Balloon', description: 'Cute floating heart', icon: '🎈', cost: 5, currency: 'USD', category: 'fun' },
    { name: 'Crown', description: 'For royalty only', icon: '👑', cost: 75, currency: 'USD', category: 'luxury' },
  ];

  for (const gift of gifts) {
    await VirtualGift.findOneAndUpdate({ name: gift.name }, gift, { upsert: true, new: true });
  }
  console.log('✓ Virtual gifts catalog seeded');

  // 3. Seed Admin User
  const adminPassword = await bcrypt.hash('admin123456', 10);
  const adminUser = await User.findOneAndUpdate(
    { email: 'admin@euromeet.com' },
    {
      name: 'System Admin',
      username: 'admin',
      email: 'admin@euromeet.com',
      passwordHash: adminPassword,
      role: 'admin',
      isVerified: true,
      subscriptionTier: 'elite',
      profileScore: 999,
      kycStatus: 'approved',
      bio: 'Super Admin of EuroMeet Online Platform',
      photos: ['https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=500&auto=format&fit=crop&q=60'],
      interests: ['Tech', 'Moderation', 'Travel'],
      age: 28,
      gender: 'female',
    },
    { upsert: true, new: true }
  );

  await Wallet.findOneAndUpdate(
    { userId: adminUser._id },
    { userId: adminUser._id, balance: 10000.0, currency: 'USD' },
    { upsert: true }
  );
  console.log('✓ Admin user seeded: admin@euromeet.com / admin123456');

  // 4. Seed Demo Users
  const demoUsersData = [
    {
      name: 'Elena Rostova',
      username: 'elena_r',
      email: 'elena@example.com',
      password: 'password123',
      age: 24,
      gender: 'female',
      interestedIn: ['male'],
      bio: 'Architect, coffee enthusiast & travel lover based in Milan 🇮🇹. Looking for good vibes & deep conversations.',
      photos: [
        'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=600&auto=format&fit=crop&q=80',
        'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=600&auto=format&fit=crop&q=80',
      ],
      interests: ['Architecture', 'Travel', 'Art', 'Wine', 'Music'],
      isVerified: true,
      subscriptionTier: 'vip',
      kycStatus: 'approved',
      location: { city: 'Milan', country: 'Italy' },
    },
    {
      name: 'Alex Vance',
      username: 'alex_vance',
      email: 'alex@example.com',
      password: 'password123',
      age: 27,
      gender: 'male',
      interestedIn: ['female'],
      bio: 'Sound designer & photographer 📸. Exploring Europe one city at a time. Let’s grab coffee and talk vinyl.',
      photos: [
        'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=600&auto=format&fit=crop&q=80',
        'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=600&auto=format&fit=crop&q=80',
      ],
      interests: ['Photography', 'Music', 'Hiking', 'Cooking'],
      isVerified: true,
      subscriptionTier: 'pro',
      kycStatus: 'approved',
      location: { city: 'Berlin', country: 'Germany' },
    },
    {
      name: 'Sophia Laurent',
      username: 'sophia_paris',
      email: 'sophia@example.com',
      password: 'password123',
      age: 25,
      gender: 'female',
      interestedIn: ['male'],
      bio: 'Fashion marketing in Paris 🥐🥖. Weekend runner and foodie. Swipe right if you know the best pasta spot!',
      photos: [
        'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=600&auto=format&fit=crop&q=80',
      ],
      interests: ['Fashion', 'Yoga', 'Fine Dining', 'Cinematography'],
      isVerified: true,
      subscriptionTier: 'elite',
      kycStatus: 'approved',
      location: { city: 'Paris', country: 'France' },
    },
  ];

  for (const u of demoUsersData) {
    const pHash = await bcrypt.hash(u.password, 10);
    const createdUser = await User.findOneAndUpdate(
      { email: u.email },
      { ...u, passwordHash: pHash },
      { upsert: true, new: true }
    );
    await Wallet.findOneAndUpdate(
      { userId: createdUser._id },
      { userId: createdUser._id, balance: 250.0, currency: 'USD' },
      { upsert: true }
    );
  }
  console.log('✓ Demo users seeded (elena@example.com, alex@example.com, sophia@example.com / password123)');

  // 5. Seed Demo Posts
  const elena = await User.findOne({ email: 'elena@example.com' });
  const alex = await User.findOne({ email: 'alex@example.com' });

  if (elena && alex) {
    await Post.findOneAndUpdate(
      { content: 'Golden hour in Florence today! 🌅 The sunset over the Arno was completely magical.' },
      {
        authorId: elena._id,
        content: 'Golden hour in Florence today! 🌅 The sunset over the Arno was completely magical.',
        mediaUrls: ['https://images.unsplash.com/photo-1534447677768-be436bb09401?w=800&auto=format&fit=crop&q=80'],
        mediaType: 'image',
        likesCount: 14,
        commentsCount: 2,
        isBoosted: true,
      },
      { upsert: true }
    );

    await Post.findOneAndUpdate(
      { content: 'Just finished editing my latest soundscape album. What tracks are you all listening to this week?' },
      {
        authorId: alex._id,
        content: 'Just finished editing my latest soundscape album. What tracks are you all listening to this week?',
        mediaUrls: ['https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=800&auto=format&fit=crop&q=80'],
        mediaType: 'image',
        likesCount: 8,
        commentsCount: 3,
      },
      { upsert: true }
    );

    // 6. Seed Demo Reels
    await Reel.findOneAndUpdate(
      { caption: 'A day in my life as an architect in Milan ✨🏛️' },
      {
        creatorId: elena._id,
        videoUrl: 'https://assets.mixkit.co/videos/preview/mixkit-girl-walking-down-a-street-in-autumn-40546-large.mp4',
        thumbnailUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=600',
        caption: 'A day in my life as an architect in Milan ✨🏛️',
        musicTitle: 'Lo-Fi Chill Beats - Milan Vibes',
        likesCount: 45,
        viewsCount: 320,
      },
      { upsert: true }
    );

    // 7. Seed Demo Marketplace Listings
    await Listing.findOneAndUpdate(
      { title: 'Vintage Leica 35mm Rangefinder Camera' },
      {
        sellerId: alex._id,
        title: 'Vintage Leica 35mm Rangefinder Camera',
        description: 'Mint condition classic rangefinder with 50mm f/2 lens. Serviced and fully functional.',
        price: 450,
        currency: 'USD',
        category: 'electronics',
        condition: 'like-new',
        location: 'Berlin, Germany',
        images: ['https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=800&auto=format&fit=crop&q=80'],
        status: 'active',
      },
      { upsert: true }
    );

    console.log('✓ Demo posts, reels, and marketplace listings seeded');
  }

  console.log('--- Seeding Completed Successfully! ---');
  process.exit(0);
}

seed().catch((err) => {
  console.error('Seed error:', err);
  process.exit(1);
});
