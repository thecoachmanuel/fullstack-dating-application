import mongoose from 'mongoose';

const ListingSchema = new mongoose.Schema(
  {
    sellerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
      maxLength: 200,
    },
    description: {
      type: String,
      required: true,
      maxLength: 3000,
    },
    price: {
      type: Number,
      required: true,
      min: 0,
    },
    currency: {
      type: String,
      enum: ['USD', 'NGN', 'EUR', 'GBP'],
      default: 'USD',
    },
    category: {
      type: String,
      required: true,
      enum: ['electronics', 'fashion', 'vehicles', 'real-estate', 'services', 'collectibles', 'other'],
      default: 'other',
    },
    condition: {
      type: String,
      enum: ['new', 'like-new', 'good', 'fair'],
      default: 'good',
    },
    location: {
      type: String,
      default: 'Online',
    },
    images: {
      type: [String],
      default: [],
    },
    status: {
      type: String,
      enum: ['active', 'sold', 'archived', 'flagged'],
      default: 'active',
      index: true,
    },
    viewsCount: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

ListingSchema.index({ createdAt: -1 });
ListingSchema.index({ category: 1, status: 1 });

export default mongoose.models.Listing || mongoose.model('Listing', ListingSchema);
