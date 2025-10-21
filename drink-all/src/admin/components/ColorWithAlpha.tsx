import React, { useMemo, useState } from 'react';

interface Props {
  value?: string | null;
  onChange?: (value: string) => void;
}

const clamp = (v: number, a = 0, b = 255) => Math.max(a, Math.min(b, Math.round(v)));

const hexToRgb = (hex: string) => {
  if (!hex) return null;
  const h = hex.replace('#', '').trim();
  if (h.length === 3) {
    const r = parseInt(h[0] + h[0], 16);
    const g = parseInt(h[1] + h[1], 16);
    const b = parseInt(h[2] + h[2], 16);
    return { r, g, b };
  }
  if (h.length === 6) {
    const r = parseInt(h.substring(0, 2), 16);
    const g = parseInt(h.substring(2, 4), 16);
    const b = parseInt(h.substring(4, 6), 16);
    return { r, g, b };
  }
  return null;
};

const rgbStringToObj = (s: string) => {
  if (!s) return null;
  const m = s.match(/rgba?\s*\(([^)]+)\)/i);
  if (!m) return null;
  const parts = m[1].split(',').map(p => p.trim());
  const r = Number(parts[0]);
  const g = Number(parts[1]);
  const b = Number(parts[2]);
  const a = parts[3] !== undefined ? Number(parts[3]) : 1;
  return { r, g, b, a };
};

const toHex = (r: number, g: number, b: number) => {
  const to2 = (n: number) => clamp(n).toString(16).padStart(2, '0');
  return `#${to2(r)}${to2(g)}${to2(b)}`;
};

const ColorWithAlpha: React.FC<Props> = ({ value, onChange }) => {
  // Parse incoming value (hex or rgba)
  const parsed = useMemo(() => {
    if (!value) return { hex: '#000000', alpha: 1 };
    const rgb = rgbStringToObj(value);
    if (rgb) return { hex: toHex(rgb.r, rgb.g, rgb.b), alpha: isFinite(rgb.a) ? rgb.a : 1 };
    const hex = String(value).startsWith('#') ? String(value) : '#000000';
    return { hex, alpha: 1 };
  }, [value]);

  const [hex, setHex] = useState(parsed.hex);
  const [alpha, setAlpha] = useState<number>(parsed.alpha);

  // Keep local state in sync when external value changes
  React.useEffect(() => {
    setHex(parsed.hex);
    setAlpha(parsed.alpha);
  }, [parsed.hex, parsed.alpha]);

  const emit = (h: string, a: number) => {
    if (!onChange) return;
    if (a === 1) {
      onChange(h);
    } else {
      const rgb = hexToRgb(h) || { r: 0, g: 0, b: 0 };
      onChange(`rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${Number(a.toFixed(3))})`);
    }
  };

  return (
    <div className="color-with-alpha" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
      <input
        type="color"
        value={hex}
        onChange={(e) => { setHex(e.target.value); emit(e.target.value, alpha); }}
        style={{ width: 36, height: 28, padding: 0, border: 'none', background: 'transparent' }}
      />
      <input
        type="text"
        value={hex}
        onChange={(e) => { const v = e.target.value; setHex(v); /* Don't emit until valid hex */ }}
        onBlur={(e) => { const v = e.target.value.trim(); const ok = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(v); if (ok) { setHex(v); emit(v, alpha); } else { setHex(parsed.hex); } }}
        style={{ width: 88 }}
      />
      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
        <input
          type="range"
          min={0}
          max={100}
          value={Math.round(alpha * 100)}
          onChange={(e) => { const a = Number(e.target.value) / 100; setAlpha(a); emit(hex, a); }}
        />
        <span style={{ width: 36, textAlign: 'right', color: '#444' }}>{Math.round(alpha * 100)}%</span>
      </div>
    </div>
  );
};

export default ColorWithAlpha;
