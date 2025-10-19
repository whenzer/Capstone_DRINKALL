import React, { useEffect, useMemo, useState } from 'react';
import fetchWithRefresh, { API_BASE_URL } from '../utils/apiService';
import '../styles/admin.css';
import loadGoogleFonts from '../utils/loadGoogleFonts';

interface Product {
  _id: string;
  name: string;
  image?: string;
  price?: number;
  category?: string;
  isFeatured?: boolean;
  featuredRank?: number | null;
}

const AdminLanding: React.FC = () => {
  const [allProducts, setAllProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [title, setTitle] = useState<string>('Featured Products');
  const [description, setDescription] = useState<string>("Hand-selected premium spirits from the world's finest distilleries");
  const [savingText, setSavingText] = useState(false);
  const [bgMode, setBgMode] = useState<'color' | 'image'>('color');
  const [bgColor, setBgColor] = useState<string>('#f5f5f5');
  const [bgImage, setBgImage] = useState<string | null>(null);
  const [bgUploading, setBgUploading] = useState<boolean>(false);
  const [fontHeading, setFontHeading] = useState<string>('Inter');
  const [fontBody, setFontBody] = useState<string>('Inter');
  const fontOptions = ['Inter', 'Montserrat', 'Playfair Display', 'Poppins', 'Merriweather', 'Lato', 'Nunito', 'Roboto', 'Raleway'];
  const [fontHeadingColor, setFontHeadingColor] = useState<string>('#111111');
  const [fontBodyColor, setFontBodyColor] = useState<string>('#6b7280');

  useEffect(() => {
    let alive = true;
    const load = async () => {
      setLoading(true); setError(null);
      try {
        // Fetch all products from public shop API
        const resAll = await fetch(`${API_BASE_URL}/shop/products`, { method: 'GET', headers: { 'Accept': 'application/json' } });
        const jsonAll = await resAll.json();
        const all = Array.isArray(jsonAll?.data) ? jsonAll.data : [];
        // Fetch featured list from admin API for ranks
        let featuredMap = new Map<string, number | null>();
        try {
          const resFeat = await fetchWithRefresh(`${API_BASE_URL}/api/admin/products/featured`, { method: 'GET' });
          const jsonFeat = await resFeat.json();
          const feats: Product[] = Array.isArray(jsonFeat?.products) ? jsonFeat.products : [];
          feats.forEach((p) => featuredMap.set(p._id, (typeof p.featuredRank === 'number' ? p.featuredRank : null)));
        } catch {}
        if (!alive) return;
        const merged: Product[] = all.map((p: any) => ({
          _id: p._id,
          name: p.name,
          image: p.image,
          price: p.price,
          category: p.category,
          isFeatured: !!p.isFeatured || featuredMap.has(p._id),
          featuredRank: featuredMap.has(p._id) ? (featuredMap.get(p._id) as number | null) : (typeof p.featuredRank === 'number' ? p.featuredRank : null)
        }));
        setAllProducts(merged);
        // Load site config copy
        try {
          const cfgRes = await fetchWithRefresh(`${API_BASE_URL}/api/admin/site/config`, { method: 'GET' });
          const cfgJson = await cfgRes.json();
          const cfg = cfgJson?.config;
          if (cfg) {
            if (typeof cfg.featuredTitle === 'string') setTitle(cfg.featuredTitle);
            if (typeof cfg.featuredDescription === 'string') setDescription(cfg.featuredDescription);
            if (typeof cfg.featuredBgMode === 'string') setBgMode(cfg.featuredBgMode);
            if (typeof cfg.featuredBgColor === 'string') setBgColor(cfg.featuredBgColor);
            if (typeof cfg.featuredBgImage === 'string') setBgImage(cfg.featuredBgImage);
            if (typeof cfg.fontHeading === 'string') setFontHeading(cfg.fontHeading);
            if (typeof cfg.fontBody === 'string') setFontBody(cfg.fontBody);
            if (typeof cfg.fontHeadingColor === 'string') setFontHeadingColor(cfg.fontHeadingColor);
            if (typeof cfg.fontBodyColor === 'string') setFontBodyColor(cfg.fontBodyColor);
          }
        } catch {}
      } catch (err) {
        if (!alive) return;
        setError((err as Error)?.message || 'Failed to load products');
      } finally { if (alive) setLoading(false); }
    };
    load();
    return () => { alive = false; };
  }, []);

  const featured = useMemo(() => allProducts.filter(p => p.isFeatured).sort((a,b) => (a.featuredRank ?? 999) - (b.featuredRank ?? 999)), [allProducts]);
  const nonFeatured = useMemo(() => allProducts.filter(p => !p.isFeatured), [allProducts]);

  const toggleFeatured = async (p: Product, makeFeatured: boolean) => {
    try {
      const nextRank = makeFeatured ? (typeof p.featuredRank === 'number' ? p.featuredRank : featured.length) : null;
      const body = { featured: makeFeatured, featuredRank: nextRank } as any;
      const res = await fetchWithRefresh(`${API_BASE_URL}/api/admin/product/${p._id}/featured`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      const data = await res.json();
      setAllProducts(prev => prev.map(x => x._id === p._id ? data.product : x));
    } catch (err) {
      setError((err as Error)?.message || 'Failed to update featured');
    }
  };

  const move = (index: number, dir: -1 | 1) => {
    const next = [...featured];
    const ni = index + dir;
    if (ni < 0 || ni >= next.length) return;
    const [item] = next.splice(index, 1);
    next.splice(ni, 0, item);
    // Re-rank locally
    const ranked = next.map((p, i) => ({ ...p, featuredRank: i }));
    const merged = allProducts.map(p => {
      const r = ranked.find(x => x._id === p._id);
      return r ? r : p;
    });
    setAllProducts(merged);
  };

  const saveOrder = async () => {
    try {
      setSaving(true);
      const order = featured.map(p => p._id);
      try {
        const res = await fetchWithRefresh(`${API_BASE_URL}/api/admin/featured/order`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ order }) });
        const data = await res.json();
        const updated = data?.products || [];
        setAllProducts(prev => prev.map(p => updated.find((u: Product) => u._id === p._id) || p));
      } catch (bulkErr) {
        // Fallback: save rank per product if bulk endpoint not available
        for (let i = 0; i < order.length; i++) {
          const id = order[i];
          await fetchWithRefresh(`${API_BASE_URL}/api/admin/product/${id}/featured`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ featured: true, featuredRank: i }) });
        }
        // Refresh featured list
        const resFeat = await fetchWithRefresh(`${API_BASE_URL}/api/admin/products/featured`, { method: 'GET' });
        const jsonFeat = await resFeat.json();
        const updated: Product[] = Array.isArray(jsonFeat?.products) ? jsonFeat.products : [];
        setAllProducts(prev => prev.map(p => updated.find((u: Product) => u._id === p._id) || p));
      }
    } catch (err) {
      setError((err as Error)?.message || 'Failed to save order');
    } finally { setSaving(false); }
  };

  const saveText = async () => {
    try {
      setSavingText(true);
  const res = await fetchWithRefresh(`${API_BASE_URL}/api/admin/site/config`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ featuredTitle: title, featuredDescription: description, featuredBgMode: bgMode, featuredBgColor: bgColor, featuredBgImage: bgImage, fontHeading, fontBody, fontHeadingColor, fontBodyColor }) });
      await res.json();
    } catch (err) {
      setError((err as Error)?.message || 'Failed to save text');
    } finally { setSavingText(false); }
  };

  // Load fonts for preview in admin
  useEffect(() => {
    try { loadGoogleFonts([fontHeading, fontBody]); } catch {}
  }, [fontHeading, fontBody]);

  // Write preview data to localStorage so embedded Landing can render live
  useEffect(() => {
    try {
      const cfg = {
        featuredTitle: title,
        featuredDescription: description,
        featuredBgMode: bgMode,
        featuredBgColor: bgColor,
        featuredBgImage: bgImage,
        fontHeading,
        fontBody,
        fontHeadingColor,
        fontBodyColor,
      };
      localStorage.setItem('landingPreviewConfig', JSON.stringify(cfg));
    } catch {}
  }, [title, description, bgMode, bgColor, bgImage, fontHeading, fontBody, fontHeadingColor, fontBodyColor]);

  useEffect(() => {
    try {
      const prods = featured.map(p => ({
        _id: p._id,
        name: p.name,
        price: p.price ?? 0,
        image: p.image || '',
        description: 'Premium selection curated for you'
      }));
      localStorage.setItem('landingPreviewProducts', JSON.stringify(prods));
    } catch {}
  }, [featured]);

  if (loading) return <div className="admin-loading">Loading...</div>;
  if (error) return <div className="admin-loading">Error: {error}</div>;

  return (
    <div className="admin-panel">
      <div className="admin-panel-header">
        <div>
          <h2>Manage Landing Page</h2>
          <div className="admin-sub">Choose which products appear on the landing page and set their order. You can also edit the section title and description.</div>
        </div>
        <div>
          <button className="btn-primary" disabled={saving} onClick={saveOrder}>{saving ? 'Saving…' : 'Save Order'}</button>
        </div>
      </div>

      <section className="admin-card" style={{ background: '#fff', padding: 12, borderRadius: 12, boxShadow: '0 8px 24px rgba(2,6,23,0.06)', border: '1px solid #eef2f7', marginBottom: 16 }}>
        <h3>Landing Section Text</h3>
        <div style={{ display: 'grid', gap: 10, gridTemplateColumns: '1fr' }}>
          <label>
            <div className="admin-sub" style={{ marginBottom: 6 }}>Title</div>
            <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} />
          </label>
          <label>
            <div className="admin-sub" style={{ marginBottom: 6 }}>Description</div>
            <textarea rows={3} value={description} onChange={(e) => setDescription(e.target.value)} />
          </label>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <label>
              <div className="admin-sub" style={{ marginBottom: 6 }}>Background Mode</div>
              <select value={bgMode} onChange={(e) => setBgMode(e.target.value as 'color' | 'image')}>
                <option value="color">Color</option>
                <option value="image">Image</option>
              </select>
            </label>
            {bgMode === 'color' && (
              <label>
                <div className="admin-sub" style={{ marginBottom: 6 }}>Background Color</div>
                <input type="color" value={bgColor} onChange={(e) => setBgColor(e.target.value)} />
              </label>
            )}
            {bgMode === 'image' && (
              <div>
                <div className="admin-sub" style={{ marginBottom: 6 }}>Background Image</div>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      const reader = new FileReader();
                      reader.onload = async () => {
                        try {
                          setBgUploading(true);
                          const base64 = reader.result as string;
                          const res = await fetchWithRefresh(`${API_BASE_URL}/api/admin/site/upload-bg`, {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({ image: base64 })
                          });
                          const data = await res.json();
                          if (data?.url) setBgImage(data.url);
                        } catch (err) {
                          setError((err as Error)?.message || 'Failed to upload image');
                        } finally {
                          setBgUploading(false);
                        }
                      };
                      reader.readAsDataURL(file);
                    }}
                    disabled={bgUploading}
                  />
                  {bgImage && (
                    <button className="btn-danger" type="button" onClick={() => setBgImage(null)} disabled={bgUploading}>Remove Image</button>
                  )}
                  {bgUploading && <span className="muted" aria-live="polite">Uploading…</span>}
                </div>
              </div>
            )}
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <label>
              <div className="admin-sub" style={{ marginBottom: 6 }}>Heading Color</div>
              <input type="color" value={fontHeadingColor} onChange={(e) => setFontHeadingColor(e.target.value)} />
            </label>
            <label>
              <div className="admin-sub" style={{ marginBottom: 6 }}>Body Color</div>
              <input type="color" value={fontBodyColor} onChange={(e) => setFontBodyColor(e.target.value)} />
            </label>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <label>
              <div className="admin-sub" style={{ marginBottom: 6 }}>Heading Font</div>
              <select value={fontHeading} onChange={(e) => setFontHeading(e.target.value)}>
                {fontOptions.map(f => <option key={f} value={f}>{f}</option>)}
              </select>
            </label>
            <label>
              <div className="admin-sub" style={{ marginBottom: 6 }}>Body Font</div>
              <select value={fontBody} onChange={(e) => setFontBody(e.target.value)}>
                {fontOptions.map(f => <option key={f} value={f}>{f}</option>)}
              </select>
            </label>
          </div>
          {/* Font preview so we don't change the whole admin page */}
          <div style={{ marginTop: 8 }}>
            <div className="admin-sub" style={{ marginBottom: 6 }}>Font Preview</div>
            <div
              style={{
                border: '1px solid #eef2f7',
                borderRadius: 8,
                padding: '12px 14px',
                background: '#fafafa'
              }}
            >
              <div
                style={{
                  fontFamily: `'${fontHeading}', system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial`,
                  color: fontHeadingColor,
                  fontWeight: 700,
                  fontSize: 20,
                  lineHeight: 1.3,
                  marginBottom: 6
                }}
              >
                Lorem ipsum dolor sit amet
              </div>
              <div
                style={{
                  fontFamily: `'${fontBody}', system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial`,
                  color: fontBodyColor,
                  fontSize: 14,
                  lineHeight: 1.6
                }}
              >
                Lorem ipsum dolor sit amet, consectetur adipiscing elit. Integer nec odio. Praesent libero. Sed cursus ante dapibus diam.
              </div>
            </div>
          </div>
          {bgMode === 'image' && bgImage && (
            <div style={{ marginTop: 8 }}>
              <div className="admin-sub" style={{ marginBottom: 6 }}>Preview</div>
              <img src={bgImage} alt="Background preview" style={{ width: '100%', maxHeight: 200, objectFit: 'cover', borderRadius: 8, border: '1px solid #eef2f7' }} />
            </div>
          )}
          <div>
            <button className="btn-primary" onClick={saveText} disabled={savingText || bgUploading} aria-busy={savingText || bgUploading}>
              {bgUploading ? 'Uploading…' : (savingText ? 'Saving…' : 'Save Text')}
            </button>
          </div>
        </div>
      </section>

      {/* Live Landing Page Preview (embedded) */}
      <section className="admin-card" style={{ background: '#fff', padding: 12, borderRadius: 12, boxShadow: '0 8px 24px rgba(2,6,23,0.06)', border: '1px solid #eef2f7', marginBottom: 16 }}>
        <h3>Live Preview</h3>
        <div className="admin-sub" style={{ marginBottom: 8 }}>This is an embedded preview of your Landing Page. Changes above reflect here instantly.</div>
        <div style={{ border: '1px solid #e5e7eb', borderRadius: 12, overflow: 'hidden' }}>
          <iframe
            title="Landing Preview"
            src="/?preview=1"
            style={{ width: '100%', height: 900, border: '0', background: '#fff' }}
          />
        </div>
      </section>

      <section style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        <div>
          <h3>Featured on Landing</h3>
          <div className="admin-products-grid">
            {featured.map((p, idx) => (
              <div key={p._id} className="admin-product-card">
                <img src={p.image || ''} alt={p.name} />
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 8 }}>
                  <div style={{ fontWeight: 700 }}>{idx + 1}. {p.name}</div>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button className="btn-small" onClick={() => move(idx, -1)} disabled={idx === 0}>↑</button>
                    <button className="btn-small" onClick={() => move(idx, 1)} disabled={idx === featured.length - 1}>↓</button>
                    <button className="btn-danger" onClick={() => toggleFeatured(p, false)}>Remove</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
        <div>
          <h3>All Products</h3>
          <div className="admin-products-grid">
            {nonFeatured.map((p) => (
              <div key={p._id} className="admin-product-card">
                <img src={p.image || ''} alt={p.name} />
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 8 }}>
                  <div style={{ fontWeight: 700 }}>{p.name}</div>
                  <button className="btn-primary" onClick={() => toggleFeatured(p, true)}>Feature</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default AdminLanding;
