import mongoose from 'mongoose';

const verificationSessionSchema = new mongoose.Schema({
  flowId: { type: String, required: true, unique: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  accessToken: { type: String },
  refreshToken: { type: String },
  createdAt: { type: Date, default: Date.now },
  expiresAt: { type: Date }
});

// TTL for cleanup (optional) - set via expiresAt index
verificationSessionSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export default mongoose.model('VerificationSession', verificationSessionSchema);
