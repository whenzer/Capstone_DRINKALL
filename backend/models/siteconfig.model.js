import mongoose from 'mongoose';

const siteConfigSchema = new mongoose.Schema({
  featuredTitle: { type: String, default: 'Featured Products' },
  featuredDescription: { type: String, default: "Hand-selected premium spirits from the world's finest distilleries" },
  featuredBgMode: { type: String, enum: ['color', 'image'], default: 'color' },
  featuredBgColor: { type: String, default: '#f5f5f5' },
  featuredBgImage: { type: String, default: null },
  fontHeading: { type: String, default: 'Inter' },
  fontBody: { type: String, default: 'Inter' },
  fontHeadingColor: { type: String, default: '#111111' },
  fontBodyColor: { type: String, default: '#6b7280' },
}, { timestamps: true });

export default mongoose.model('SiteConfig', siteConfigSchema);