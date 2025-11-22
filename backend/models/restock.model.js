import mongoose from 'mongoose';

const restockSchema = new mongoose.Schema({
  productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true, index: true },
  adminId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  quantity: { type: Number, required: true }, // positive for restocks, negative for manual deductions
  previousStock: { type: Number, required: true },
  newStock: { type: Number, required: true },
  source: { type: String, default: null }, // e.g. supplier or PO number
  note: { type: String, default: '' },
  metadata: { type: Object, default: undefined },
}, { timestamps: true });

// Helpful compound index for product + time based queries
restockSchema.index({ productId: 1, createdAt: -1 });

export default mongoose.model('RestockHistory', restockSchema);
