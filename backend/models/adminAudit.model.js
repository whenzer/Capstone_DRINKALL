import mongoose from 'mongoose';

const adminAuditSchema = new mongoose.Schema({
  adminId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  action: { type: String, required: true },
  reason: { type: String },
  payload: { type: mongoose.Schema.Types.Mixed },
}, { timestamps: true });

export default mongoose.model('AdminAudit', adminAuditSchema);
