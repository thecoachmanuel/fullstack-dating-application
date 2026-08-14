import mongoose from 'mongoose';

const UserSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    passwordHash: {
      type: String,
      required: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    username: {
      type: String,
      unique: true,
      sparse: true,
      lowercase: true,
      trim: true,
    },
    age: {
      type: Number,
      min: 18,
      max: 120,
    },
    gender: {
      type: String,
      enum: ['male', 'female', 'non-binary', 'other'],
    },
    interestedIn: {
      type: [String],
      default: ['male', 'female', 'non-binary', 'other'],
    },
    bio: {
      type: String,
      default: '',
      maxLength: 1000,
    },
    photos: {
      type: [String],
      default: [],
    },
    interests: {
      type: [String],
      default: [],
    },
    location: {
      city: String,
      country: String,
      coordinates: {
        type: [Number], // [longitude, latitude]
        index: '2dsphere',
      },
    },
    isVerified: {
      type: Boolean,
      default: false,
    },
    subscriptionTier: {
      type: String,
      enum: ['free', 'vip', 'pro', 'elite'],
      default: 'free',
    },
    ringtoneId: {
      type: Number,
      default: 1,
    },
    lastSeen: {
      type: Date,
      default: Date.now,
    },
    isOnline: {
      type: Boolean,
      default: false,
    },
    profileScore: {
      type: Number,
      default: 100,
    },
    points: {
      type: Number,
      default: 50,
    },
    streak: {
      current: { type: Number, default: 1 },
      lastActive: { type: Date, default: Date.now },
    },
    badges: {
      type: [String],
      default: ['Newcomer'],
    },
    kycStatus: {
      type: String,
      enum: ['not_started', 'pending', 'approved', 'rejected'],
      default: 'not_started',
    },
    role: {
      type: String,
      enum: ['user', 'moderator', 'admin'],
      default: 'user',
    },
    isBanned: {
      type: Boolean,
      default: false,
    },
    phoneNumber: {
      type: String,
      sparse: true,
    },
    blockedUsers: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
    ],
    privacySettings: {
      showLastSeen: { type: Boolean, default: true },
      allowMessagesFrom: {
        type: String,
        enum: ['everyone', 'matches_only'],
        default: 'everyone',
      },
      showAge: { type: Boolean, default: true },
      showLocation: { type: Boolean, default: true },
    },
    preferences: {
      minAge: { type: Number, default: 18 },
      maxAge: { type: Number, default: 65 },
      maxDistanceKm: { type: Number, default: 100 },
    },
  },
  { timestamps: true }
);

UserSchema.index({ role: 1 });
UserSchema.index({ isVerified: 1 });

export default mongoose.models.User || mongoose.model('User', UserSchema);
