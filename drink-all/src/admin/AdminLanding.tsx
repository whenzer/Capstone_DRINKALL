import React, { useEffect, useMemo, useState } from 'react';
import fetchWithRefresh, { API_BASE_URL } from '../utils/apiService';
import '../styles/admin.css';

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
  // Static editing tools removed for renovation
  // default height is applied inline when creating sections
  // Live preview device preset
  const [previewDevice, setPreviewDevice] = useState<'mobile'|'tablet'|'desktop'>('desktop');
  // New: sections manager (MVP) - dynamic sections
  const [sections, setSections] = useState<Array<{ id: string }>>([]);
  const [activeSectionId, setActiveSectionId] = useState<string | null>(null);
  const moveSection = async (id: string, dir: -1 | 1) => {
    let next: Array<{ id: string }> = [];
    setSections((prev) => {
      const idx = prev.findIndex((s) => s.id === id);
      if (idx < 0) return prev;
      const ni = idx + dir;
      if (ni < 0 || ni >= prev.length) return prev;
      next = [...prev];
      const [item] = next.splice(idx, 1);
      next.splice(ni, 0, item);
      return next;
    });
    try {
      if (next.length > 0) {
        await fetchWithRefresh(`${API_BASE_URL}/api/admin/site/config`, {
          method: 'PUT', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ sectionsOrder: next.map(s => s.id) })
        });
      }
    } catch {}
  };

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
          if (cfg && Array.isArray(cfg.sections)) {
            const minimal = cfg.sections.map((s: any, idx: number) => ({ id: String(s.id || s.sectionId || `sec_${idx}`) }));
            setSections(minimal);
            setActiveSectionId(minimal[0]?.id || null);
          } else {
            setSections([]);
            setActiveSectionId(null);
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

  // Removed saveText and static editing; only sections can be added/removed/reordered for now

  // No more preview config writing; only sections list is shared

  // Share sections with preview (include current defaults so new sections are visible)
  useEffect(() => {
    try {
      const payload = sections.map((s) => ({ id: s.id }));
      localStorage.setItem('landingPreviewSections', JSON.stringify(payload));
    } catch {}
  }, [sections]);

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

  // No more per-element drag syncing from preview

  if (loading) return <div className="admin-loading">Loading...</div>;
  if (error) return <div className="admin-loading">Error: {error}</div>;
  const deviceWidth = previewDevice === 'mobile' ? 390 : previewDevice === 'tablet' ? 768 : (previewDevice === 'desktop' ? 1440 : undefined);

  return (
    <div className="admin-panel">
      {/* Section Manager (MVP) */}
      <section className="admin-card" style={{ background: '#fff', padding: 12, borderRadius: 12, boxShadow: '0 8px 24px rgba(2,6,23,0.06)', border: '1px solid #eef2f7', marginBottom: 16 }}>
        <h3>Sections</h3>
        <div className="admin-sub" style={{ marginBottom: 8 }}>You can only edit one section at a time to avoid conflicts.</div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
          {sections.map((s, idx) => (
            <div key={s.id} style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
              <button className={activeSectionId === s.id ? 'btn-primary' : 'btn-secondary'} onClick={() => {
                setActiveSectionId(s.id);
                try {
                  localStorage.setItem('landingPreviewActiveSection', s.id);
                  if (window) {
                    window.postMessage({ type: 'landingPreview:setActiveSection', id: s.id }, '*');
                  }
                } catch {}
              }}>Section</button>
              <div style={{ display: 'flex', gap: 4 }}>
                <button className="btn-small" onClick={() => moveSection(s.id, -1)} disabled={idx === 0}>←</button>
                <button className="btn-small" onClick={() => moveSection(s.id, 1)} disabled={idx === sections.length - 1}>→</button>
              </div>
            </div>
          ))}
          <button
            className="btn-secondary"
            onClick={async () => {
              const id = `sec_${Date.now()}`;
              const next = [...sections, { id }];
              setSections(next);
              setActiveSectionId(id);
              try {
                localStorage.setItem('landingPreviewActiveSection', id);
                if (window) window.postMessage({ type: 'landingPreview:setActiveSection', id }, '*');
              } catch {}
              // Persist immediately so the section exists server-side
              try {
                // Send the new section with backend-friendly defaults
                const minimal = next.map(s => ({ id: s.id, background: { mode: 'color', color: '#f5f5f5', image: null }, height: 720 }));
                const res = await fetchWithRefresh(`${API_BASE_URL}/api/admin/site/config`, {
                  method: 'PUT', headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({ sections: minimal, sectionsOrder: next.map(s => s.id) })
                });
                const saved = await res.json();
                const cfg = saved?.config;
                if (cfg && Array.isArray(cfg.sections)) {
                  setSections(cfg.sections.map((s: any, idx: number) => ({ id: String(s.id || `sec_${idx}`) })));
                }
              } catch (e) {
                setError((e as Error)?.message || 'Failed to add section');
              }
            }}
          >
            + Add Section
          </button>
          {/* Delete active section */}
          {sections.length > 0 && activeSectionId && (
            <button
              className="btn-danger"
              onClick={async () => {
                const toDelete = activeSectionId!;
                // Optimistic local removal
                setSections((prev) => prev.filter((s) => s.id !== toDelete));
                const nextActive = (sections.find((s) => s.id !== toDelete)?.id) || null;
                setActiveSectionId(nextActive);
                try {
                  if (nextActive) {
                    localStorage.setItem('landingPreviewActiveSection', nextActive);
                    if (window) window.postMessage({ type: 'landingPreview:setActiveSection', id: nextActive }, '*');
                  } else {
                    localStorage.removeItem('landingPreviewActiveSection');
                    if (window) window.postMessage({ type: 'landingPreview:setActiveSection', id: '' }, '*');
                  }
                } catch {}
                try {
                  const res = await fetchWithRefresh(`${API_BASE_URL}/api/admin/site/config`, {
                    method: 'PUT', headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ deleteSectionIds: [toDelete], sectionsOrder: sections.filter(s => s.id !== toDelete).map(s => s.id) })
                  });
                  const saved = await res.json();
                  const cfg = saved?.config;
                  if (cfg && Array.isArray(cfg.sections)) {
                    setSections(cfg.sections.map((s: any, idx: number) => ({ id: String(s.id || s.sectionId || `sec_${idx}`) })));
                    const first = cfg.sections[0];
                    setActiveSectionId(first ? String(first.id || first.sectionId) : null);
                  }
                } catch {}
              }}
            >
              Delete Active
            </button>
          )}
        </div>
      </section>
      <div className="admin-panel-header">
        <div>
          <h2>Manage Landing Page</h2>
          <div className="admin-sub">Choose which products appear on the landing page and set their order. Section styling and widgets are being renovated.</div>
        </div>
        <div>
          <button className="btn-primary" disabled={saving} onClick={saveOrder}>{saving ? 'Saving…' : 'Save Order'}</button>
        </div>
      </div>

      {/* Static editing tools removed for renovation */}

      {/* Live Landing Page Preview (embedded) */}
      <section className="admin-card" style={{ background: '#fff', padding: 12, borderRadius: 12, boxShadow: '0 8px 24px rgba(2,6,23,0.06)', border: '1px solid #eef2f7', marginBottom: 16 }}>
        <h3>Live Preview</h3>
        <div className="admin-sub" style={{ marginBottom: 8 }}>This is an embedded preview of your Landing Page. Changes above reflect here instantly. Use the device presets to preview responsiveness.</div>
        <div style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
          <button className={previewDevice === 'mobile' ? 'btn-primary' : 'btn-secondary'} onClick={() => setPreviewDevice('mobile')}>Mobile</button>
          <button className={previewDevice === 'tablet' ? 'btn-primary' : 'btn-secondary'} onClick={() => setPreviewDevice('tablet')}>Tablet</button>
          <button className={previewDevice === 'desktop' ? 'btn-primary' : 'btn-secondary'} onClick={() => setPreviewDevice('desktop')}>Desktop</button>
        </div>
        <div style={{ border: '1px solid #e5e7eb', borderRadius: 12, overflowX: 'auto', overflowY: 'hidden', width: '100%', margin: '0 auto' }}>
          <iframe
            title="Landing Preview"
            src="/?preview=1#products"
            style={{ width: deviceWidth ? deviceWidth : '100%', height: 900, border: '0', background: '#fff', display: 'block', margin: '0 auto' }}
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
