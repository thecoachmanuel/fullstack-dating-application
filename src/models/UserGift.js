import mongoose from 'mongoose';

const UserGiftSchema = new mongoose.Schema(
  {
    senderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    recipientId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    giftId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'VirtualGift',
      required: true,
    },
    message: {
      type: String,
      default: '',
      maxLength: 300,
    },
    cost: {
      type: Number,
      required: true,
    },
  },
  { timestamps: true }
);

export default mongoose.models.UserGift || mongoose.model('UserGift', UserGiftSchema);
