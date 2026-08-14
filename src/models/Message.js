import mongoose from 'mongoose';

const MessageSchema = new mongoose.Schema(
  {
    conversationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Conversation',
      required: true,
      index: true,
    },
    senderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    receiverId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    text: {
      type: String,
      default: '',
    },
    mediaUrl: {
      type: String,
    },
    mediaType: {
      type: String,
      enum: ['text', 'image', 'video', 'audio', 'file', 'gift'],
      default: 'text',
    },
    isViewOnce: {
      type: Boolean,
      default: false,
    },
    viewedBy: [
      {
        userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        viewedAt: { type: Date, default: Date.now },
      },
    ],
    isRead: {
      type: Boolean,
      default: false,
    },
    giftData: {
      giftId: { type: mongoose.Schema.Types.ObjectId, ref: 'VirtualGift' },
      giftName: String,
      cost: Number,
    },
  },
  { timestamps: true }
);

MessageSchema.index({ conversationId: 1, createdAt: 1 });

export default mongoose.models.Message || mongoose.model('Message', MessageSchema);
