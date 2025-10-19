import React, { useState, useEffect, useRef, useMemo } from 'react';
import { motion, useScroll, useTransform, useSpring } from 'framer-motion';
import loadGoogleFonts from '../utils/loadGoogleFonts';
import { useNavigate } from 'react-router-dom';
import useIsMobile from '../utils/useIsMobile';
import { LazyLoadImage } from 'react-lazy-load-image-component';
import 'react-lazy-load-image-component/src/effects/blur.css';
import { FiShoppingCart } from 'react-icons/fi';
import { IoIosArrowBack, IoIosArrowForward } from 'react-icons/io';
import '../styles/landingPage.css';
import GlobalHeader from '../components/GlobalHeader';
import GlobalFooter from '../components/GlobalFooter';
import heroBar from '../assets/images/Try_Hero.jpg';
import cocktailImage from '../assets/images/cocktails.jpg';
import blackLabelImage from '../assets/images/BlackLabel.jpg';
import jagermeisterImage from '../assets/images/jagermeister.jpg';
import blueLabelImage from '../assets/images/BlueLabel.jpg';
import { API_BASE_URL } from '../utils/apiService';
import ProductModal from '../components/ProductModal';
// InfoModal is no longer used after removing sections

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
  featuredTitle?: string;
  featuredDescription?: string;
  featuredBgMode?: 'color' | 'image';
  featuredBgColor?: string;
  featuredBgImage?: string | null;
  fontHeading?: string;
  fontBody?: string;
  fontHeadingColor?: string;
  fontBodyColor?: string;
}

// Testimonial-related interfaces and UI removed

  const LandingPage: React.FC = () => {
  // State for countdown timer
  // removed countdown-related UI; keep placeholder if needed in future
  
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [topProducts, setTopProducts] = useState<BackendProduct[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [featuredTitle, setFeaturedTitle] = useState<string>('Featured Products');
  const [featuredDescription, setFeaturedDescription] = useState<string>("Hand-selected premium spirits from the world's finest distilleries");
  const [featuredBgMode, setFeaturedBgMode] = useState<'color' | 'image'>('color');
  const [featuredBgColor, setFeaturedBgColor] = useState<string>('#f5f5f5');
  const [featuredBgImage, setFeaturedBgImage] = useState<string | null>(null);
  const [fontHeading, setFontHeading] = useState<string>('Inter');
  const [fontBody, setFontBody] = useState<string>('Inter');
  const [fontHeadingColor, setFontHeadingColor] = useState<string>('#111111');
  const [fontBodyColor, setFontBodyColor] = useState<string>('#6b7280');

  // Always-available sample products (fallback)
  const sampleProducts: BackendProduct[] = [
    {
      _id: 'sample-1',
      name: 'Macallan 18 Year Old',
      price: 299.99,
      image: blackLabelImage,
      description: 'Aged in European oak sherry casks, delivering rich dried fruit and spice notes',
      rating: 0,
    },
    {
      _id: 'sample-2',
      name: 'Johnnie Walker Blue Label',
      price: 199.99,
      image: blueLabelImage,
      description: 'The pinnacle of blended Scotch whisky with exceptional smoothness',
      rating: 0,
    },
    {
      _id: 'sample-3',
      name: 'Jägermeister Reserve',
      price: 89.99,
      image: jagermeisterImage,
      description: 'Premium herbal liqueur aged in oak barrels for enhanced complexity',
      rating: 0,
    },
    {
      _id: 'sample-4',
      name: 'Dom Pérignon Vintage',
      price: 189.99,
      image: cocktailImage,
      description: 'Prestige cuvée champagne with exceptional finesse and elegance',
      rating: 0,
    },
    {
      _id: 'sample-5',
      name: 'Hennessy XO',
      price: 149.99,
      image: cocktailImage,
      description: 'Extra Old cognac with rich, complex flavors and exceptional depth',
      rating: 0,
    }
  ];

  // Detect preview mode: used when embedded in Admin to live-preview settings
  const isPreview = typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('preview') === '1';

  // In preview mode, load from localStorage and live-update on changes via storage events
  useEffect(() => {
    if (!isPreview) return;
    const readPreview = () => {
      try {
        const cfgRaw = localStorage.getItem('landingPreviewConfig');
        if (cfgRaw) {
          const cfg = JSON.parse(cfgRaw);
          if (cfg?.featuredTitle) setFeaturedTitle(cfg.featuredTitle);
          if (cfg?.featuredDescription) setFeaturedDescription(cfg.featuredDescription);
          if (cfg?.featuredBgMode) setFeaturedBgMode(cfg.featuredBgMode);
          if (typeof cfg?.featuredBgColor === 'string') setFeaturedBgColor(cfg.featuredBgColor);
          if (typeof cfg?.featuredBgImage !== 'undefined') setFeaturedBgImage(cfg.featuredBgImage || null);
          if (cfg?.fontHeading) setFontHeading(cfg.fontHeading);
          if (cfg?.fontBody) setFontBody(cfg.fontBody);
          if (cfg?.fontHeadingColor) setFontHeadingColor(cfg.fontHeadingColor || '#111111');
          if (cfg?.fontBodyColor) setFontBodyColor(cfg.fontBodyColor || '#6b7280');
        }
        const prodsRaw = localStorage.getItem('landingPreviewProducts');
        if (prodsRaw) {
          const prods = JSON.parse(prodsRaw);
          if (Array.isArray(prods)) setTopProducts(prods.slice(0, 5));
        }
      } catch {}
    };
    setIsLoading(false);
    setError(null);
    readPreview();
    const onStorage = (e: StorageEvent) => {
      if (!e.key) return;
      if (e.key === 'landingPreviewConfig' || e.key === 'landingPreviewProducts') {
        readPreview();
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, [isPreview]);

  // Fetch landing data (Featured products) - skip when in preview mode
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
          if (data?.featuredTitle) setFeaturedTitle(data.featuredTitle);
          if (data?.featuredDescription) setFeaturedDescription(data.featuredDescription);
          if (data?.featuredBgMode) setFeaturedBgMode(data.featuredBgMode);
          if (data?.featuredBgColor) setFeaturedBgColor(data.featuredBgColor);
          if (typeof data?.featuredBgImage !== 'undefined') setFeaturedBgImage(data.featuredBgImage || null);
          if (data?.fontHeading) setFontHeading(data.fontHeading);
          if (data?.fontBody) setFontBody(data.fontBody);
          if (data?.fontHeadingColor) setFontHeadingColor(data.fontHeadingColor);
          if (data?.fontBodyColor) setFontBodyColor(data.fontBodyColor);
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

  // Load selected Google Fonts dynamically
  useEffect(() => {
    try {
      loadGoogleFonts([fontHeading, fontBody]);
    } catch {}
  }, [fontHeading, fontBody]);

  // Sample testimonials
  // testimonials removed per request

  // Calculate countdown timer (stable end time)
  // countdown effect removed per request

  // Remove simulated loader; now tied to API fetch

  // Framer Motion variants
  const fadeUp = {
    hidden: { opacity: 0, y: 24 },
    visible: { 
      opacity: 1, 
      y: 0, 
      transition: { 
      duration: 0.6, 
      ease: [0.25, 0.46, 0.45, 0.94] as [number, number, number, number] 
    } 
    }
  };

  const stagger = {
    hidden: {},
    visible: { transition: { staggerChildren: 0.12 } }
  };

  // Scrubbed scroll animation setup
  // Global page progress for subtle hero parallax + fade
    const { scrollYProgress } = useScroll();
  const heroY = useTransform(scrollYProgress, [0, 0.5], ['0%', '-18%']);
  const heroOpacity = useTransform(scrollYProgress, [0, 0.3], [1, 0.6]);
  const heroYSpring = useSpring(heroY, { stiffness: 120, damping: 20, mass: 0.3 });
  const heroOpacitySpring = useSpring(heroOpacity, { stiffness: 120, damping: 20, mass: 0.3 });

  // Section-targeted progress for products grid parallax
  const productsSectionRef = useRef<HTMLElement | null>(null);
  const { scrollYProgress: productsProgress } = useScroll({
    target: productsSectionRef,
    offset: ['start end', 'end start']
  });
  const productsY = useTransform(productsProgress, [0, 1], ['0%', '-8%']);
  const productsYSpring = useSpring(productsY, { stiffness: 140, damping: 22, mass: 0.35 });
  
  // Featured carousel controls (manual scroll only)
  const productsCarouselRef = useRef<HTMLDivElement | null>(null);
  // arrow scroll helpers
  const scrollStep = 340; // amount to scroll per arrow press (matches card width)


  const scrollLeft = () => {
    const el = productsCarouselRef.current;
    if (!el) return;
    el.scrollBy({ left: -scrollStep, behavior: 'smooth' });
  };

  const scrollRight = () => {
    const el = productsCarouselRef.current;
    if (!el) return;
    el.scrollBy({ left: scrollStep, behavior: 'smooth' });
  };

  // Add-to-cart is handled by navigating to the Shop page with modal query params.
  // Guest fallback logic lives in the cart context and Shop/ProductModal flows.

  // Toggle mobile menu
  const toggleMobileMenu = () => {
    setMobileMenuOpen(!mobileMenuOpen);
  };

  // Memoize displayProducts and marquee to avoid re-calculation on every render
  const displayProducts = useMemo(() => (topProducts && topProducts.length > 0 ? topProducts : sampleProducts).slice(0, 5), [topProducts]);

  // cart actions are invoked from Shop/ProductModal instead of directly here

  const [activeProduct, setActiveProduct] = useState<BackendProduct | null>(null);
  const [ratingProduct, setRatingProduct] = useState<BackendProduct | null>(null);
  // feature and testimonial modals removed
  const navigate = useNavigate();
  const isMobile = useIsMobile();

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

  const onQuickView = (product: BackendProduct) => {
    if (isMobile) {
      navigate(`/product/${product._id}`);
      return;
    }
    setActiveProduct(product);
  };

  const openRatingModal = (product: BackendProduct) => setRatingProduct(product);
  const closeRatingModal = () => setRatingProduct(null);

  const formatPrice = (value?: number) => {
    if (typeof value !== 'number' || Number.isNaN(value)) return '₱0.00';
    try {
      return value.toLocaleString('en-PH', { style: 'currency', currency: 'PHP', minimumFractionDigits: 2 });
    } catch {
      return `₱${value.toFixed(2)}`;
    }
  };

  const closeModal = () => setActiveProduct(null);

  // feature/testimonial modal handlers removed

  

  return (
    <div className="landing-page gradient-bg">
      {/* Global Header */}
      <GlobalHeader onMenuToggle={toggleMobileMenu} />

      {/* Hero Section */}
      <section className="hero-section">
        <div className="hero-image-container">
          <LazyLoadImage
            src={heroBar}
            alt="DrinkAll Hero Bar"
            className="hero-image"
            effect="blur"
            loading="eager"
          />
          <div className="hero-overlay"></div>
          {/* Subtle animated gradient orbs */}
          <motion.div
            className="orb orb-1"
            animate={{ x: [0, 40, -20, 0], y: [0, -30, 20, 0] }}
            transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }}
          />
          <motion.div
            className="orb orb-2"
            animate={{ x: [0, -30, 20, 0], y: [0, 25, -15, 0] }}
            transition={{ duration: 16, repeat: Infinity, ease: 'easeInOut' }}
          />
        </div>
        <div className="hero-content-wrapper">
          <motion.div
            className="hero-content glass-card"
            initial="hidden"
            animate="visible"
            variants={stagger}
            style={{ y: heroYSpring, opacity: heroOpacitySpring, willChange: 'transform, opacity' }}
          >
            <motion.h1 className="hero-title" variants={fadeUp}>
             Discover the Perfect Drink for Every Occasion
            </motion.h1>
            <motion.p className="hero-subtitle" variants={fadeUp}>
              Premium spirits, expertly curated for the discerning palate
            </motion.p>
            <motion.div className="hero-cta" variants={fadeUp}>
              <motion.button
                className="primary-button"
                aria-label="Shop Now"
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => document.getElementById('products')?.scrollIntoView({ behavior: 'smooth' })}
              >
                <FiShoppingCart style={{ marginRight: 8 }} /> Shop Now
              </motion.button>
              <motion.button
                className="secondary-button"
                aria-label="Play Mini Game"
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.98 }}
              >
                Play Mini Game
              </motion.button>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Featured Products Section */}
      <section
        id="products"
        className="products-section"
        ref={productsSectionRef}
        style={featuredBgMode === 'image' && featuredBgImage ? {
          backgroundImage: `url(${featuredBgImage})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat',
          fontFamily: `${fontBody}, var(--font-family, Inter)`,
          color: fontBodyColor
        } : { background: featuredBgColor, fontFamily: `${fontBody}, var(--font-family, Inter)`, color: fontBodyColor }}
      >
        <div className="container">
          <motion.div className="section-header" initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger}>
            <motion.h2 className="section-title" variants={fadeUp} style={{ fontFamily: `${fontHeading}, var(--font-family, Inter)`, color: fontHeadingColor }}>{featuredTitle}</motion.h2>
            <motion.p className="section-description" variants={fadeUp}>{featuredDescription}</motion.p>
          </motion.div>
          <div className="products-carousel-wrapper" style={{ position: 'relative' }}>
            <button aria-label="Scroll left" className="carousel-btn left" onClick={scrollLeft}>
              <IoIosArrowBack size={20} aria-hidden />
            </button>
            <button aria-label="Scroll right" className="carousel-btn right" onClick={scrollRight}>
              <IoIosArrowForward size={20} aria-hidden />
            </button>
            <div
              className="products-carousel"
              style={{ willChange: 'transform' }}
              ref={productsCarouselRef}
            >
            {error && (
              <div className="section-description" role="alert" style={{ color: '#b00020', marginBottom: '16px' }}>
                {error}
              </div>
            )}
            {isLoading ? (
              <div style={{ display: 'flex', overflow: 'hidden' }}>
                {Array.from({ length: 4 }).map((_, i) => (
                  <div key={`skeleton-${i}`} className="lp-card skeleton-card" aria-hidden="true" style={{ minWidth: 320, marginRight: 24 }}>
                    <div className="skeleton-image shimmer" />
                    <div className="lp-info">
                      <div className="skeleton-line shimmer" style={{ width: '70%' }} />
                      <div className="skeleton-line shimmer" style={{ width: '90%' }} />
                      <div className="skeleton-line shimmer" style={{ width: '40%' }} />
                      <div className="skeleton-button shimmer" />
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              (() => {
                return (
                  <>
                    <motion.div
                      className="lp-carousel-track"
                      style={{ y: productsYSpring }}
                    >
                      {displayProducts.map((product, idx) => (
                        <div
                          key={`${product._id}-${idx}`}
                          className="lp-card hover-lift"
                          style={{ minWidth: 320, marginRight: 24, cursor: 'pointer' }}
                          onClick={() => onQuickView(product)}
                        >
                          <div className="lp-image-container">
                            <LazyLoadImage src={(product.image || '').replace(/[`]/g, '').trim() || cocktailImage} alt={product.name} className="lp-image" effect="blur" />
                            <div className="lp-overlay">
                              {/* quick view removed from overlay; whole card is clickable now */}
                            </div>
                          </div>
                          <div className="lp-info">
                            <h3 className="lp-name">{product.name}</h3>
                            {(() => {
                              const desc = product.description || 'Premium selection curated for you';
                              const MAX = 140;
                              const isLong = typeof desc === 'string' && desc.length > MAX;
                              return (
                                <>
                                  <p className="lp-desc">{isLong ? `${desc.slice(0, MAX).trim()}…` : desc}</p>
                                  {isLong && (
                                    <button className="lp-read-more" onClick={(e) => { e.stopPropagation(); onQuickView(product); }} aria-label={`Read more about ${product.name}`}>
                                      Read more
                                    </button>
                                  )}
                                </>
                              );
                            })()}
                            <div className="lp-meta">
                              <div className="lp-price">{formatPrice(product.price)}</div>
                              {/* Ratings display: average + count - clickable to open rating modal */}
                              {(() => {
                                const r = getRating(product as any);
                                return (
                                  <button className="lp-rating" aria-label={`Rating ${r.avg} out of 5`} onClick={(e) => { e.stopPropagation(); openRatingModal(product); }}>
                                    <div className="stars" aria-hidden>
                                      {Array.from({ length: 5 }).map((_, i) => (
                                        <span key={i} style={{ fontSize: 13 }}>{i < Math.round(r.avg) ? '★' : '☆'}</span>
                                      ))}
                                    </div>
                                    <div style={{ fontSize: 12, color: '#666' }}>{r.avg} <span style={{ color: '#999', marginLeft: 6 }}>({r.count})</span></div>
                                  </button>
                                );
                              })()}
                            </div>
                            <div style={{ display: 'flex', gap: 8 }}>
                              <div className="lp-actions">
                                <button
                                  className="lp-add-to-cart"
                                  aria-label={`Add ${product.name} to cart`}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    // Navigate to Shop and request opening the product modal
                                    navigate(`/shop?product=${product._id}&modal=1`);
                                  }}
                                >
                                  <FiShoppingCart style={{ marginRight: 6 }} /> Add to Cart
                                </button>
                                {/* View button removed - clicking card opens modal */}
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </motion.div>
                  </>
                );
              })()
            )}
            </div>
          </div>
          <div className="view-all-container">
            <motion.button
              className="lp-view-all-button"
              aria-label="Go to shop"
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => navigate('/shop')}
            >
              View All Products
            </motion.button>
          </div>
        </div>
      </section>

      {/* Quick view modal (reused ProductModal from Shop) */}
      {activeProduct && (
        <ProductModal product={activeProduct} onClose={closeModal} initialShowReviews={false} />
      )}

      {/* Rating modal - reused ProductModal with reviews open */}
      {ratingProduct && (
        <ProductModal product={ratingProduct} onClose={closeRatingModal} initialShowReviews={true} />
      )}

      {/* Feature/testimonial modals removed */}

      {/* Sections removed per request: promotions, difference, testimonials, newsletter */}

      {/* Global Footer */}
      <GlobalFooter />
    </div>
  );
};

export default LandingPage;