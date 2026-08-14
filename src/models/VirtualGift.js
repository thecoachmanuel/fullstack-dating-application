import mongoose from 'mongoose';

const VirtualGiftSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      unique: true,
    },
    description: {
      type: String,
      default: '',
    },
    icon: {
      type: String,
      required: true, // Emoji or SVG / image URL
    },
    cost: {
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
      enum: ['romantic', 'celebration', 'luxury', 'fun'],
      default: 'romantic',
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

export default mongoose.models.VirtualGift || mongoose.model('VirtualGift', VirtualGiftSchema);
