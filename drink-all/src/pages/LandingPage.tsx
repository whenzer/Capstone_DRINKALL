import React, { useEffect, useMemo, useState } from 'react';
import { LazyLoadImage } from 'react-lazy-load-image-component';
import 'react-lazy-load-image-component/src/effects/blur.css';
// import { useNavigate } from 'react-router-dom';
import '../styles/landingPage.css';
import GlobalHeader from '../components/GlobalHeader';
import GlobalFooter from '../components/GlobalFooter';
import ProductModal from '../components/ProductModal';
import { API_BASE_URL } from '../utils/apiService';
import cocktailImage from '../assets/images/cocktails.jpg';

interface BackendProduct {
  _id: string;
  name: string;
  price: number;
  image?: string;
  description?: string;
  category?: string;
  measurement?: string;
  origin?: string;
  rating?: number;
}

interface LandingResponse {
  topProducts: BackendProduct[];
  categoryProducts: Record<string, BackendProduct[]>;
  sections?: Array<{
    id: string;
    background?: { mode?: 'color'|'image'; color?: string; image?: string|null };
    height?: number;
    components?: Array<any>;
  }>;
}

const LandingPage: React.FC = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [topProducts, setTopProducts] = useState<BackendProduct[]>([]);
  const [sections, setSections] = useState<Array<any>>([]);
  const [activeSectionId, setActiveSectionId] = useState<string | null>(null);
  // const navigate = useNavigate();

  // Preview mode detection
  const isPreview = typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('preview') === '1';

  // In preview mode, read sections and active section from localStorage
  useEffect(() => {
    if (!isPreview) return;
    const readPreview = () => {
      try {
        const secsRaw = localStorage.getItem('landingPreviewSections');
        if (secsRaw) {
          const secs = JSON.parse(secsRaw);
          if (Array.isArray(secs)) setSections(secs);
        }
        const prodsRaw = localStorage.getItem('landingPreviewProducts');
        if (prodsRaw) {
          const prods = JSON.parse(prodsRaw);
          if (Array.isArray(prods)) setTopProducts(prods.slice(0, 5));
        }
        const id = localStorage.getItem('landingPreviewActiveSection');
        if (id) setActiveSectionId(id);
      } catch {}
    };
    setIsLoading(false); setError(null); readPreview();
    const onStorage = (e: StorageEvent) => {
      if (!e.key) return; if (e.key === 'landingPreviewSections' || e.key === 'landingPreviewProducts' || e.key === 'landingPreviewActiveSection') readPreview();
    };
    const onMessage = (e: MessageEvent) => {
      if (e?.data?.type === 'landingPreview:setActiveSection') setActiveSectionId(String(e.data.id || ''));
    };
    window.addEventListener('storage', onStorage);
    window.addEventListener('message', onMessage);
    return () => { window.removeEventListener('storage', onStorage); window.removeEventListener('message', onMessage); };
  }, [isPreview]);

  // Public mode: fetch landing data
  useEffect(() => {
    if (isPreview) return;
    let alive = true;
    const loadLanding = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const response = await fetch(`${API_BASE_URL}/landing`, {
          method: 'GET',
          headers: { 'Accept': 'application/json' }
        });
        if (!response.ok) {
          throw new Error(`Failed to load featured products (${response.status})`);
        }
        const data: LandingResponse = await response.json();
        const products = Array.isArray(data?.topProducts) ? data.topProducts : [];
        if (alive) {
          setTopProducts(products.length > 0 ? products.slice(0, 5) : []);
          if (Array.isArray(data.sections)) setSections(data.sections);
        }
      } catch (err) {
        const message = (err as Error)?.message || 'Failed to load featured products.';
        if (alive) setError(message);
      } finally {
        if (alive) setIsLoading(false);
      }
    };
    loadLanding();
    return () => { alive = false; };
  }, [isPreview]);
  // Track preview height to let Admin iframe adjust footer correctly
  useEffect(() => {
    if (!isPreview) return;
    const postHeight = () => {
      try {
        const height = document.documentElement.scrollHeight;
        if (window.parent && window.parent !== window) window.parent.postMessage({ type: 'landingPreview:height', height }, '*');
      } catch {}
    };
    postHeight();
    const obs = new ResizeObserver(() => postHeight());
    obs.observe(document.documentElement);
    window.addEventListener('load', postHeight);
    window.addEventListener('resize', postHeight);
    return () => {
      try { obs.disconnect(); } catch {}
      window.removeEventListener('load', postHeight);
      window.removeEventListener('resize', postHeight);
    };
  }, [isPreview]);

  const [activeProduct, setActiveProduct] = useState<BackendProduct | null>(null);

  const getRating = (product: any) => {
    // prefer product.rating numeric if available, else compute from ratings array
    if (typeof product?.rating === 'number' && product.rating >= 0) {
      const count = Array.isArray(product?.ratings) ? product.ratings.length : 0;
      return { avg: Number((product.rating).toFixed(1)), count };
    }
    const arr = Array.isArray(product?.ratings) ? product.ratings : [];
    if (arr.length === 0) return { avg: 0, count: 0 };
    const sum = arr.reduce((s: number, r: any) => s + ((r?.rating?.star) || 0), 0);
    return { avg: Number((sum / arr.length).toFixed(1)), count: arr.length };
  };

  const onQuickView = (product: BackendProduct) => setActiveProduct(product);
  const closeModal = () => setActiveProduct(null);

  const formatPrice = (value?: number) => {
    if (typeof value !== 'number' || Number.isNaN(value)) return '₱0.00';
    try {
      return value.toLocaleString('en-PH', { style: 'currency', currency: 'PHP', minimumFractionDigits: 2 });
    } catch {
      return `₱${value.toFixed(2)}`;
    }
  };
  // Simple products carousel component (used when a section has a products component)
  const ProductsRow: React.FC = () => {
    const items = useMemo(() => (topProducts || []).slice(0, 5), [topProducts]);
    if (isLoading) {
      return (
        <div style={{ display: 'flex', gap: 16, overflowX: 'auto' }}>
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={`sk-${i}`} className="lp-card skeleton-card" style={{ minWidth: 280 }} aria-hidden>
              <div className="skeleton-image shimmer" />
              <div className="lp-info">
                <div className="skeleton-line shimmer" style={{ width: '70%' }} />
                <div className="skeleton-line shimmer" style={{ width: '90%' }} />
                <div className="skeleton-button shimmer" />
              </div>
            </div>
          ))}
        </div>
      );
    }
    if (!items.length) return <p style={{ color: '#666' }}>No featured products yet.</p>;
    return (
      <div style={{ display: 'flex', gap: 16, overflowX: 'auto', padding: '8px 0' }}>
        {items.map((product, idx) => (
          <div key={`${product._id}-${idx}`} className="lp-card hover-lift" style={{ minWidth: 280, cursor: 'pointer' }} onClick={() => onQuickView(product)}>
            <div className="lp-image-container">
              <LazyLoadImage src={(product.image || '').replace(/[`]/g, '').trim() || cocktailImage} alt={product.name} className="lp-image" effect="blur" />
              <div className="lp-overlay" />
            </div>
            <div className="lp-info">
              <h3 className="lp-name">{product.name}</h3>
              <p className="lp-desc">{product.description || 'Premium selection curated for you'}</p>
              <div className="lp-meta">
                <div className="lp-price">{formatPrice(product.price)}</div>
                {(() => {
                  const r = getRating(product as any);
                  return (
                    <div className="lp-rating" aria-label={`Rating ${r.avg} out of 5`}>
                      <div className="stars" aria-hidden>
                        {Array.from({ length: 5 }).map((_, i) => (
                          <span key={i} style={{ fontSize: 13 }}>{i < Math.round(r.avg) ? '★' : '☆'}</span>
                        ))}
                      </div>
                      <div style={{ fontSize: 12, color: '#666' }}>{r.avg} <span style={{ color: '#999', marginLeft: 6 }}>({r.count})</span></div>
                    </div>
                  );
                })()}
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  };

  // Component renderer stub for upcoming dynamic components
  const ComponentRenderer: React.FC<{ c: any }> = ({ c }) => {
    const layout = c?.layout || {};
    const base: React.CSSProperties = layout?.posMode === 'absolute' ? {
      position: 'absolute', left: `${layout.x ?? 0}%`, top: `${layout.y ?? 0}%`,
      transform: layout?.align === 'center' ? 'translate(-50%, 0)' : (layout?.align === 'right' ? 'translate(-100%, 0)' : 'none'),
      zIndex: layout?.zIndex ?? 1
    } : {};
    switch (c?.type) {
      case 'text': {
        const v = c.props?.variant || 'p';
        const style: React.CSSProperties = { color: c.props?.color || '#111', fontSize: c.props?.size || 16, textAlign: c.props?.align || 'left', maxWidth: 960, margin: '8px auto' };
        if (layout?.posMode === 'absolute') Object.assign(style, base, { maxWidth: undefined, margin: 0 });
        const text = String(c.props?.text || '').trim() || 'Text';
        if (v === 'h1') return <h1 style={style}>{text}</h1>;
        if (v === 'h2') return <h2 style={style}>{text}</h2>;
        if (v === 'h3') return <h3 style={style}>{text}</h3>;
        return <p style={style}>{text}</p>;
      }
      case 'divider': {
        const style: React.CSSProperties = { width: c.props?.width || 140, height: c.props?.height || 4, background: c.props?.color || '#111', borderRadius: 2, margin: '12px auto' };
        if (layout?.posMode === 'absolute') Object.assign(style, base, { margin: 0 });
        return <div style={style} aria-hidden />;
      }
      case 'products':
      case 'productCarousel': {
        const style: React.CSSProperties = { maxWidth: 1200, margin: '0 auto' };
        if (layout?.posMode === 'absolute') Object.assign(style, base, { maxWidth: undefined, width: layout?.width ? `${layout.width}%` : undefined });
        return <div style={style}><ProductsRow /></div>;
      }
      default:
        return <div style={{ color: '#999', fontSize: 14 }}>Unsupported component: {String(c?.type || 'unknown')}</div>;
    }
  };

  return (
    <div className="landing-page">
      <GlobalHeader />

      {error && (
        <div className="container" role="alert" style={{ color: '#b00020', marginTop: 16 }}>
          {error}
        </div>
      )}

      {/* Sections (dynamic) */}
      {(isPreview && activeSectionId ? sections.filter((s: any) => String(s.id || s.sectionId) === String(activeSectionId)) : sections).map((s: any, idx: number) => {
        const id = String(s.id || s.sectionId || idx);
        const bg = s?.background || {};
        const style: React.CSSProperties = (bg.mode === 'image' && bg.image) ? {
          backgroundImage: `url(${bg.image})`, backgroundSize: 'cover', backgroundPosition: 'center', backgroundRepeat: 'no-repeat',
          position: 'relative', minHeight: typeof s.height === 'number' ? s.height : 720, height: isPreview ? (s.height || 720) : undefined
        } : {
          background: bg.color || '#f5f5f5', position: 'relative', minHeight: typeof s.height === 'number' ? s.height : 720, height: isPreview ? (s.height || 720) : undefined
        };
        const comps = Array.isArray(s?.components) ? s.components : [];
        return (
          <section key={id} id={`section-${id}`} className="products-section" style={style}>
            <div className="container" style={{ position: 'relative', height: '100%' }}>
              {comps.length === 0 ? (
                <div style={{ color: '#888', textAlign: 'center', padding: '48px 0' }}>Empty section — no components yet.</div>
              ) : (
                comps.map((c: any) => <ComponentRenderer key={String(c.id || c.componentId || Math.random())} c={c} />)
              )}
            </div>
          </section>
        );
      })}

      {/* Fallback: if no sections created yet */}
      {(!sections || sections.length === 0) && (
        <section className="products-section" style={{ background: '#fafafa', minHeight: 480 }}>
          <div className="container" style={{ textAlign: 'center', padding: '48px 0' }}>
            <h2 style={{ marginBottom: 8 }}>Welcome to Drink-All</h2>
            <p style={{ color: '#666' }}>Create your first section in the Admin to start building the landing page.</p>
          </div>
        </section>
      )}

      {/* Quick view modal */}
      {activeProduct && <ProductModal product={activeProduct} onClose={closeModal} initialShowReviews={false} />}

      <GlobalFooter />
    </div>
  );
};

export default LandingPage;