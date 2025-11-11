import React, { useEffect, useMemo, useRef, useState } from 'react';
import fetchWithRefresh, { API_BASE_URL } from '../utils/apiService';
import '../styles/admin.css';
import '../styles/quick-editor.css';
import TemplateChooser from './components/TemplateChooser';
import QuickEditor from './components/QuickEditor';
import './components/registry';
import { normalizeProduct } from '../types/product';

interface Product {
  _id: string;
  name: string;
  image?: string;
  price?: number;
  category?: string; // legacy, admin landing uses featured only
  meta?: { category?: string };
  isFeatured?: boolean;
  featuredRank?: number | null;
}

interface SectionLayout {
  type: 'flex' | 'grid' | 'absolute';
  direction: 'vertical' | 'horizontal';
  justifyContent: string;
  alignItems: string;
  gap: number;
  padding: { top: number; right: number; bottom: number; left: number };
  gridColumns: number;
  gridRows: number;
  containerWidth: 'full' | 'contained' | 'narrow';
  verticalAlignment: 'top' | 'center' | 'bottom';
  horizontalAlignment: 'left' | 'center' | 'right';
}

interface SectionStyle {
  borderRadius: {
    topLeft: number;
    topRight: number;
    bottomRight: number;
    bottomLeft: number;
  };
}

const DEFAULT_LAYOUT: SectionLayout = {
  type: 'flex',
  direction: 'vertical',
  justifyContent: 'start',
  alignItems: 'start',
  gap: 16,
  padding: { top: 0, right: 0, bottom: 0, left: 0 },
  gridColumns: 3,
  gridRows: 1,
  containerWidth: 'contained',
  verticalAlignment: 'top',
  horizontalAlignment: 'left'
};

const DEFAULT_STYLE: SectionStyle = {
  borderRadius: { topLeft: 0, topRight: 0, bottomRight: 0, bottomLeft: 0 }
};

type Section = {
  id: string;
  name?: string;
  background?: { mode?: 'color'|'image'; color?: string; image?: string|null };
  height?: number;
  heightMode?: 'auto' | 'fixed' | 'full';
  components?: Array<any>;
  layout: SectionLayout;
  style?: SectionStyle;
};

interface TemplateProps {
  name?: string;
  background?: { mode?: 'color'|'image'; color?: string; image?: string|null };
  height?: number;
  components?: Array<any>;
  layout?: Partial<SectionLayout>;
  defaultProps?: {
    background?: { mode?: 'color'|'image'; color?: string; image?: string|null };
    height?: number;
    components?: Array<any>;
    layout?: Partial<SectionLayout>;
  };
}

const AdminLanding: React.FC = () => {
  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const [allProducts, setAllProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [previewDevice, setPreviewDevice] = useState<'mobile'|'tablet'|'desktop'>('desktop');
  const [previewScope, setPreviewScope] = useState<'single'|'full'>('single');
  
  // Sections state
  const [sections, setSections] = useState<Section[]>([]);
  const [activeSectionId, setActiveSectionId] = useState<string | null>(null);
  const [showTemplates, setShowTemplates] = useState(false);
  
  const activeSection = useMemo(() => sections.find(s => s.id === activeSectionId) || null, [sections, activeSectionId]);

  // Normalize layout coming from backend to editor-friendly values and ensure defaults
  const normalizeLayout = (raw: any): SectionLayout => {
    const merged: SectionLayout = {
      ...DEFAULT_LAYOUT,
      ...(raw || {})
    } as SectionLayout;

    // Map CSS values to editor values
    const jc = (merged.justifyContent || 'start').toString();
    const ai = (merged.alignItems || 'start').toString();

    const mapStartEnd = (v: string) => (
      v === 'flex-start' ? 'start' : v === 'flex-end' ? 'end' : v
    );

    const safePadding = (p: any) => ({
      top: Number(p?.top ?? 0),
      right: Number(p?.right ?? 0),
      bottom: Number(p?.bottom ?? 0),
      left: Number(p?.left ?? 0)
    });

    return {
      ...merged,
      justifyContent: mapStartEnd(jc) as any,
      alignItems: mapStartEnd(ai) as any,
      direction: merged.direction === 'horizontal' ? 'horizontal' : 'vertical',
      type: (merged.type === 'grid' || merged.type === 'absolute') ? merged.type : 'flex',
      gap: Number(merged.gap ?? 16),
      padding: safePadding(merged.padding),
      gridColumns: Number(merged.gridColumns ?? 3),
      gridRows: Number(merged.gridRows ?? 1),
      containerWidth: (['full','contained','narrow'] as const).includes(merged.containerWidth) ? merged.containerWidth : 'contained',
      verticalAlignment: (['top','center','bottom'] as const).includes(merged.verticalAlignment) ? merged.verticalAlignment : 'top',
      horizontalAlignment: (['left','center','right'] as const).includes(merged.horizontalAlignment) ? merged.horizontalAlignment : 'left'
    };
  };

  const normalizeSection = (s: any, idx: number): Section => ({
    id: String(s.id || s.sectionId || `sec_${idx}`),
    name: typeof s.name === 'string' ? s.name : '',
    background: s.background && typeof s.background === 'object' ? s.background : { mode: 'color', color: '#f5f5f5', image: null },
    height: typeof s.height === 'number' ? s.height : 720,
    // carry forward optional heightMode (auto|fixed|full) if present
    ...(typeof s.heightMode === 'string' ? { heightMode: s.heightMode } : {}),
    components: Array.isArray(s.components) ? s.components : [],
    layout: normalizeLayout(s.layout),
    style: {
      ...DEFAULT_STYLE,
      ...(s.style && typeof s.style === 'object' ? s.style : {})
    }
  });

  useEffect(() => {
    let alive = true;
    const load = async () => {
      setLoading(true); setError(null);
      try {
        // Fetch all products from public shop API
        const resAll = await fetch(`${API_BASE_URL}/shop/products`, { method: 'GET', headers: { 'Accept': 'application/json' } });
  const jsonAll = await resAll.json();
  const allRaw = Array.isArray(jsonAll?.data) ? jsonAll.data : [];
  const all = allRaw.map((p:any) => normalizeProduct(p));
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
          meta: p.meta,
          isFeatured: !!p.isFeatured || featuredMap.has(p._id),
          featuredRank: featuredMap.has(p._id) ? (featuredMap.get(p._id) as number | null) : (typeof p.featuredRank === 'number' ? p.featuredRank : null)
        }));
        setAllProducts(merged);
        // Load site config
        try {
          const cfgRes = await fetchWithRefresh(`${API_BASE_URL}/api/admin/site/config`, { method: 'GET' });
          const cfgJson = await cfgRes.json();
          const cfg = cfgJson?.config;
          if (cfg && Array.isArray(cfg.sections)) {
            const list: Section[] = cfg.sections.map((s: any, idx: number) => normalizeSection(s, idx));
            setSections(list);
            setActiveSectionId(list[0]?.id || null);
          }
        } catch {}
      } catch (err) {
        if (!alive) return;
        setError((err as Error)?.message || 'Failed to load data');
      } finally {
        if (alive) setLoading(false);
      }
    };
    load();
    return () => { alive = false; };
  }, []);

  const featured = useMemo(() => allProducts.filter(p => p.isFeatured).sort((a,b) => (a.featuredRank ?? 999) - (b.featuredRank ?? 999)), [allProducts]);
  const nonFeatured = useMemo(() => allProducts.filter(p => !p.isFeatured), [allProducts]);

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
      setError(null);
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
    }
  };

  useEffect(() => {
    try {
      const payload = sections.map((s) => ({
        id: s.id,
        name: s.name || '',
        background: s.background || { mode: 'color', color: '#f5f5f5', image: null },
        height: typeof s.height === 'number' ? s.height : 720,
        ...(s.heightMode ? { heightMode: s.heightMode } : {}),
        components: Array.isArray(s.components) ? s.components : [],
        layout: { ...DEFAULT_LAYOUT, ...(s.layout || {}) },
        style: { ...DEFAULT_STYLE, ...(s.style || {}) }
      }));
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

  if (loading) return <div className="admin-loading">Loading...</div>;
  if (error) return <div className="admin-loading">Error: {error}</div>;
  // Standard viewport widths for accurate previews
  const deviceWidth = previewDevice === 'mobile' ? 428 : previewDevice === 'tablet' ? 1024 : 1440; // iPhone 12 Pro Max, iPad Pro, Desktop

  return (
    <div className="admin-panel">
      {/* Sections Manager */}
      <section className="admin-card" style={{ background: '#fff', padding: 12, borderRadius: 12, boxShadow: '0 8px 24px rgba(2,6,23,0.06)', border: '1px solid #eef2f7', marginBottom: 16 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <div>
            <h3>Landing Page Sections</h3>
            <div className="admin-sub">Build your landing page using pre-made sections.</div>
          </div>
          <button
            className="btn-primary"
            onClick={() => setShowTemplates(prev => !prev)}
          >
            + Add New Section
          </button>
        </div>

        {/* Section List */}
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center', marginBottom: showTemplates ? 16 : 0 }}>
          {sections.map((s, idx) => (
            <div key={s.id} style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
              <button
                className={activeSectionId === s.id ? 'btn-primary' : 'btn-secondary'}
                title={(s.name && s.name.trim()) ? s.name : `Section ${idx + 1}`}
                onClick={() => {
                  setActiveSectionId(s.id);
                  setShowTemplates(false);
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
                <button
                  className="btn-small"
                  title="Rename section"
                  onClick={async () => {
                    const current = (s.name || '').trim();
                    const name = window.prompt('Rename section', current) ?? undefined;
                    if (typeof name === 'undefined') return; // cancelled
                    const safeName = name.trim();
                    setSections(prev => prev.map(x => x.id === s.id ? { ...x, name: safeName } : x));
                    try {
                      const next = sections.map(x => x.id === s.id ? { ...x, name: safeName } : x);
                      const minimal = next.map(sec => ({
                        id: sec.id,
                        name: sec.name || '',
                        background: sec.background,
                        height: sec.height,
                        components: sec.components,
                        layout: { ...DEFAULT_LAYOUT, ...(sec.layout || {}) },
                        style: { ...DEFAULT_STYLE, ...(sec.style || {}) }
                      }));
                      await fetchWithRefresh(`${API_BASE_URL}/api/admin/site/config`, {
                        method: 'PUT',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                          sections: minimal,
                          sectionsOrder: next.map(t => t.id)
                        })
                      });
                    } catch (e) {
                      setError((e as Error)?.message || 'Failed to rename section');
                    }
                  }}
                >✎</button>
              </div>
            </div>
          ))}
        </div>

        {/* Template Chooser */}
        {showTemplates && (
          <>
            <div style={{ borderTop: '1px solid #eef2f7', marginTop: 16, paddingTop: 16 }}>
              <h4 style={{ marginBottom: 12 }}>Choose a Template</h4>
              <TemplateChooser
                onSelect={async (template: TemplateProps) => {
                  const id = `sec_${Date.now()}`;
                  const newSec: Section = {
                    id,
                    name: template.name,
                    background: template.defaultProps?.background || { mode: 'color', color: '#f5f5f5', image: null },
                    height: template.defaultProps?.height || 720,
                    components: template.defaultProps?.components || [],
                    layout: {
                      ...DEFAULT_LAYOUT,
                      ...(template.defaultProps?.layout || {}),
                    }
                  };
                  const next = [...sections, newSec];
                  setSections(next);
                  setActiveSectionId(id);
                  setShowTemplates(false);
                  try {
                    localStorage.setItem('landingPreviewActiveSection', id);
                    if (window) {
                      window.postMessage({ type: 'landingPreview:setActiveSection', id }, '*');
                      const w = iframeRef.current?.contentWindow;
                      if (w) w.postMessage({ type: 'landingPreview:setActiveSection', id }, '*');
                    }
                    // Persist immediately
                    const minimal = next.map(s => ({
                      id: s.id,
                      name: s.name || '',
                      background: s.background,
                      height: s.height,
                      components: s.components,
                      layout: { ...DEFAULT_LAYOUT, ...(s.layout || {}) },
                      style: { ...DEFAULT_STYLE, ...(s.style || {}) }
                    }));
                    const res = await fetchWithRefresh(`${API_BASE_URL}/api/admin/site/config`, {
                      method: 'PUT',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({
                        sections: minimal,
                        sectionsOrder: next.map(s => s.id)
                      })
                    });
                    const saved = await res.json();
                    const cfg = saved?.config;
                    if (cfg && Array.isArray(cfg.sections)) {
                      const norm = cfg.sections.map((s: any, i: number) => normalizeSection(s, i));
                      setSections(norm);
                    }
                  } catch (e) {
                    setError((e as Error)?.message || 'Failed to add section');
                  }
                }}
              />
              <div style={{ marginTop: 12, paddingTop: 12, borderTop: '1px dashed #e5e7eb', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div>
                  <div style={{ fontWeight: 600 }}>Start from scratch</div>
                  <div className="admin-sub">Create an empty section with default layout</div>
                </div>
                <button
                  className="btn-secondary"
                  onClick={async () => {
                    const id = `sec_${Date.now()}`;
                    const newSec: Section = {
                      id,
                      name: '',
                      background: { mode: 'color', color: '#f5f5f5', image: null },
                      height: 720,
                      components: [],
                      layout: { ...DEFAULT_LAYOUT },
                      style: { ...DEFAULT_STYLE }
                    };
                    const next = [...sections, newSec];
                    setSections(next);
                    setActiveSectionId(id);
                    setShowTemplates(false);
                    try {
                      localStorage.setItem('landingPreviewActiveSection', id);
                      if (window) {
                        window.postMessage({ type: 'landingPreview:setActiveSection', id }, '*');
                        const w = iframeRef.current?.contentWindow;
                        if (w) w.postMessage({ type: 'landingPreview:setActiveSection', id }, '*');
                      }
                      const minimal = next.map(s => ({
                        id: s.id,
                        name: s.name || '',
                        background: s.background,
                        height: s.height,
                        components: s.components,
                        layout: { ...DEFAULT_LAYOUT, ...(s.layout || {}) },
                        style: { ...DEFAULT_STYLE, ...(s.style || {}) }
                      }));
                      await fetchWithRefresh(`${API_BASE_URL}/api/admin/site/config`, {
                        method: 'PUT',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                          sections: minimal,
                          sectionsOrder: next.map(s => s.id)
                        })
                      });
                    } catch (e) {
                      setError((e as Error)?.message || 'Failed to add section');
                    }
                  }}
                >
                  + Empty Section
                </button>
              </div>
            </div>
          </>
        )}
      </section>

      {/* Section Editor */}
      {activeSection && (
        <section className="admin-card" style={{ background: '#fff', padding: 12, borderRadius: 12, boxShadow: '0 8px 24px rgba(2,6,23,0.06)', border: '1px solid #eef2f7', marginBottom: 16 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <h3>Edit Section: {activeSection.name || 'Untitled'}</h3>
            <button
              className="btn-danger"
              onClick={async () => {
                const toDelete = activeSectionId!;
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
                  const res = await fetchWithRefresh(`${API_BASE_URL}/api/admin/site/config`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                      deleteSectionIds: [toDelete],
                      sectionsOrder: sections.filter(s => s.id !== toDelete).map(s => s.id)
                    })
                  });
                  const saved = await res.json();
                  const cfg = saved?.config;
                  if (cfg && Array.isArray(cfg.sections)) {
                    const norm = cfg.sections.map((s: any, i: number) => normalizeSection(s, i));
                    setSections(norm);
                    const first = norm[0];
                    setActiveSectionId(first ? String(first.id) : null);
                  }
                } catch {}
              }}
            >
              Delete Section
            </button>
          </div>

          <QuickEditor
            section={activeSection}
            onUpdate={(updates) => {
              setSections(prev => prev.map(s =>
                s.id === activeSection.id ? {
                  ...s,
                  ...updates,
                  layout: updates.layout ? {
                    ...DEFAULT_LAYOUT,
                    ...s.layout,
                    ...updates.layout
                  } : s.layout
                } : s
              ));
            }}
            onSave={async () => {
              setError(null);
              try {
                const payload = [{
                  id: activeSection.id,
                  name: activeSection.name || '',
                  background: activeSection.background || { mode: 'color', color: '#f5f5f5', image: null },
                  height: typeof activeSection.height === 'number' ? activeSection.height : 720,
                  components: Array.isArray(activeSection.components) ? activeSection.components : [],
                  layout: {
                    ...DEFAULT_LAYOUT,
                    ...activeSection.layout
                  },
                  style: { ...DEFAULT_STYLE, ...(activeSection.style || {}) }
                }];
                const res = await fetchWithRefresh(`${API_BASE_URL}/api/admin/site/config`, {
                  method: 'PUT',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({ sections: payload })
                });
                const saved = await res.json();
                const cfg = saved?.config;
                if (cfg && Array.isArray(cfg.sections)) {
                  const norm = cfg.sections.map((s: any, i: number) => normalizeSection(s, i));
                  setSections(norm);
                }
              } catch (err) {
                const msg = (err as Error)?.message || 'Failed to save section';
                setError(msg);
                // Propagate error to the caller so inline indicator can show it
                throw new Error(msg);
              }
            }}
          />
        </section>
      )}

      {/* Live Preview */}
      <div style={{ 
        position: 'relative',
        width: '100vw',
        left: '50%',
        transform: 'translateX(-50%)',
        background: '#fff',
        padding: '24px 0',
        marginBottom: 24,
        borderTop: '1px solid #eef2f7',
        borderBottom: '1px solid #eef2f7'
      }}>
        <div style={{ maxWidth: 1200, margin: '0 auto', marginBottom: 16, padding: '0 24px' }}>
          <h3>Live Preview</h3>
          <div className="admin-sub" style={{ marginBottom: 8 }}>
            This is an embedded preview of your Landing Page. Changes above reflect here instantly.
          </div>
          <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
            <button
              className={previewDevice === 'mobile' ? 'btn-primary' : 'btn-secondary'}
              onClick={() => setPreviewDevice('mobile')}
            >
              Mobile
            </button>
            <button
              className={previewDevice === 'tablet' ? 'btn-primary' : 'btn-secondary'}
              onClick={() => setPreviewDevice('tablet')}
            >
              Tablet
            </button>
            <button
              className={previewDevice === 'desktop' ? 'btn-primary' : 'btn-secondary'}
              onClick={() => setPreviewDevice('desktop')}
            >
              Desktop
            </button>
            <div style={{ width: 1, background: '#eef2f7', margin: '0 6px' }} />
            <button
              className={previewScope === 'single' ? 'btn-primary' : 'btn-secondary'}
              onClick={() => {
                setPreviewScope('single');
                if (activeSectionId) {
                  try {
                    localStorage.setItem('landingPreviewActiveSection', activeSectionId);
                    window.postMessage({ type: 'landingPreview:setActiveSection', id: activeSectionId }, '*');
                    const w = iframeRef.current?.contentWindow;
                    if (w) w.postMessage({ type: 'landingPreview:setActiveSection', id: activeSectionId }, '*');
                  } catch {}
                }
              }}
            >
              Single section
            </button>
            <button
              className={previewScope === 'full' ? 'btn-primary' : 'btn-secondary'}
              onClick={() => {
                setPreviewScope('full');
                try {
                  localStorage.removeItem('landingPreviewActiveSection');
                  window.postMessage({ type: 'landingPreview:setActiveSection', id: '' }, '*');
                  const w = iframeRef.current?.contentWindow;
                  if (w) w.postMessage({ type: 'landingPreview:setActiveSection', id: '' }, '*');
                } catch {}
              }}
            >
              Full page
            </button>
          </div>
        </div>
        
        <div style={{
          width: '100%',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'flex-start',
          overflow: 'auto',
          padding: previewDevice === 'desktop' ? '0' : '0 24px'
        }}>
          <iframe
            title="Landing Preview"
            src="/?preview=1"
            style={{
              width: previewDevice === 'desktop' ? '100%' : `${deviceWidth}px`,
              minHeight: '100vh',
              border: previewDevice === 'desktop' ? 'none' : '1px solid #ddd',
              borderRadius: previewDevice === 'desktop' ? 0 : 8,
              background: '#fff',
              boxShadow: previewDevice === 'desktop' ? 'none' : '0 4px 12px rgba(0,0,0,0.1)'
            }}
            ref={iframeRef}
          />
        </div>
      </div>

      {/* Featured Products */}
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
                    <button className="btn-small" onClick={() => { move(idx, -1); saveOrder(); }} disabled={idx === 0}>↑</button>
                    <button className="btn-small" onClick={() => { move(idx, 1); saveOrder(); }} disabled={idx === featured.length - 1}>↓</button>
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