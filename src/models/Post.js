import mongoose from 'mongoose';

const PostSchema = new mongoose.Schema(
  {
    authorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    content: {
      type: String,
      required: true,
      maxLength: 3000,
    },
    mediaUrls: {
      type: [String],
      default: [],
    },
    mediaType: {
      type: String,
      enum: ['text', 'image', 'video', 'audio'],
      default: 'text',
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
    sharesCount: {
      type: Number,
      default: 0,
    },
    tags: {
      type: [String],
      default: [],
    },
    isBoosted: {
      type: Boolean,
      default: false,
    },
    boostedUntil: {
      type: Date,
    },
    boostTier: {
      type: String,
      enum: ['basic', 'standard', 'ultra', null],
      default: null,
    },
    visibility: {
      type: String,
      enum: ['public', 'followers', 'matches'],
      default: 'public',
    },
  },
  { timestamps: true }
);

PostSchema.index({ createdAt: -1 });
PostSchema.index({ isBoosted: 1, boostedUntil: -1 });

export default mongoose.models.Post || mongoose.model('Post', PostSchema);
