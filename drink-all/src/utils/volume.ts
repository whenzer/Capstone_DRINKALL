// Utility to parse measurement strings and compute volume in milliliters and approximate shots
export interface VolumeResult {
  ml: number | null;
  shots: number | null;
  formatted?: string | null;
}

const unitMap: { [key: string]: number } = {
  ml: 1,
  milliliter: 1,
  milliliters: 1,
  l: 1000,
  liter: 1000,
  liters: 1000,
  cl: 10,
  centiliter: 10,
  centiliters: 10,
  oz: 29.5735, // fluid ounce to ml
  "fl oz": 29.5735,
};

export { unitMap };

// Default shot size in ml (common ranges: 25-44 ml). We'll pick 30 ml as standard.
export const DEFAULT_SHOT_ML = 30;

// Default shot sizes by category (ml). These are approximations and can be tuned.
export const CATEGORY_SHOT_ML: { [category: string]: number } = {
  spirits: 44, // standard spirit shot
  wine: 150, // approximate small wine glass
  beer: 330, // typical bottle/can
  'non-alcoholic': 250, // generic serving size for non-alcoholic beverages
};

/**
 * Parse measurement and compute volume and approximate shots.
 * @param input measurement string (e.g., '750ml', '0.75 L')
 * @param category optional product category to choose shot size
 * @param shotMl optional explicit shot ml override
 */
export type MeasurementObject = { num: number; unit: string };

function normalizeToString(input?: string | MeasurementObject | null): string | null {
  if (!input) return null;
  if (typeof input === 'string') return input;
  const { num, unit } = input as MeasurementObject;
  if (typeof num === 'number' && isFinite(num) && unit) return `${num}${unit}`;
  return null;
}

export function parseMeasurementToMl(input?: string | MeasurementObject | null, category?: string | null, shotMl?: number): VolumeResult {
  const str = normalizeToString(input);
  if (!str) return { ml: null, shots: null, formatted: null };
  const s = str.trim().toLowerCase();

  // Common patterns: 750ml, 0.75 l, 750 ml, 1.5L, 330 mL, 750-ml (be defensive)
  // Remove weird characters except dot, digits, slash and letters
  const cleaned = s.replace(/[^0-9.\/a-z\s]/g, ' ').replace(/\s+/g, ' ').trim();

  // Try to capture fraction like 1/2 or mixed numbers (not common here but safe)
  // We'll split by space to get number and unit tokens
  const parts = cleaned.split(' ').filter(Boolean);
  if (parts.length === 0) return { ml: null, shots: null, formatted: null };

  // Find numeric token and unit token (may be combined like '750ml')
  let numToken: string | null = null;
  let unitToken: string | null = null;

  // If string contains letters and digits together, split number from letters
  const matchCombined = parts[0].match(/^([0-9./]+)([a-z]+)?$/);
  if (matchCombined) {
    numToken = matchCombined[1];
    if (matchCombined[2]) unitToken = matchCombined[2];
    if (parts.length > 1 && !unitToken) unitToken = parts[1];
  } else {
    numToken = parts[0];
    unitToken = parts[1] || null;
  }

  // If number contains a slash (like '3/4'), evaluate it
  let value = NaN;
  try {
    if (numToken && numToken.includes('/')) {
      const [a, b] = numToken.split('/').map((x) => parseFloat(x));
      if (!isNaN(a) && !isNaN(b) && b !== 0) value = a / b;
    } else if (numToken) {
      value = parseFloat(numToken);
    }
  } catch (e) { value = NaN; }

  if (isNaN(value)) return { ml: null, shots: null, formatted: null };

  // Determine unit multiplier
  let multiplier = 1; // assume ml if no unit provided
  if (unitToken) {
    const ut = unitToken.toLowerCase().replace(/[^a-z]/g, '');
    if (ut in unitMap) multiplier = unitMap[ut];
    else {
      // Try to match by prefix (e.g., 'mls', 'milliliters')
      const found = Object.keys(unitMap).find((k) => k.startsWith(ut) || ut.startsWith(k));
      if (found) multiplier = unitMap[found];
    }
  } else {
    // No unit token: heuristics — if value >= 1000 treat as ml otherwise if <=10 treat as liters?
    // Safer default: if value > 100 then assume ml, if <=10 and value has decimal maybe liters
    if (value > 100) multiplier = 1; // ml
    else multiplier = 1; // default ml to avoid accidental L misinterpretation
  }

  // Special handling: if unit was 'l' but number looks like 0.75 and multiplier applied accordingly it's fine.
  const ml = value * multiplier;
  if (!isFinite(ml) || ml <= 0) return { ml: null, shots: null, formatted: null };

  // Determine shot size: explicit override > category mapping > default
  let chosenShotMl = DEFAULT_SHOT_ML;
  if (typeof shotMl === 'number' && isFinite(shotMl) && shotMl > 0) chosenShotMl = shotMl;
  else if (category) {
    const key = category.toLowerCase();
    if (key in CATEGORY_SHOT_ML) chosenShotMl = CATEGORY_SHOT_ML[key];
  }

  const shots = Math.round(ml / chosenShotMl);
  const formatted = `${ml} ml`;
  return { ml, shots, formatted };
}

export default parseMeasurementToMl;
