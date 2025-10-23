import React, { useEffect, useRef, useState } from 'react';
import 'react-lazy-load-image-component/src/effects/blur.css';
// import { useNavigate } from 'react-router-dom';
import '../styles/landingPage.css';
import '../styles/dynamic-section.css';
import '../styles/animations.css';
import GlobalHeader from '../components/GlobalHeader';
import GlobalFooter from '../components/GlobalFooter';
import ProductModal from '../components/ProductModal';
import { API_BASE_URL } from '../utils/apiService';
import loadGoogleFonts from '../utils/loadGoogleFonts';
import DynamicComponent from '../admin/components/DynamicComponent';
import { getAnimationProps, useAnimationTrigger } from '../utils/animationAdapters';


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
    style?: {
      borderRadius?: { topLeft?: number; topRight?: number; bottomRight?: number; bottomLeft?: number };
      border?: { width?: number; style?: string; color?: string };
    };
    margin?: { top?: number; right?: number; bottom?: number; left?: number };
    boxShadow?: { x?: number; y?: number; blur?: number; spread?: number; color?: string };
    backdrop?: { enabled?: boolean; blur?: number; brightness?: number; contrast?: number; saturate?: number };
    layout?: {
      type?: 'flex' | 'grid' | 'absolute';
      direction?: 'vertical' | 'horizontal';
      justifyContent?: string;
      alignItems?: string;
      gap?: number;
      padding?: { top: number; right: number; bottom: number; left: number };
      gridColumns?: number;
      gridRows?: number;
      containerWidth?: 'full' | 'contained' | 'narrow';
      verticalAlignment?: 'top' | 'center' | 'bottom';
      horizontalAlignment?: 'left' | 'center' | 'right';
    };
  }>;
}

// Ensure layout settings always have consistent defaults
const DEFAULT_LAYOUT = {
  type: 'flex' as const,
  direction: 'vertical' as const,
  justifyContent: 'start',
  alignItems: 'start',
  gap: 16,
  padding: { top: 0, right: 0, bottom: 0, left: 0 },
  gridColumns: 3,
  gridRows: 1,
  containerWidth: 'contained' as const,
  verticalAlignment: 'top' as const,
  horizontalAlignment: 'left' as const
};

const LandingPage: React.FC = () => {
  const [, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [, setTopProducts] = useState<BackendProduct[]>([]);
  const [categoryProducts, setCategoryProducts] = useState<Record<string, BackendProduct[]>>({});
  const [categoryLoading, setCategoryLoading] = useState<Record<string, boolean>>({});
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
          try { (window as any).__landingTopProducts = Array.isArray(prods) ? prods : []; } catch {}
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
          try { (window as any).__landingTopProducts = products; } catch {}
          if (Array.isArray(data.sections)) {
            // Merge layout defaults so frontend reflects saved controls
            const mergedSections = data.sections.map((s: any, idx: number) => ({
              id: String(s.id || s.sectionId || idx),
              background: s.background && typeof s.background === 'object' ? s.background : { mode: 'color', color: '#f5f5f5', image: null },
              height: typeof s.height === 'number' ? s.height : 720,
              components: Array.isArray(s.components) ? s.components : [],
              style: s.style && typeof s.style === 'object' ? s.style : {},
              margin: s.margin && typeof s.margin === 'object' ? s.margin : undefined,
              boxShadow: s.boxShadow && typeof s.boxShadow === 'object' ? s.boxShadow : undefined,
              backdrop: s.backdrop && typeof s.backdrop === 'object' ? s.backdrop : undefined,
              layout: { ...DEFAULT_LAYOUT, ...(s.layout || {}) },
              animation: s.animation && typeof s.animation === 'object' ? s.animation : undefined
            }));
            setSections(mergedSections);
          }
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

  // Ensure dynamic fonts used by sections are actually loaded so preview matches exactly
  useEffect(() => {
    try {
      const families = new Set<string>();
      families.add('Inter');
      const walk = (list: any[]) => {
        (list || []).forEach((c: any) => {
          if (c?.type === 'text') {
            const ffRaw = String(c?.props?.fontFamily || '').trim();
            if (ffRaw) {
              const first = ffRaw.split(',')[0]?.trim();
              if (first) families.add(first);
            }
          }
          if (Array.isArray(c?.children) && c.children.length) walk(c.children);
        });
      };
      (sections || []).forEach((s: any) => walk(Array.isArray(s?.components) ? s.components : []));
      loadGoogleFonts(Array.from(families));
    } catch {}
  }, [sections]);

  const [activeProduct, setActiveProduct] = useState<BackendProduct | null>(null);

  const closeModal = () => setActiveProduct(null);

  // Listen for product modal open events from dynamic components
  useEffect(() => {
    const handler = (e: Event) => {
      const ce = e as CustomEvent<{ productId?: string; product?: BackendProduct }>;
      const id = String(ce?.detail?.productId || '')
      if (!id) return;
      // Prefer product snapshot from the event if provided
      if (ce?.detail?.product) {
        setActiveProduct(ce.detail.product);
        return;
      }
      // Try to find in featured or preview caches
      let found: BackendProduct | undefined;
      // @ts-ignore - we keep it internally even if not used later
      const topLocal = (window as any).__landingTopProducts as BackendProduct[] | undefined;
      if (Array.isArray(topLocal)) {
        found = topLocal.find(p => String(p._id) === id);
      }
      if (!found) {
        try {
          const raw = localStorage.getItem('landingPreviewProducts');
          const list = raw ? JSON.parse(raw) : [];
          if (Array.isArray(list)) found = list.find((p: any) => String(p._id) === id);
        } catch {}
      }
      if (found) setActiveProduct(found);
    };
    window.addEventListener('openProductModalById', handler as EventListener);
    return () => window.removeEventListener('openProductModalById', handler as EventListener);
  }, []);
  // Helpers for animation and component rendering (kept minimal; DynamicComponent can handle specifics)


  
  // Component renderer for dynamic components
  const ComponentRenderer: React.FC<{ c: any }> = ({ c }) => {
    return <DynamicComponent
      type={c.type}
      props={c.props}
      layout={c.layout}
      animation={c.animation}
      children={c.children}
    />;
  };

  // Section view with animation handling (separate component to respect hooks rules)
  const SectionView: React.FC<{ s: any; idx: number }> = ({ s, idx }) => {
    const id = String(s.id || s.sectionId || idx);
    const bg = s?.background || {};
    // Height handling: support new heightMode if present, otherwise fall back to legacy numeric height
    const inferredMode = s?.heightMode || (typeof s.height === 'number' ? (s.height === 0 ? 'auto' : (s.height === -1 ? 'full' : 'fixed')) : 'fixed');
    const fixedHeight = typeof s.height === 'number' ? s.height : 720;
    let heightStyle: string | number | undefined;
    if (inferredMode === 'auto') heightStyle = undefined;
    else if (inferredMode === 'full') heightStyle = '100vh';
    else heightStyle = fixedHeight;

    const style: React.CSSProperties = (bg.mode === 'image' && bg.image) ? {
      backgroundImage: `url(${bg.image})`, backgroundSize: 'cover', backgroundPosition: 'center', backgroundRepeat: 'no-repeat',
      position: 'relative', ...(heightStyle !== undefined ? { height: heightStyle } : {})
    } : {
      background: bg.color || '#f5f5f5', position: 'relative', ...(heightStyle !== undefined ? { height: heightStyle } : {})
    };
    // Section-level common styling: border radius, border, margin, box shadow, backdrop filter
    if (s?.style?.borderRadius) {
      const br = s.style.borderRadius;
      (style as any).borderTopLeftRadius = (typeof br.topLeft === 'number' ? `${br.topLeft}px` : undefined);
      (style as any).borderTopRightRadius = (typeof br.topRight === 'number' ? `${br.topRight}px` : undefined);
      (style as any).borderBottomRightRadius = (typeof br.bottomRight === 'number' ? `${br.bottomRight}px` : undefined);
      (style as any).borderBottomLeftRadius = (typeof br.bottomLeft === 'number' ? `${br.bottomLeft}px` : undefined);
    }
    if (s?.style?.border && (typeof s.style.border.width === 'number' || s.style.border.color || s.style.border.style)) {
      const bw = typeof s.style.border.width === 'number' ? `${s.style.border.width}px` : '0px';
      const bs = s.style.border.style || 'solid';
      const bc = s.style.border.color || 'rgba(0,0,0,0.2)';
      (style as any).border = `${bw} ${bs} ${bc}`;
    }
    if (s?.margin) {
      const m = s.margin;
      (style as any).marginTop = typeof m.top === 'number' ? `${m.top}px` : undefined;
      (style as any).marginRight = typeof m.right === 'number' ? `${m.right}px` : undefined;
      (style as any).marginBottom = typeof m.bottom === 'number' ? `${m.bottom}px` : undefined;
      (style as any).marginLeft = typeof m.left === 'number' ? `${m.left}px` : undefined;
    }
    if (s?.boxShadow) {
      const sh = s.boxShadow;
      const sx = typeof sh.x === 'number' ? `${sh.x}px` : '0px';
      const sy = typeof sh.y === 'number' ? `${sh.y}px` : '0px';
      const sb = typeof sh.blur === 'number' ? `${sh.blur}px` : '0px';
      const ss = typeof sh.spread === 'number' ? `${sh.spread}px` : '0px';
      const sc = sh.color || 'rgba(0,0,0,0.2)';
      (style as any).boxShadow = `${sx} ${sy} ${sb} ${ss} ${sc}`;
    }
    // Prepare backdrop overlay (inside section) to blur the section background reliably
    let overlayFilterStr: string | null = null;
    if (s?.backdrop?.enabled) {
      const bd = s.backdrop;
      const filters: string[] = [];
      if (typeof bd.blur === 'number' && bd.blur > 0) filters.push(`blur(${bd.blur}px)`);
      if (typeof bd.brightness === 'number' && bd.brightness > 0) filters.push(`brightness(${bd.brightness})`);
      if (typeof bd.contrast === 'number' && bd.contrast > 0) filters.push(`contrast(${bd.contrast})`);
      if (typeof bd.saturate === 'number' && bd.saturate > 0) filters.push(`saturate(${bd.saturate})`);
      overlayFilterStr = filters.length ? filters.join(' ') : null;
    }
    const comps = Array.isArray(s?.components) ? s.components : [];
    const layout = { ...DEFAULT_LAYOUT, ...(s?.layout || {}) };

    const mapAlign = (val?: string): React.CSSProperties['justifyContent'] => {
      if (!val) return 'flex-start';
      if (val === 'start') return 'flex-start';
      if (val === 'end') return 'flex-end';
      return val as any;
    };

    const containerStyle: React.CSSProperties = {
      position: 'relative',
      height: '100%',
      maxWidth: layout.containerWidth === 'narrow' ? '800px' : 
                layout.containerWidth === 'contained' ? '1200px' : '100%',
      margin: '0 auto',
      padding: `${layout.padding.top}px ${layout.padding.right}px ${layout.padding.bottom}px ${layout.padding.left}px`,
      display: layout.type === 'grid' ? 'grid' : 'flex',
      flexDirection: layout.direction === 'vertical' ? 'column' : 'row',
      justifyContent: mapAlign(layout.justifyContent),
      alignItems: mapAlign(layout.alignItems) as any,
      gap: layout.gap,
      gridTemplateColumns: layout.type === 'grid' ? `repeat(${layout.gridColumns}, 1fr)` : undefined,
      gridTemplateRows: layout.type === 'grid' ? `repeat(${layout.gridRows}, auto)` : undefined
    };
    if (layout.verticalAlignment === 'center') containerStyle.alignItems = 'center';
    else if (layout.verticalAlignment === 'bottom') containerStyle.alignItems = 'flex-end';
    else if (layout.verticalAlignment === 'top') containerStyle.alignItems = 'flex-start';
    if (layout.horizontalAlignment === 'center') containerStyle.justifyContent = 'center';
    else if (layout.horizontalAlignment === 'right') containerStyle.justifyContent = 'flex-end';
    else if (layout.horizontalAlignment === 'left') containerStyle.justifyContent = 'flex-start';

    // Animation handling
    const secAnim = s?.animation || {};
    const classNames = ['dynamic-section', 'products-section'];
    const inlineAnimStyle: React.CSSProperties = {};
    const animName = String(secAnim.name || '');
    const hasAnim = !!animName;
    const animDuration = typeof secAnim.duration === 'number' ? secAnim.duration : 0.6;
    const animDelay = typeof secAnim.delay === 'number' ? secAnim.delay : 0;
    const animIteration = (typeof secAnim.iteration === 'number' || String(secAnim.iteration).toLowerCase() === 'infinite')
      ? String(secAnim.iteration) : '1';
    const trigger = secAnim.trigger || 'immediate';
    const sectionRef = useRef<HTMLElement | null>(null);

    // Get animation props for the specified engine
    const animationProps = getAnimationProps(secAnim);

    // Use animation trigger hook for intersection-based animations
    useAnimationTrigger(secAnim, sectionRef);

    let animatedSection: React.ReactElement;

    if (animationProps && secAnim?.engine === 'framer-motion') {
      // Dynamically import framer-motion
      const MotionSection = React.lazy(() => import('framer-motion').then(mod => ({ default: mod.motion.section })));
      animatedSection = (
        <React.Suspense fallback={
          <section
            id={`section-${id}`}
            data-section-id={id}
            className={classNames.join(' ')}
            style={style}>
            {/* Backdrop overlay */}
            {overlayFilterStr && (
              <div
                className="dynamic-section-backdrop"
                aria-hidden="true"
                style={{
                  position: 'absolute',
                  inset: 0,
                  zIndex: 1,
                  backgroundColor: 'rgba(255,255,255,0.06)',
                  backdropFilter: overlayFilterStr,
                  WebkitBackdropFilter: overlayFilterStr as any,
                  pointerEvents: 'none',
                  borderTopLeftRadius: (s?.style?.borderRadius?.topLeft ?? undefined) !== undefined ? `${s.style.borderRadius.topLeft}px` : undefined,
                  borderTopRightRadius: (s?.style?.borderRadius?.topRight ?? undefined) !== undefined ? `${s.style.borderRadius.topRight}px` : undefined,
                  borderBottomRightRadius: (s?.style?.borderRadius?.bottomRight ?? undefined) !== undefined ? `${s.style.borderRadius.bottomRight}px` : undefined,
                  borderBottomLeftRadius: (s?.style?.borderRadius?.bottomLeft ?? undefined) !== undefined ? `${s.style.borderRadius.bottomLeft}px` : undefined,
                }}
              />
            )}
            <div
              className="dynamic-section-container"
              data-section-id={id}
              data-width={layout.containerWidth || 'contained'}
              data-type={layout.type}
              data-direction={layout.direction}
              data-align={layout.verticalAlignment || 'start'}
              data-justify={layout.horizontalAlignment || 'start'}
              style={{ ...containerStyle, position: 'relative', zIndex: 2 }}>
              {comps.length === 0 ? (
                <div style={{ color: '#888', textAlign: 'center', padding: '48px 0' }}>Empty section — no components yet.</div>
              ) : (
                comps.map((c: any) => <ComponentRenderer key={String(c.id || c.componentId || Math.random())} c={c} />)
              )}
            </div>
          </section>
        }>
          <MotionSection {...animationProps} id={`section-${id}`} data-section-id={id} className={classNames.join(' ')} style={style}>
            {/* Backdrop overlay */}
            {overlayFilterStr && (
              <div
                className="dynamic-section-backdrop"
                aria-hidden="true"
                style={{
                  position: 'absolute',
                  inset: 0,
                  zIndex: 1,
                  backgroundColor: 'rgba(255,255,255,0.06)',
                  backdropFilter: overlayFilterStr,
                  WebkitBackdropFilter: overlayFilterStr as any,
                  pointerEvents: 'none',
                  borderTopLeftRadius: (s?.style?.borderRadius?.topLeft ?? undefined) !== undefined ? `${s.style.borderRadius.topLeft}px` : undefined,
                  borderTopRightRadius: (s?.style?.borderRadius?.topRight ?? undefined) !== undefined ? `${s.style.borderRadius.topRight}px` : undefined,
                  borderBottomRightRadius: (s?.style?.borderRadius?.bottomRight ?? undefined) !== undefined ? `${s.style.borderRadius.bottomRight}px` : undefined,
                  borderBottomLeftRadius: (s?.style?.borderRadius?.bottomLeft ?? undefined) !== undefined ? `${s.style.borderRadius.bottomLeft}px` : undefined,
                }}
              />
            )}
            <div
              className="dynamic-section-container"
              data-section-id={id}
              data-width={layout.containerWidth || 'contained'}
              data-type={layout.type}
              data-direction={layout.direction}
              data-align={layout.verticalAlignment || 'start'}
              data-justify={layout.horizontalAlignment || 'start'}
              style={{ ...containerStyle, position: 'relative', zIndex: 2 }}>
              {comps.length === 0 ? (
                <div style={{ color: '#888', textAlign: 'center', padding: '48px 0' }}>Empty section — no components yet.</div>
              ) : (
                comps.map((c: any) => <ComponentRenderer key={String(c.id || c.componentId || Math.random())} c={c} />)
              )}
            </div>
          </MotionSection>
        </React.Suspense>
      );
    } else if (animationProps && secAnim?.engine === 'react-spring') {
      // Dynamically import react-spring
      const SpringSection = React.lazy(() => import('@react-spring/web').then(mod => ({ default: mod.animated.section })));
      animatedSection = (
        <React.Suspense fallback={
          <section
            id={`section-${id}`}
            data-section-id={id}
            className={classNames.join(' ')}
            style={style}>
            {/* Backdrop overlay */}
            {overlayFilterStr && (
              <div
                className="dynamic-section-backdrop"
                aria-hidden="true"
                style={{
                  position: 'absolute',
                  inset: 0,
                  zIndex: 1,
                  backgroundColor: 'rgba(255,255,255,0.06)',
                  backdropFilter: overlayFilterStr,
                  WebkitBackdropFilter: overlayFilterStr as any,
                  pointerEvents: 'none',
                  borderTopLeftRadius: (s?.style?.borderRadius?.topLeft ?? undefined) !== undefined ? `${s.style.borderRadius.topLeft}px` : undefined,
                  borderTopRightRadius: (s?.style?.borderRadius?.topRight ?? undefined) !== undefined ? `${s.style.borderRadius.topRight}px` : undefined,
                  borderBottomRightRadius: (s?.style?.borderRadius?.bottomRight ?? undefined) !== undefined ? `${s.style.borderRadius.bottomRight}px` : undefined,
                  borderBottomLeftRadius: (s?.style?.borderRadius?.bottomLeft ?? undefined) !== undefined ? `${s.style.borderRadius.bottomLeft}px` : undefined,
                }}
              />
            )}
            <div
              className="dynamic-section-container"
              data-section-id={id}
              data-width={layout.containerWidth || 'contained'}
              data-type={layout.type}
              data-direction={layout.direction}
              data-align={layout.verticalAlignment || 'start'}
              data-justify={layout.horizontalAlignment || 'start'}
              style={{ ...containerStyle, position: 'relative', zIndex: 2 }}>
              {comps.length === 0 ? (
                <div style={{ color: '#888', textAlign: 'center', padding: '48px 0' }}>Empty section — no components yet.</div>
              ) : (
                comps.map((c: any) => <ComponentRenderer key={String(c.id || c.componentId || Math.random())} c={c} />)
              )}
            </div>
          </section>
        }>
          <SpringSection {...animationProps} id={`section-${id}`} data-section-id={id} className={classNames.join(' ')} style={style}>
            {/* Backdrop overlay */}
            {overlayFilterStr && (
              <div
                className="dynamic-section-backdrop"
                aria-hidden="true"
                style={{
                  position: 'absolute',
                  inset: 0,
                  zIndex: 1,
                  backgroundColor: 'rgba(255,255,255,0.06)',
                  backdropFilter: overlayFilterStr,
                  WebkitBackdropFilter: overlayFilterStr as any,
                  pointerEvents: 'none',
                  borderTopLeftRadius: (s?.style?.borderRadius?.topLeft ?? undefined) !== undefined ? `${s.style.borderRadius.topLeft}px` : undefined,
                  borderTopRightRadius: (s?.style?.borderRadius?.topRight ?? undefined) !== undefined ? `${s.style.borderRadius.topRight}px` : undefined,
                  borderBottomRightRadius: (s?.style?.borderRadius?.bottomRight ?? undefined) !== undefined ? `${s.style.borderRadius.bottomRight}px` : undefined,
                  borderBottomLeftRadius: (s?.style?.borderRadius?.bottomLeft ?? undefined) !== undefined ? `${s.style.borderRadius.bottomLeft}px` : undefined,
                }}
              />
            )}
            <div
              className="dynamic-section-container"
              data-section-id={id}
              data-width={layout.containerWidth || 'contained'}
              data-type={layout.type}
              data-direction={layout.direction}
              data-align={layout.verticalAlignment || 'start'}
              data-justify={layout.horizontalAlignment || 'start'}
              style={{ ...containerStyle, position: 'relative', zIndex: 2 }}>
              {comps.length === 0 ? (
                <div style={{ color: '#888', textAlign: 'center', padding: '48px 0' }}>Empty section — no components yet.</div>
              ) : (
                comps.map((c: any) => <ComponentRenderer key={String(c.id || c.componentId || Math.random())} c={c} />)
              )}
            </div>
          </SpringSection>
        </React.Suspense>
      );
    } else if (animationProps && secAnim?.engine === 'gsap') {
      // GSAP animation using ref-based approach
      const gsapRef = React.useRef<HTMLElement>(null);
      React.useEffect(() => {
        if (gsapRef.current && animationProps) {
          import('gsap').then(gsap => {
            gsap.default.to(gsapRef.current, animationProps);
          });
        }
      }, [animationProps]);
      animatedSection = (
        <section
          ref={gsapRef}
          id={`section-${id}`}
          data-section-id={id}
          className={classNames.join(' ')}
          style={style}>
          {/* Backdrop overlay */}
          {overlayFilterStr && (
            <div
              className="dynamic-section-backdrop"
              aria-hidden="true"
              style={{
                position: 'absolute',
                inset: 0,
                zIndex: 1,
                backgroundColor: 'rgba(255,255,255,0.06)',
                backdropFilter: overlayFilterStr,
                WebkitBackdropFilter: overlayFilterStr as any,
                pointerEvents: 'none',
                borderTopLeftRadius: (s?.style?.borderRadius?.topLeft ?? undefined) !== undefined ? `${s.style.borderRadius.topLeft}px` : undefined,
                borderTopRightRadius: (s?.style?.borderRadius?.topRight ?? undefined) !== undefined ? `${s.style.borderRadius.topRight}px` : undefined,
                borderBottomRightRadius: (s?.style?.borderRadius?.bottomRight ?? undefined) !== undefined ? `${s.style.borderRadius.bottomRight}px` : undefined,
                borderBottomLeftRadius: (s?.style?.borderRadius?.bottomLeft ?? undefined) !== undefined ? `${s.style.borderRadius.bottomLeft}px` : undefined,
              }}
            />
          )}
          <div
            className="dynamic-section-container"
            data-section-id={id}
            data-width={layout.containerWidth || 'contained'}
            data-type={layout.type}
            data-direction={layout.direction}
            data-align={layout.verticalAlignment || 'start'}
            data-justify={layout.horizontalAlignment || 'start'}
            style={{ ...containerStyle, position: 'relative', zIndex: 2 }}>
            {comps.length === 0 ? (
              <div style={{ color: '#888', textAlign: 'center', padding: '48px 0' }}>Empty section — no components yet.</div>
            ) : (
              comps.map((c: any) => <ComponentRenderer key={String(c.id || c.componentId || Math.random())} c={c} />)
            )}
          </div>
        </section>
      );
    } else {
      // Default CSS animation or no animation
      if (hasAnim) {
        classNames.push(`anim-${animName}`);
        Object.assign(inlineAnimStyle, {
          animationDuration: `${animDuration}s`,
          animationDelay: `${animDelay}s`,
          animationIterationCount: animIteration,
          animationFillMode: 'both',
          animationTimingFunction: 'ease-out',
        } as React.CSSProperties);
      }

      useEffect(() => {
        const el = sectionRef.current;
        if (!el || !hasAnim) return;

        const threshold = (typeof secAnim.threshold === 'number' && secAnim.threshold >= 0 && secAnim.threshold <= 1) ? secAnim.threshold : 0.2;
        const once = typeof secAnim.once === 'boolean' ? secAnim.once : true;
        const hoverReset = !!secAnim.hoverReset;
        let played = false;

        const play = () => {
          el.style.animationName = '';
          void el.offsetWidth;
          el.style.animationName = animName;
        };

        if (trigger === 'hover') {
          const onEnter = () => {
            if (once && played) return;
            play();
            played = true;
          };
          el.addEventListener('mouseenter', onEnter);
          return () => el.removeEventListener('mouseenter', onEnter);
        }

        if (trigger === 'on-scroll-into-view' || trigger === 'once-on-visible') {
          const io = new IntersectionObserver((entries) => {
            entries.forEach((en) => {
              if (en.isIntersecting && en.intersectionRatio >= threshold) {
                if (once && played) return;
                play();
                played = true;
              } else if (!once && trigger === 'on-scroll-into-view') {
                el.style.animationName = '';
              }
            });
          }, { threshold: [threshold] });
          io.observe(el);
          // Optional: allow restart on hover
          let hoverAdded = false;
          const onEnter = () => play();
          if (hoverReset) {
            hoverAdded = true;
            el.addEventListener('mouseenter', onEnter);
          }
          return () => {
            io.disconnect();
            if (hoverAdded) el.removeEventListener('mouseenter', onEnter);
          };
        }

        if (trigger === 'immediate') {
          play();
          // Optional: allow restart on hover
          if (hoverReset) {
            const onEnter = () => play();
            el.addEventListener('mouseenter', onEnter);
            return () => el.removeEventListener('mouseenter', onEnter);
          }
        }
      }, [hasAnim, animName, animDelay, animDuration, animIteration, trigger, s?.id, secAnim?.threshold, secAnim?.once, secAnim?.hoverReset]);

      animatedSection = (
        <section
          id={`section-${id}`}
          data-section-id={id}
          ref={sectionRef as any}
          className={classNames.join(' ')}
          style={{ ...style, ...inlineAnimStyle }}>
          {/* Backdrop overlay */}
          {overlayFilterStr && (
            <div
              className="dynamic-section-backdrop"
              aria-hidden="true"
              style={{
                position: 'absolute',
                inset: 0,
                zIndex: 1,
                backgroundColor: 'rgba(255,255,255,0.06)',
                backdropFilter: overlayFilterStr,
                WebkitBackdropFilter: overlayFilterStr as any,
                pointerEvents: 'none',
                borderTopLeftRadius: (s?.style?.borderRadius?.topLeft ?? undefined) !== undefined ? `${s.style.borderRadius.topLeft}px` : undefined,
                borderTopRightRadius: (s?.style?.borderRadius?.topRight ?? undefined) !== undefined ? `${s.style.borderRadius.topRight}px` : undefined,
                borderBottomRightRadius: (s?.style?.borderRadius?.bottomRight ?? undefined) !== undefined ? `${s.style.borderRadius.bottomRight}px` : undefined,
                borderBottomLeftRadius: (s?.style?.borderRadius?.bottomLeft ?? undefined) !== undefined ? `${s.style.borderRadius.bottomLeft}px` : undefined,
              }}
            />
          )}
          <div
            className="dynamic-section-container"
            data-section-id={id}
            data-width={layout.containerWidth || 'contained'}
            data-type={layout.type}
            data-direction={layout.direction}
            data-align={layout.verticalAlignment || 'start'}
            data-justify={layout.horizontalAlignment || 'start'}
            style={{ ...containerStyle, position: 'relative', zIndex: 2 }}>
            {comps.length === 0 ? (
              <div style={{ color: '#888', textAlign: 'center', padding: '48px 0' }}>Empty section — no components yet.</div>
            ) : (
              comps.map((c: any) => <ComponentRenderer key={String(c.id || c.componentId || Math.random())} c={c} />)
            )}
          </div>
        </section>
      );
    }

    return animatedSection;
  };

  // Prefetch category-based products if components require them
  useEffect(() => {
    const categories = new Set<string>();
    try {
      (sections || []).forEach((s: any) => {
        const comps = Array.isArray(s?.components) ? s.components : [];
        const walk = (list: any[]) => {
          list.forEach((c) => {
            if (c?.type === 'products' && c?.props?.source === 'category') {
              const cat = String(c?.props?.category || '').trim();
              if (cat) categories.add(cat);
            }
            if (Array.isArray(c?.children) && c.children.length) walk(c.children);
          });
        };
        walk(comps);
      });
    } catch {}
    categories.forEach((cat) => {
      if (categoryProducts[cat] || categoryLoading[cat]) return;
      setCategoryLoading((prev) => ({ ...prev, [cat]: true }));
      fetch(`${API_BASE_URL}/shop/category/${encodeURIComponent(cat)}`, { method: 'GET', headers: { 'Accept': 'application/json' } })
        .then((r) => r.json())
        .then((data) => {
          const arr = Array.isArray(data?.data) ? data.data : [];
          setCategoryProducts((prev) => ({ ...prev, [cat]: arr }));
        })
        .catch(() => {
          setCategoryProducts((prev) => ({ ...prev, [cat]: [] }));
        })
        .finally(() => {
          setCategoryLoading((prev) => ({ ...prev, [cat]: false }));
        });
    });
  }, [sections, API_BASE_URL]);

  return (
    <div className="landing-page">
      {/* Always render the site header so preview is pixel-accurate */}
      <GlobalHeader />

      {error && (
        <div className="container" role="alert" style={{ color: '#b00020', marginTop: 16 }}>
          {error}
        </div>
      )}

      {/* Sections (dynamic) */}
      {(isPreview && activeSectionId ? sections.filter((s: any) => String(s.id || s.sectionId) === String(activeSectionId)) : sections).map((s: any, idx: number) => (
        <SectionView key={String(s.id || s.sectionId || idx)} s={s} idx={idx} />
      ))}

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

      {/* Always render the site footer so preview is pixel-accurate */}
      <GlobalFooter />
    </div>
  );
};

export default LandingPage;