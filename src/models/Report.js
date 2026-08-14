import mongoose from 'mongoose';

const ReportSchema = new mongoose.Schema(
  {
    reporterId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    reportedId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      index: true,
    },
    contentType: {
      type: String,
      enum: ['user', 'post', 'reel', 'message', 'listing'],
      required: true,
    },
    contentId: {
      type: String,
      required: true,
    },
    reason: {
      type: String,
      required: true,
      enum: ['harassment', 'inappropriate_content', 'spam', 'scam', 'fake_profile', 'other'],
    },
    details: {
      type: String,
      default: '',
      maxLength: 1000,
    },
    status: {
      type: String,
      enum: ['pending', 'resolved', 'dismissed'],
      default: 'pending',
      index: true,
    },
    actionTaken: {
      type: String,
      default: '',
    },
  },
  { timestamps: true }
);

export default mongoose.models.Report || mongoose.model('Report', ReportSchema);
