import mongoose from 'mongoose';

const ReelSchema = new mongoose.Schema(
  {
    creatorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    videoUrl: {
      type: String,
      required: true,
    },
    thumbnailUrl: {
      type: String,
    },
    caption: {
      type: String,
      default: '',
      maxLength: 500,
    },
    musicTitle: {
      type: String,
      default: 'Original Audio',
    },
    likes: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
    ],
    likesCount: {
      type: Number,
      default: 0,
    },
    commentsCount: {
      type: Number,
      default: 0,
    },
    viewsCount: {
      type: Number,
      default: 0,
    },
    sharesCount: {
      type: Number,
      default: 0,
    },
    duration: {
      type: Number, // in seconds
      default: 15,
    },
  },
  { timestamps: true }
);

ReelSchema.index({ createdAt: -1 });
ReelSchema.index({ viewsCount: -1 });

export default mongoose.models.Reel || mongoose.model('Reel', ReelSchema);
