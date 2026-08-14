import mongoose from 'mongoose';

const LikeSchema = new mongoose.Schema(
  {
    likerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    likedId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    isMatch: {
      type: Boolean,
      default: false,
    },
    matchedAt: {
      type: Date,
    },
  },
  { timestamps: true }
);

LikeSchema.index({ likerId: 1, likedId: 1 }, { unique: true });

export default mongoose.models.Like || mongoose.model('Like', LikeSchema);
