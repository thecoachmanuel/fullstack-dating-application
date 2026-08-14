import mongoose from 'mongoose';

const WalletSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
      index: true,
    },
    balance: {
      type: Number,
      default: 1000.0, // starting balance bonus
      min: 0,
    },
    currency: {
      type: String,
      enum: ['USD', 'NGN', 'EUR', 'GBP'],
      default: 'USD',
    },
  },
  { timestamps: true }
);

export default mongoose.models.Wallet || mongoose.model('Wallet', WalletSchema);
