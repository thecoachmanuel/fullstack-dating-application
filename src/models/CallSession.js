import mongoose from 'mongoose';

const CallSessionSchema = new mongoose.Schema(
  {
    callerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    receiverId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    type: {
      type: String,
      enum: ['audio', 'video'],
      default: 'video',
    },
    status: {
      type: String,
      enum: ['initiating', 'ringing', 'connected', 'ended', 'rejected', 'missed'],
      default: 'initiating',
    },
    sdpOffer: {
      type: String,
    },
    sdpAnswer: {
      type: String,
    },
    callerCandidates: {
      type: [Object],
      default: [],
    },
    receiverCandidates: {
      type: [Object],
      default: [],
    },
    startedAt: {
      type: Date,
    },
    endedAt: {
      type: Date,
    },
  },
  { timestamps: true }
);

CallSessionSchema.index({ receiverId: 1, status: 1 });
CallSessionSchema.index({ callerId: 1, status: 1 });

export default mongoose.models.CallSession || mongoose.model('CallSession', CallSessionSchema);
