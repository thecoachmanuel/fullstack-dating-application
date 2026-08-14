import mongoose from 'mongoose';

const AdSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
    },
    type: {
      type: String,
      enum: ['custom', 'adsense', 'banner'],
      default: 'custom',
    },
    imageUrl: {
      type: String,
    },
    targetUrl: {
      type: String,
    },
    placement: {
      type: String,
      enum: ['feed', 'chat', 'marketplace', 'sidebar'],
      default: 'feed',
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    impressions: {
      type: Number,
      default: 0,
    },
    clicks: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

export default mongoose.models.Ad || mongoose.model('Ad', AdSchema);
