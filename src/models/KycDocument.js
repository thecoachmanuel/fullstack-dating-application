import mongoose from 'mongoose';

const KycDocumentSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    documentType: {
      type: String,
      enum: ['passport', 'national_id', 'drivers_license', 'bvn'],
      required: true,
    },
    documentNumber: {
      type: String,
      required: true,
    },
    frontImageUrl: {
      type: String,
      required: true,
    },
    backImageUrl: {
      type: String,
    },
    selfieUrl: {
      type: String,
      required: true,
    },
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: 'pending',
      index: true,
    },
    rejectionReason: {
      type: String,
      default: '',
    },
    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    reviewedAt: {
      type: Date,
    },
  },
  { timestamps: true }
);

export default mongoose.models.KycDocument || mongoose.model('KycDocument', KycDocumentSchema);
