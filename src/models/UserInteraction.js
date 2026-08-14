import mongoose from 'mongoose';

const UserInteractionSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    contentType: {
      type: String,
      enum: ['post', 'reel', 'profile'],
      required: true,
    },
    contentId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      index: true,
    },
    interactionType: {
      type: String,
      enum: ['view', 'like', 'comment', 'share', 'watch_time'],
      required: true,
    },
    interactionValue: {
      type: Number,
      default: 1,
    },
  },
  { timestamps: true }
);

UserInteractionSchema.index({ userId: 1, contentType: 1, contentId: 1 });

export default mongoose.models.UserInteraction || mongoose.model('UserInteraction', UserInteractionSchema);
