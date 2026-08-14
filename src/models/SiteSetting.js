import mongoose from 'mongoose';

const SiteSettingSchema = new mongoose.Schema(
  {
    appName: {
      type: String,
      default: 'EuroMeet Online',
    },
    seoDescription: {
      type: String,
      default: 'Connect, chat, date, and share moments on EuroMeet Online.',
    },
    defaultCurrency: {
      type: String,
      default: 'USD',
    },
    features: {
      videoCalling: { type: Boolean, default: true },
      marketplace: { type: Boolean, default: true },
      reels: { type: Boolean, default: true },
      walletTransfers: { type: Boolean, default: true },
      virtualGifts: { type: Boolean, default: true },
      aiFeed: { type: Boolean, default: true },
    },
  },
  { timestamps: true }
);

export default mongoose.models.SiteSetting || mongoose.model('SiteSetting', SiteSettingSchema);
