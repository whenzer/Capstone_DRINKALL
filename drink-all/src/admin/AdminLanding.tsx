import React, { useEffect, useMemo, useRef, useState } from 'react';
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
  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const [allProducts, setAllProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  // Static editing tools removed for renovation
  // default height is applied inline when creating sections
  // Live preview device preset
  const [previewDevice, setPreviewDevice] = useState<'mobile'|'tablet'|'desktop'>('desktop');
  // New: sections manager (MVP) - dynamic sections
  type Section = {
    id: string;
    name?: string;
    background?: { mode?: 'color'|'image'; color?: string; image?: string|null };
    height?: number;
    components?: Array<any>;
  };
  const [sections, setSections] = useState<Section[]>([]);
  const [activeSectionId, setActiveSectionId] = useState<string | null>(null);
  const activeSection = useMemo(() => sections.find(s => s.id === activeSectionId) || null, [sections, activeSectionId]);
  const [savingSection, setSavingSection] = useState(false);
  const [secError, setSecError] = useState<string | null>(null);
  // Recursive selection path for nested components (ids from root -> ... -> target)
  const [selectedPath, setSelectedPath] = useState<string[]>([]);
  const [compError, setCompError] = useState<string | null>(null);
  // Preview scope: single active section (default) or full landing page
  const [previewScope, setPreviewScope] = useState<'single'|'full'>('single');
  const moveSection = async (id: string, dir: -1 | 1) => {
    let next: Section[] = [];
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
            const list: Section[] = cfg.sections.map((s: any, idx: number) => ({
              id: String(s.id || s.sectionId || `sec_${idx}`),
              name: typeof s.name === 'string' ? s.name : '',
              background: s.background && typeof s.background === 'object' ? s.background : { mode: 'color', color: '#f5f5f5', image: null },
              height: typeof s.height === 'number' ? s.height : 720,
              components: Array.isArray(s.components) ? s.components : []
            }));
            setSections(list);
            setActiveSectionId(list[0]?.id || null);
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
  // Reset selection when switching sections
  useEffect(() => {
    setSelectedPath([]);
  }, [activeSectionId]);
  // Auto-resize preview iframe height based on messages from preview
  useEffect(() => {
    const onMessage = (e: MessageEvent) => {
      if (e?.data?.type === 'landingPreview:height') {
        const h = Number(e.data.height) || 0;
        if (h > 0 && iframeRef.current) {
          try { iframeRef.current.style.height = Math.max(h, 320) + 'px'; } catch {}
        }
      }
    };
    try { window.addEventListener('message', onMessage); } catch {}
    return () => { try { window.removeEventListener('message', onMessage); } catch {} };
  }, []);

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

  // Share sections with preview (full details so preview renders properly)
  useEffect(() => {
    try {
  const safeComponents = (list: any[]): any[] => list.map((c: any) => ({ id: c.id || c.componentId, type: c.type, props: c.props || {}, layout: c.layout || {}, animation: c.animation || {}, locked: !!c.locked, children: Array.isArray(c.children) ? safeComponents(c.children) : [] }));
      const payload = sections.map((s) => ({ id: s.id, name: s.name || '', background: s.background || { mode: 'color', color: '#f5f5f5', image: null }, height: typeof s.height === 'number' ? s.height : 720, components: Array.isArray(s.components) ? safeComponents(s.components) : [] }));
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
              <button
                className={activeSectionId === s.id ? 'btn-primary' : 'btn-secondary'}
                title={(s.name && s.name.trim()) ? s.name : `Section ${idx + 1}`}
                onClick={() => {
                setActiveSectionId(s.id);
                try {
                  localStorage.setItem('landingPreviewActiveSection', s.id);
                  if (window) {
                    window.postMessage({ type: 'landingPreview:setActiveSection', id: s.id }, '*');
                    const w = iframeRef.current?.contentWindow;
                    if (w) w.postMessage({ type: 'landingPreview:setActiveSection', id: s.id }, '*');
                  }
                } catch {}
              }}
              >
                {(s.name && s.name.trim()) ? s.name : `Section ${idx + 1}`}
              </button>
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
              const newSec: Section = { id, name: '', background: { mode: 'color', color: '#f5f5f5', image: null }, height: 720, components: [] };
              const next: Section[] = [...sections, newSec];
              setSections(next);
              setActiveSectionId(id);
              try {
                localStorage.setItem('landingPreviewActiveSection', id);
                if (window) {
                  window.postMessage({ type: 'landingPreview:setActiveSection', id }, '*');
                  const w = iframeRef.current?.contentWindow;
                  if (w) w.postMessage({ type: 'landingPreview:setActiveSection', id }, '*');
                }
              } catch {}
              // Persist immediately so the section exists server-side
              try {
                // Send the new section with backend-friendly defaults
                const minimal = next.map(s => ({ id: s.id, name: s.name || '', background: s.background, height: s.height }));
                const res = await fetchWithRefresh(`${API_BASE_URL}/api/admin/site/config`, {
                  method: 'PUT', headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({ sections: minimal, sectionsOrder: next.map(s => s.id) })
                });
                const saved = await res.json();
                const cfg = saved?.config;
                if (cfg && Array.isArray(cfg.sections)) {
                  setSections(cfg.sections.map((s: any, idx: number) => ({ id: String(s.id || s.sectionId || `sec_${idx}`), name: s.name || '', background: s.background, height: s.height, components: s.components })));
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
                    if (window) {
                      window.postMessage({ type: 'landingPreview:setActiveSection', id: nextActive }, '*');
                      const w = iframeRef.current?.contentWindow;
                      if (w) w.postMessage({ type: 'landingPreview:setActiveSection', id: nextActive }, '*');
                    }
                  } else {
                    localStorage.removeItem('landingPreviewActiveSection');
                    if (window) {
                      window.postMessage({ type: 'landingPreview:setActiveSection', id: '' }, '*');
                      const w = iframeRef.current?.contentWindow;
                      if (w) w.postMessage({ type: 'landingPreview:setActiveSection', id: '' }, '*');
                    }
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
                    setSections(cfg.sections.map((s: any, idx: number) => ({ id: String(s.id || s.sectionId || `sec_${idx}`), name: s.name || '', background: s.background, height: s.height, components: s.components })));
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

      {/* Section Properties Editor */}
      {activeSection && (
        <section className="admin-card" style={{ background: '#fff', padding: 12, borderRadius: 12, boxShadow: '0 8px 24px rgba(2,6,23,0.06)', border: '1px solid #eef2f7', marginBottom: 16 }}>
          <h3>Section Properties</h3>
          <div className="admin-sub" style={{ marginBottom: 8 }}>Edit basic properties of the selected section.</div>
          {secError && <div style={{ color: '#b00020', marginBottom: 8 }}>Error: {secError}</div>}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div>
              <label className="admin-label">Name</label>
              <input
                type="text"
                className="admin-input"
                placeholder="Section name (for reference)"
                value={activeSection.name || ''}
                onChange={(e) => setSections(prev => prev.map(s => s.id === activeSection.id ? ({ ...s, name: e.target.value }) : s))}
              />
            </div>
            <div>
              <label className="admin-label">Background Mode</label>
              <select
                className="admin-input"
                value={activeSection.background?.mode || 'color'}
                onChange={(e) => {
                  const mode = (e.target.value as 'color'|'image');
                  setSections(prev => prev.map(s => s.id === activeSection.id ? ({
                    ...s,
                    background: {
                      mode,
                      color: s.background?.color || '#f5f5f5',
                      image: mode === 'image' ? (s.background?.image ?? null) : null,
                    }
                  }) : s));
                }}
              >
                <option value="color">Color</option>
                <option value="image">Image</option>
              </select>

              {(activeSection.background?.mode || 'color') === 'color' ? (
                <div style={{ marginTop: 8 }}>
                  <label className="admin-label">Background Color</label>
                  <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                    <input
                      type="color"
                      value={activeSection.background?.color || '#f5f5f5'}
                      onChange={(e) => setSections(prev => prev.map(s => s.id === activeSection.id ? ({ ...s, background: { ...s.background, mode: 'color', color: e.target.value, image: null } }) : s))}
                    />
                    <input
                      type="text"
                      className="admin-input"
                      value={activeSection.background?.color || '#f5f5f5'}
                      onChange={(e) => setSections(prev => prev.map(s => s.id === activeSection.id ? ({ ...s, background: { ...s.background, mode: 'color', color: e.target.value, image: null } }) : s))}
                    />
                  </div>
                </div>
              ) : (
                <div style={{ marginTop: 8 }}>
                  <label className="admin-label">Background Image</label>
                  {activeSection.background?.image ? (
                    <div style={{ marginBottom: 8 }}>
                      <img src={activeSection.background.image} alt="Background" style={{ width: '100%', maxHeight: 140, objectFit: 'cover', border: '1px solid #e5e7eb', borderRadius: 8 }} />
                    </div>
                  ) : null}
                  <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                    <input
                      type="text"
                      placeholder="Paste image URL"
                      className="admin-input"
                      value={activeSection.background?.image || ''}
                      onChange={(e) => setSections(prev => prev.map(s => s.id === activeSection.id ? ({ ...s, background: { ...s.background, mode: 'image', image: e.target.value } }) : s))}
                      style={{ flex: 1 }}
                    />
                    <label className="btn-secondary" style={{ cursor: 'pointer' }}>
                      Upload
                      <input
                        type="file"
                        accept="image/*"
                        style={{ display: 'none' }}
                        onChange={async (e) => {
                          const file = e.target.files && e.target.files[0];
                          if (!file) return;
                          setSecError(null);
                          try {
                            const reader = new FileReader();
                            const dataUrl = await new Promise<string>((resolve, reject) => {
                              reader.onerror = () => reject(new Error('Failed to read file'));
                              reader.onload = () => resolve(String(reader.result));
                              reader.readAsDataURL(file);
                            });
                            const res = await fetchWithRefresh(`${API_BASE_URL}/api/admin/site/upload-bg`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ image: dataUrl }) });
                            const json = await res.json();
                            if (!json?.success || !json?.url) throw new Error(json?.message || 'Upload failed');
                            setSections(prev => prev.map(s => s.id === activeSection.id ? ({ ...s, background: { mode: 'image', color: s.background?.color || '#f5f5f5', image: json.url } }) : s));
                          } catch (err) {
                            setSecError((err as Error)?.message || 'Failed to upload image');
                          } finally {
                            // reset input
                            try { (e.target as HTMLInputElement).value = ''; } catch {}
                          }
                        }}
                      />
                    </label>
                    {activeSection.background?.image && (
                      <button className="btn-danger" onClick={() => setSections(prev => prev.map(s => s.id === activeSection.id ? ({ ...s, background: { mode: 'color', color: s.background?.color || '#f5f5f5', image: null } }) : s))}>Clear</button>
                    )}
                  </div>
                </div>
              )}
            </div>
            <div>
              <label className="admin-label">Height (px)</label>
              <input
                type="number"
                className="admin-input"
                min={320}
                max={2000}
                value={typeof activeSection.height === 'number' ? activeSection.height : 720}
                onChange={(e) => {
                  const v = Math.max(320, Math.min(2000, Number(e.target.value) || 720));
                  setSections(prev => prev.map(s => s.id === activeSection.id ? ({ ...s, height: v }) : s));
                }}
              />
              <div style={{ marginTop: 8, display: 'flex', gap: 8 }}>
                <button
                  className="btn-primary"
                  disabled={savingSection}
                  onClick={async () => {
                    if (!activeSection) return;
                    setSavingSection(true); setSecError(null);
                    try {
                      const payload = [{ id: activeSection.id, name: activeSection.name || '', background: activeSection.background || { mode: 'color', color: '#f5f5f5', image: null }, height: typeof activeSection.height === 'number' ? activeSection.height : 720, components: Array.isArray(activeSection.components) ? activeSection.components : [] }];
                      const res = await fetchWithRefresh(`${API_BASE_URL}/api/admin/site/config`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ sections: payload }) });
                      const saved = await res.json();
                      const cfg = saved?.config;
                      if (cfg && Array.isArray(cfg.sections)) {
                        const list: Section[] = cfg.sections.map((s: any, idx: number) => ({ id: String(s.id || s.sectionId || `sec_${idx}`), name: s.name || '', background: s.background, height: s.height, components: Array.isArray(s.components) ? s.components : [] }));
                        setSections(list);
                      }
                    } catch (err) {
                      setSecError((err as Error)?.message || 'Failed to save section');
                    } finally {
                      setSavingSection(false);
                    }
                  }}
                >
                  {savingSection ? 'Saving…' : 'Save Section'}
                </button>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Components Editor for Active Section (supports arbitrary nesting) */}
      {activeSection && (
        <section className="admin-card" style={{ background: '#fff', padding: 12, borderRadius: 12, boxShadow: '0 8px 24px rgba(2,6,23,0.06)', border: '1px solid #eef2f7', marginBottom: 16 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3>Components</h3>
            <div style={{ display: 'flex', gap: 8 }}>
              <button className="btn-secondary" onClick={() => {
                const id = `cmp_${Date.now()}`;
                const newCmp = { id, type: 'text', props: { text: 'New text', variant: 'p', color: '#111', size: 16, align: 'left', fontFamily: 'Inter' }, layout: { posMode: 'normal', x: 0, y: 0, align: 'left', width: 0, height: 0, zIndex: 1, widthUnit: '%', heightUnit: 'px' }, animation: { name: '', duration: 0.6, delay: 0, iteration: 1 }, children: [] } as any;
                setSections(prev => prev.map(s => s.id === activeSection.id ? ({ ...s, components: [...(s.components || []), newCmp] }) : s));
                setSelectedPath([id]);
              }}>+ Add Component</button>
            </div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '300px 1fr', gap: 12 }}>
            {/* Left: Nested components tree */}
            <div style={{ borderRight: '1px solid #eef2f7', paddingRight: 8 }}>
              {(!activeSection.components || activeSection.components.length === 0) && (
                <div style={{ color: '#888' }}>No components. Click "+ Add Component" to begin.</div>
              )}
              {(() => {
                const renderTree = (list: any[], pathPrefix: string[] = []) => (
                  <ul style={{ listStyle: 'none', paddingLeft: pathPrefix.length ? 12 : 0, margin: 0 }}>
                    {list.map((node: any) => {
                      const id = String(node.id || node.componentId);
                      const path = [...pathPrefix, id];
                      const isSelected = JSON.stringify(path) === JSON.stringify(selectedPath);
                      const isContainer = String(node.type) === 'container';
                      return (
                        <li key={id} style={{ marginBottom: 6 }}>
                          <button
                            className={isSelected ? 'btn-primary' : 'btn-secondary'}
                            style={{ width: '100%', justifyContent: 'flex-start' }}
                            onClick={() => setSelectedPath(path)}
                            title={String(node.type)}
                          >
                            {String(node.type)}
                          </button>
                          {isContainer && Array.isArray(node.children) && node.children.length > 0 && (
                            renderTree(node.children, path)
                          )}
                        </li>
                      );
                    })}
                  </ul>
                );
                return renderTree(Array.isArray(activeSection.components) ? activeSection.components : []);
              })()}
            </div>
            {/* Right: properties editor for selected node */}
            <div>
              {(() => {
                // Helpers to get/update the selected node by path
                const getSelected = () => {
                  const comps = Array.isArray(activeSection.components) ? activeSection.components : [];
                  if (!selectedPath.length) return { node: null as any, siblings: comps, index: -1 };
                  let siblings = comps;
                  let node: any = null;
                  let idx = -1;
                  for (let d = 0; d < selectedPath.length; d++) {
                    const id = selectedPath[d];
                    idx = siblings.findIndex((x: any) => String(x.id || x.componentId) === String(id));
                    if (idx === -1) return { node: null as any, siblings, index: -1 };
                    node = siblings[idx];
                    siblings = Array.isArray(node.children) ? node.children : [];
                  }
                  // siblings is now children of node; we want siblings of the node itself, so we need to recompute
                  // Re-traverse to get parent siblings
                  let sibs = comps;
                  for (let d = 0; d < selectedPath.length - 1; d++) {
                    const id = selectedPath[d];
                    const ix = sibs.findIndex((x: any) => String(x.id || x.componentId) === String(id));
                    if (ix === -1) break;
                    sibs = Array.isArray(sibs[ix].children) ? sibs[ix].children : [];
                  }
                  const lastId = selectedPath[selectedPath.length - 1];
                  const i = sibs.findIndex((x: any) => String(x.id || x.componentId) === String(lastId));
                  return { node, siblings: sibs, index: i };
                };

                const updateSelected = (updater: (prev: any) => any) => {
                  setSections(prev => prev.map(s => {
                    if (s.id !== activeSection.id) return s;
                    const mapList = (list: any[], depth: number): any[] => {
                      if (depth >= selectedPath.length) return list;
                      const id = selectedPath[depth];
                      return list.map((item: any) => {
                        const itemId = String(item.id || item.componentId);
                        if (itemId !== String(id)) return item;
                        if (depth === selectedPath.length - 1) {
                          return updater(item);
                        }
                        const childList = Array.isArray(item.children) ? item.children : [];
                        return { ...item, children: mapList(childList, depth + 1) };
                      });
                    };
                    const comps = Array.isArray(s.components) ? s.components : [];
                    return { ...s, components: mapList(comps, 0) };
                  }));
                };

                const deleteSelected = () => {
                  if (!selectedPath.length) return;
                  setSections(prev => prev.map(s => {
                    if (s.id !== activeSection.id) return s;
                    const delAt = (list: any[], depth: number): any[] => {
                      const id = selectedPath[depth];
                      if (depth === selectedPath.length - 1) {
                        return list.filter((x: any) => String(x.id || x.componentId) !== String(id));
                      }
                      return list.map((x: any) => {
                        const xId = String(x.id || x.componentId);
                        if (xId !== String(id)) return x;
                        const childList = Array.isArray(x.children) ? x.children : [];
                        return { ...x, children: delAt(childList, depth + 1) };
                      });
                    };
                    return { ...s, components: delAt(Array.isArray(s.components) ? s.components : [], 0) };
                  }));
                  // Move selection up to parent
                  setSelectedPath(prev => prev.slice(0, -1));
                };

                const moveSelected = (dir: -1 | 1) => {
                  if (!selectedPath.length) return;
                  setSections(prev => prev.map(s => {
                    if (s.id !== activeSection.id) return s;
                    const moveAt = (list: any[], depth: number): any[] => {
                      const id = selectedPath[depth];
                      if (depth === selectedPath.length - 1) {
                        const idx = list.findIndex((x: any) => String(x.id || x.componentId) === String(id));
                        if (idx === -1) return list;
                        const ni = idx + dir;
                        if (ni < 0 || ni >= list.length) return list;
                        const next = [...list];
                        const [it] = next.splice(idx, 1);
                        next.splice(ni, 0, it);
                        return next;
                      }
                      return list.map((x: any) => {
                        const xId = String(x.id || x.componentId);
                        if (xId !== String(id)) return x;
                        const childList = Array.isArray(x.children) ? x.children : [];
                        return { ...x, children: moveAt(childList, depth + 1) };
                      });
                    };
                    return { ...s, components: moveAt(Array.isArray(s.components) ? s.components : [], 0) };
                  }));
                };

                const addChildToSelected = () => {
                  const { node } = getSelected();
                  if (!node || String(node.type) !== 'container') return;
                  const id = `cmp_${Date.now()}`;
                  const newChild = { id, type: 'text', props: { text: 'Child text', variant: 'p', color: '#111', size: 14, align: 'left', fontFamily: 'Inter' }, layout: { posMode: 'normal', x: 0, y: 0, align: 'left', width: 0, height: 0, zIndex: 1, widthUnit: '%', heightUnit: 'px' }, animation: { name: '', duration: 0.6, delay: 0, iteration: 1 }, children: [] } as any;
                  updateSelected((x: any) => ({ ...x, children: Array.isArray(x.children) ? [...x.children, newChild] : [newChild] }));
                  setSelectedPath(prev => [...prev, id]);
                };

                const { node, siblings, index } = getSelected();
                if (!node) return <div style={{ color: '#888' }}>Select a component from the tree to edit.</div>;

                const commonLayout = (
                  <>
                    <label className="admin-label">Position Mode</label>
                    <select className="admin-input" value={node.layout?.posMode || 'normal'} onChange={(e) => updateSelected((x: any) => ({ ...x, layout: { ...x.layout, posMode: e.target.value } }))}>
                      <option value="normal">Normal</option>
                      <option value="absolute">Absolute</option>
                    </select>
                    {node.layout?.posMode === 'absolute' && (
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                        <div>
                          <label className="admin-label">X (%)</label>
                          <input type="number" className="admin-input" value={node.layout?.x ?? 0} onChange={(e) => updateSelected((x: any) => ({ ...x, layout: { ...x.layout, x: Number(e.target.value) } }))} />
                        </div>
                        <div>
                          <label className="admin-label">Y (%)</label>
                          <input type="number" className="admin-input" value={node.layout?.y ?? 0} onChange={(e) => updateSelected((x: any) => ({ ...x, layout: { ...x.layout, y: Number(e.target.value) } }))} />
                        </div>
                      </div>
                    )}
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                      <div>
                        <label className="admin-label">Align</label>
                        <select className="admin-input" value={node.layout?.align || 'left'} onChange={(e) => updateSelected((x: any) => ({ ...x, layout: { ...x.layout, align: e.target.value } }))}>
                          <option value="left">Left</option>
                          <option value="center">Center</option>
                          <option value="right">Right</option>
                        </select>
                      </div>
                      <div>
                        <label className="admin-label">Z-Index</label>
                        <input type="number" className="admin-input" value={node.layout?.zIndex ?? 1} onChange={(e) => updateSelected((x: any) => ({ ...x, layout: { ...x.layout, zIndex: Number(e.target.value) } }))} />
                      </div>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                      <div>
                        <label className="admin-label">Width</label>
                        <div style={{ display: 'flex', gap: 8 }}>
                          <input type="number" className="admin-input" value={node.layout?.width ?? 0} onChange={(e) => updateSelected((x: any) => ({ ...x, layout: { ...x.layout, width: Number(e.target.value) } }))} />
                          <select className="admin-input" style={{ maxWidth: 90 }} value={node.layout?.widthUnit || '%'} onChange={(e) => updateSelected((x: any) => ({ ...x, layout: { ...x.layout, widthUnit: e.target.value } }))}>
                            <option value="%">%</option>
                            <option value="px">px</option>
                          </select>
                        </div>
                      </div>
                      <div>
                        <label className="admin-label">Height</label>
                        <div style={{ display: 'flex', gap: 8 }}>
                          <input type="number" className="admin-input" value={node.layout?.height ?? 0} onChange={(e) => updateSelected((x: any) => ({ ...x, layout: { ...x.layout, height: Number(e.target.value) } }))} />
                          <select className="admin-input" style={{ maxWidth: 120 }} value={node.layout?.heightUnit || 'px'} onChange={(e) => updateSelected((x: any) => ({ ...x, layout: { ...x.layout, heightUnit: e.target.value } }))}>
                            <option value="px">px</option>
                            <option value="auto">auto</option>
                          </select>
                        </div>
                      </div>
                    </div>
                    <label className="admin-label">Animation</label>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                      <div>
                        <select className="admin-input" value={node.animation?.name || ''} onChange={(e) => updateSelected((x: any) => ({ ...x, animation: { ...x.animation, name: e.target.value } }))}>
                          <option value="">None</option>
                          <option value="fadeIn">Fade In</option>
                          <option value="slideUp">Slide Up</option>
                          <option value="zoomIn">Zoom In</option>
                        </select>
                      </div>
                      <div>
                        <input type="number" className="admin-input" value={node.animation?.duration ?? 0.6} step={0.1} min={0} onChange={(e) => updateSelected((x: any) => ({ ...x, animation: { ...x.animation, duration: Number(e.target.value) } }))} />
                      </div>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                      <div>
                        <label className="admin-label">Delay (s)</label>
                        <input type="number" className="admin-input" value={node.animation?.delay ?? 0} step={0.1} min={0} onChange={(e) => updateSelected((x: any) => ({ ...x, animation: { ...x.animation, delay: Number(e.target.value) } }))} />
                      </div>
                      <div>
                        <label className="admin-label">Iteration</label>
                        <input type="number" className="admin-input" value={node.animation?.iteration ?? 1} min={1} onChange={(e) => updateSelected((x: any) => ({ ...x, animation: { ...x.animation, iteration: Number(e.target.value) } }))} />
                      </div>
                    </div>
                  </>
                );
                const type = String(node.type);
                return (
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                    {compError && <div style={{ gridColumn: '1 / span 2', color: '#b00020' }}>Error: {compError}</div>}
                    <div>
                      <label className="admin-label">Type</label>
                      <select className="admin-input" value={type} onChange={(e) => updateSelected((x: any) => ({ ...x, type: e.target.value }))}>
                        <option value="text">Text</option>
                        <option value="divider">Divider</option>
                        <option value="image">Image</option>
                        <option value="products">Products</option>
                        <option value="container">Container</option>
                      </select>
                    </div>

                    {/* Per-type properties */}
                    {type === 'text' && (
                      <>
                        <div>
                          <label className="admin-label">Text</label>
                          <input type="text" className="admin-input" value={node.props?.text || ''} onChange={(e) => updateSelected((x: any) => ({ ...x, props: { ...x.props, text: e.target.value } }))} />
                        </div>
                        <div>
                          <label className="admin-label">Variant</label>
                          <select className="admin-input" value={node.props?.variant || 'p'} onChange={(e) => updateSelected((x: any) => ({ ...x, props: { ...x.props, variant: e.target.value } }))}>
                            <option value="h1">H1</option>
                            <option value="h2">H2</option>
                            <option value="h3">H3</option>
                            <option value="p">Paragraph</option>
                          </select>
                        </div>
                        <div>
                          <label className="admin-label">Font Family</label>
                          <input type="text" className="admin-input" placeholder="Inter, sans-serif" value={node.props?.fontFamily || 'Inter'} onChange={(e) => updateSelected((x: any) => ({ ...x, props: { ...x.props, fontFamily: e.target.value } }))} />
                        </div>
                        <div>
                          <label className="admin-label">Font Size</label>
                          <input type="number" className="admin-input" value={node.props?.size ?? 16} onChange={(e) => updateSelected((x: any) => ({ ...x, props: { ...x.props, size: Number(e.target.value) } }))} />
                        </div>
                        <div>
                          <label className="admin-label">Color</label>
                          <input type="color" value={node.props?.color || '#111111'} onChange={(e) => updateSelected((x: any) => ({ ...x, props: { ...x.props, color: e.target.value } }))} />
                        </div>
                        <div>
                          <label className="admin-label">Text Align</label>
                          <select className="admin-input" value={node.props?.align || 'left'} onChange={(e) => updateSelected((x: any) => ({ ...x, props: { ...x.props, align: e.target.value } }))}>
                            <option value="left">Left</option>
                            <option value="center">Center</option>
                            <option value="right">Right</option>
                          </select>
                        </div>
                      </>
                    )}

                    {type === 'divider' && (
                      <>
                        <div>
                          <label className="admin-label">Width (px)</label>
                          <input type="number" className="admin-input" value={node.props?.width ?? 140} onChange={(e) => updateSelected((x: any) => ({ ...x, props: { ...x.props, width: Number(e.target.value) } }))} />
                        </div>
                        <div>
                          <label className="admin-label">Height (px)</label>
                          <input type="number" className="admin-input" value={node.props?.height ?? 4} onChange={(e) => updateSelected((x: any) => ({ ...x, props: { ...x.props, height: Number(e.target.value) } }))} />
                        </div>
                        <div>
                          <label className="admin-label">Color</label>
                          <input type="color" value={node.props?.color || '#111111'} onChange={(e) => updateSelected((x: any) => ({ ...x, props: { ...x.props, color: e.target.value } }))} />
                        </div>
                        <div>
                          <label className="admin-label">Opacity</label>
                          <input type="number" className="admin-input" value={node.props?.opacity ?? 1} step={0.05} min={0} max={1} onChange={(e) => updateSelected((x: any) => ({ ...x, props: { ...x.props, opacity: Number(e.target.value) } }))} />
                        </div>
                      </>
                    )}

                    {type === 'image' && (
                      <>
                        <div>
                          <label className="admin-label">Image URL</label>
                          <input type="text" className="admin-input" value={node.props?.src || ''} onChange={(e) => updateSelected((x: any) => ({ ...x, props: { ...x.props, src: e.target.value } }))} />
                        </div>
                        <div>
                          <label className="admin-label">Upload</label>
                          <label className="btn-secondary" style={{ cursor: 'pointer' }}>
                            Upload Image
                            <input
                              type="file"
                              accept="image/*"
                              style={{ display: 'none' }}
                              onChange={async (e) => {
                                const file = e.target.files && e.target.files[0];
                                if (!file) return;
                                setCompError(null);
                                try {
                                  const reader = new FileReader();
                                  const dataUrl = await new Promise<string>((resolve, reject) => {
                                    reader.onerror = () => reject(new Error('Failed to read file'));
                                    reader.onload = () => resolve(String(reader.result));
                                    reader.readAsDataURL(file);
                                  });
                                  const res = await fetchWithRefresh(`${API_BASE_URL}/api/admin/site/upload-bg`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ image: dataUrl }) });
                                  const json = await res.json();
                                  if (!json?.success || !json?.url) throw new Error(json?.message || 'Upload failed');
                                  updateSelected((x: any) => ({ ...x, props: { ...x.props, src: json.url } }));
                                } catch (err) {
                                  setCompError((err as Error)?.message || 'Failed to upload image');
                                } finally {
                                  try { (e.target as HTMLInputElement).value = ''; } catch {}
                                }
                              }}
                            />
                          </label>
                        </div>
                        <div>
                          <label className="admin-label">Alt Text</label>
                          <input type="text" className="admin-input" value={node.props?.alt || ''} onChange={(e) => updateSelected((x: any) => ({ ...x, props: { ...x.props, alt: e.target.value } }))} />
                        </div>
                        <div>
                          <label className="admin-label">Object Fit</label>
                          <select className="admin-input" value={node.props?.fit || 'cover'} onChange={(e) => updateSelected((x: any) => ({ ...x, props: { ...x.props, fit: e.target.value } }))}>
                            <option value="cover">Cover</option>
                            <option value="contain">Contain</option>
                            <option value="fill">Fill</option>
                          </select>
                        </div>
                        <div>
                          <label className="admin-label">Opacity</label>
                          <input type="number" className="admin-input" value={node.props?.opacity ?? 1} min={0} max={1} step={0.05} onChange={(e) => updateSelected((x: any) => ({ ...x, props: { ...x.props, opacity: Number(e.target.value) } }))} />
                        </div>
                      </>
                    )}

                    {type === 'products' && (
                      <>
                        <div>
                          <label className="admin-label">Source</label>
                          <select className="admin-input" value={node.props?.source || 'featured'} onChange={(e) => updateSelected((x: any) => ({ ...x, props: { ...x.props, source: e.target.value } }))}>
                            <option value="featured">Featured</option>
                            <option value="category">Category</option>
                          </select>
                        </div>
                        {node.props?.source === 'category' && (
                          <div>
                            <label className="admin-label">Category</label>
                            <input type="text" className="admin-input" value={node.props?.category || ''} onChange={(e) => updateSelected((x: any) => ({ ...x, props: { ...x.props, category: e.target.value } }))} />
                          </div>
                        )}
                        <div>
                          <label className="admin-label">Max Items</label>
                          <input type="number" className="admin-input" value={node.props?.limit ?? 5} min={1} max={20} onChange={(e) => updateSelected((x: any) => ({ ...x, props: { ...x.props, limit: Number(e.target.value) } }))} />
                        </div>
                      </>
                    )}

                    {type === 'container' && (
                      <>
                        <div>
                          <label className="admin-label">Background Color</label>
                          <input type="color" value={node.props?.bgColor || '#ffffff'} onChange={(e) => updateSelected((x: any) => ({ ...x, props: { ...x.props, bgColor: e.target.value } }))} />
                        </div>
                        <div>
                          <label className="admin-label">Padding (px)</label>
                          <input type="number" className="admin-input" value={node.props?.padding ?? 16} onChange={(e) => updateSelected((x: any) => ({ ...x, props: { ...x.props, padding: Number(e.target.value) } }))} />
                        </div>
                        {/* Children Management (any depth) */}
                        <div style={{ gridColumn: '1 / span 2', marginTop: 8, borderTop: '1px solid #eef2f7', paddingTop: 8 }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <h4 style={{ margin: 0 }}>Children</h4>
                            <button className="btn-secondary" onClick={addChildToSelected}>+ Add Child</button>
                          </div>
                          <div className="admin-sub" style={{ marginTop: 6 }}>Use the tree on the left to select and edit any child, including nested containers.</div>
                        </div>
                      </>
                    )}

                    {/* Common layout and animation */}
                    <div style={{ gridColumn: '1 / span 2' }}>{commonLayout}</div>

                    {/* Danger zone */}
                    <div style={{ gridColumn: '1 / span 2', marginTop: 8 }}>
                      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                        <button className="btn-small" onClick={() => moveSelected(-1)} disabled={index <= 0}>Move Up</button>
                        <button className="btn-small" onClick={() => moveSelected(1)} disabled={index < 0 || (Array.isArray(siblings) ? index >= siblings.length - 1 : true)}>Move Down</button>
                        <button className="btn-danger" onClick={deleteSelected}>Delete</button>
                      </div>
                    </div>
                  </div>
                );
              })()}
            </div>
          </div>
        </section>
      )}

      {/* Live Landing Page Preview (embedded) */}
      <section className="admin-card" style={{ background: '#fff', padding: 12, borderRadius: 12, boxShadow: '0 8px 24px rgba(2,6,23,0.06)', border: '1px solid #eef2f7', marginBottom: 16 }}>
        <h3>Live Preview</h3>
        <div className="admin-sub" style={{ marginBottom: 8 }}>This is an embedded preview of your Landing Page. Changes above reflect here instantly. Use the device presets to preview responsiveness.</div>
        <div style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
          <button className={previewDevice === 'mobile' ? 'btn-primary' : 'btn-secondary'} onClick={() => setPreviewDevice('mobile')}>Mobile</button>
          <button className={previewDevice === 'tablet' ? 'btn-primary' : 'btn-secondary'} onClick={() => setPreviewDevice('tablet')}>Tablet</button>
          <button className={previewDevice === 'desktop' ? 'btn-primary' : 'btn-secondary'} onClick={() => setPreviewDevice('desktop')}>Desktop</button>
          <div style={{ width: 1, background: '#eef2f7', margin: '0 6px' }} />
          <button
            className={previewScope === 'single' ? 'btn-primary' : 'btn-secondary'}
            onClick={() => {
              setPreviewScope('single');
              if (activeSectionId) {
                try {
                  localStorage.setItem('landingPreviewActiveSection', activeSectionId);
                  window.postMessage({ type: 'landingPreview:setActiveSection', id: activeSectionId }, '*');
                  const w = iframeRef.current?.contentWindow; if (w) w.postMessage({ type: 'landingPreview:setActiveSection', id: activeSectionId }, '*');
                } catch {}
              }
            }}
          >Single section</button>
          <button
            className={previewScope === 'full' ? 'btn-primary' : 'btn-secondary'}
            onClick={() => {
              setPreviewScope('full');
              try {
                localStorage.removeItem('landingPreviewActiveSection');
                window.postMessage({ type: 'landingPreview:setActiveSection', id: '' }, '*');
                const w = iframeRef.current?.contentWindow; if (w) w.postMessage({ type: 'landingPreview:setActiveSection', id: '' }, '*');
              } catch {}
            }}
          >Full page</button>
        </div>
        <iframe
          title="Landing Preview"
          src="/?preview=1"
          style={{ width: deviceWidth ? deviceWidth : '100%', height: 900, border: 0, background: 'transparent', display: 'block', margin: '0 auto' }}
          ref={iframeRef}
        />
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
