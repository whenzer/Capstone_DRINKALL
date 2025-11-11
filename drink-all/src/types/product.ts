// Central Product Type & Normalizer
// Provides a unified interface matching the new backend schema while remaining
// backward compatible with legacy flat `category` and string `measurement` fields.

export interface ProductMeta {
  category?: string;
  subcategory?: string;
  collection?: string;
  tags?: string[];
}

export interface ProductMeasurement {
  num: number;
  unit: string; // ml, L, oz, etc.
}

export interface Product {
  _id: string;
  name: string;
  description?: string;
  // Legacy flat category retained; prefer meta.category
  category?: string;
  meta?: ProductMeta;
  price: number;
  image?: string;
  stock?: number;
  rating?: number;
  ratings?: any[]; // keep loose typing for now
  measurement?: string | ProductMeasurement;
  origin?: string; // 'local' | 'imported'
  isFeatured?: boolean;
  featuredRank?: number | null;
  variants?: string[];
}

// Attempts to parse a measurement string like "750ml", "0.75 L", "330 ml" etc.
// Returns a ProductMeasurement object or null if parsing fails.
export function parseMeasurementString(raw: string): ProductMeasurement | null {
  if (!raw || typeof raw !== 'string') return null;
  const s = raw.trim().toLowerCase();
  // Extract number + unit (letters)
  const m = s.match(/([0-9]*\.?[0-9]+)\s*([a-z]+)/);
  if (!m) return null;
  const num = parseFloat(m[1]);
  const unit = m[2];
  if (!isFinite(num) || !unit) return null;
  return { num, unit };
}

// Normalizes a raw product object coming from backend or legacy sources.
// Ensures `meta.category` exists (fallback from flat category) and converts
// measurement string to object (while preserving original string).
export function normalizeProduct(raw: any): Product {
  if (!raw || typeof raw !== 'object') {
    return {
      _id: '',
      name: '',
      price: 0,
    } as Product;
  }
  const meta: ProductMeta = {
    ...(raw.meta || {}),
  };
  if (!meta.category && typeof raw.category === 'string') meta.category = raw.category;

  let measurement: string | ProductMeasurement | undefined = raw.measurement;
  if (typeof raw.measurement === 'string') {
    const parsed = parseMeasurementString(raw.measurement);
    // Keep object form if parsed successfully, but retain original string in case UI expects it.
    if (parsed) measurement = parsed; // consumer can still render as string using helper
  }

  return {
    _id: String(raw._id || raw.id || ''),
    name: String(raw.name || ''),
    description: typeof raw.description === 'string' ? raw.description : undefined,
    category: typeof raw.category === 'string' ? raw.category : undefined,
    meta,
    price: typeof raw.price === 'number' ? raw.price : Number(raw.price) || 0,
    image: typeof raw.image === 'string' ? raw.image : undefined,
    stock: typeof raw.stock === 'number' ? raw.stock : (raw.stock != null ? Number(raw.stock) : undefined),
    rating: typeof raw.rating === 'number' ? raw.rating : (raw.rating != null ? Number(raw.rating) : undefined),
    ratings: Array.isArray(raw.ratings) ? raw.ratings : undefined,
    measurement,
    origin: typeof raw.origin === 'string' ? raw.origin : undefined,
    isFeatured: !!raw.isFeatured,
    featuredRank: typeof raw.featuredRank === 'number' ? raw.featuredRank : null,
    variants: Array.isArray(raw.variants) ? raw.variants : undefined,
  };
}

// Helper to get displayable measurement string regardless of shape.
export function formatMeasurement(m?: string | ProductMeasurement): string {
  if (!m) return '';
  if (typeof m === 'string') return m;
  const num = Number.isFinite(m.num) ? m.num : 0;
  return `${num}${m.unit}`;
}

// Helper to obtain category with fallback.
export function getProductCategory(p: Product): string {
  return p.meta?.category || p.category || 'Uncategorized';
}
