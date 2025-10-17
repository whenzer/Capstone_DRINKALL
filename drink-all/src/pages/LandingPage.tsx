import { useState, useEffect, useRef, useMemo } from 'react';
import { motion, useScroll, useTransform, useSpring, useAnimationControls } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import useIsMobile from '../utils/useIsMobile';
import { LazyLoadImage } from 'react-lazy-load-image-component';
import 'react-lazy-load-image-component/src/effects/blur.css';
import { FiShoppingCart, FiSend, FiTruck, FiAward, FiShield, FiHeadphones } from 'react-icons/fi';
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
import { useCart } from '../utils/cartContext';
import ProductModal from '../components/ProductModal';
import InfoModal from '../components/InfoModal';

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
}

interface Testimonial {
  id: number;
  name: string;
  role: string;
  content: string;
  avatar: string;
}

  const LandingPage: React.FC = () => {
  // State for countdown timer
  const [countdown, setCountdown] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0
  });
  
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [topProducts, setTopProducts] = useState<BackendProduct[]>([]);
  const [error, setError] = useState<string | null>(null);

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

  // Fetch landing data (Featured products)
  useEffect(() => {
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
  }, []);

  // Sample testimonials
  const testimonials: Testimonial[] = [
    {
      id: 1,
      name: 'Sarah Johnson',
      role: 'Spirits Collector',
      content: 'DrinkAll has transformed my collection with their exceptional curation. Every bottle tells a story of craftsmanship and heritage.',
      avatar: 'https://randomuser.me/api/portraits/women/44.jpg'
    },
    {
      id: 2,
      name: 'Michael Chen',
      role: 'Master Sommelier',
      content: 'The expertise and attention to detail at DrinkAll is unparalleled. They understand the nuances that make each spirit special.',
      avatar: 'https://randomuser.me/api/portraits/men/32.jpg'
    },
    {
      id: 3,
      name: 'Emily Rodriguez',
      role: 'Luxury Hospitality',
      content: 'Our guests consistently praise the quality and presentation. DrinkAll has elevated our service to new heights.',
      avatar: 'https://randomuser.me/api/portraits/women/68.jpg'
    }
  ];

  // Calculate countdown timer (stable end time)
  useEffect(() => {
    // Lock the end time so the countdown decreases in real time
    const endTime = Date.now() + 31 * 24 * 60 * 60 * 1000; // 31 days from mount

    const calculateCountdown = () => {
      const now = Date.now();
      const difference = endTime - now;

      if (difference <= 0) {
        setCountdown({ days: 0, hours: 0, minutes: 0, seconds: 0 });
        return;
      }

      setCountdown({
        days: Math.floor(difference / (1000 * 60 * 60 * 24)),
        hours: Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
        minutes: Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60)),
        seconds: Math.floor((difference % (1000 * 60)) / 1000)
      });
    };

    const timer = setInterval(calculateCountdown, 1000);
    calculateCountdown();

    return () => clearInterval(timer);
  }, []);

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
  
  // Featured carousel controls
  const productsCarouselRef = useRef<HTMLDivElement | null>(null);
  const carouselControls = useAnimationControls();

  // arrow scroll helpers
  const scrollStep = 340; // amount to scroll per arrow press (matches card width)

  const startCarousel = () => {
    carouselControls.start({ x: ['0%', '-50%'], transition: { duration: 30, repeat: Infinity, ease: 'linear' } });
  };

  const pauseCarousel = () => {
    carouselControls.stop();
  };

  useEffect(() => {
    startCarousel();
    // Resume auto-scroll after tab visibility changes
    const onVisibility = () => {
      if (!document.hidden) startCarousel();
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  const scrollLeft = () => {
    const el = productsCarouselRef.current;
    if (!el) return;
    pauseCarousel();
    el.scrollBy({ left: -scrollStep, behavior: 'smooth' });
    setTimeout(() => startCarousel(), 800);
  };

  const scrollRight = () => {
    const el = productsCarouselRef.current;
    if (!el) return;
    pauseCarousel();
    el.scrollBy({ left: scrollStep, behavior: 'smooth' });
    setTimeout(() => startCarousel(), 800);
  };

  // Add to cart wrapper with guest fallback (stores guest_cart in localStorage)
  const handleAddToCart = async (productId: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    try {
      await addToCartApi(productId, 1);
    } catch (err) {
      try {
        const raw = localStorage.getItem('guest_cart');
        const existing = raw ? JSON.parse(raw) : [];
        const arr = Array.isArray(existing) ? existing : [];
        let found = false;
        const updated = arr.map((it: any) => {
          if (it?._id === productId) {
            found = true;
            return { ...it, quantity: (it.quantity || 0) + 1 };
          }
          return it;
        });
        if (!found) {
          const prod = displayProducts.find((p) => p._id === productId);
          const price = prod?.price || 0;
          updated.push({ _id: productId, quantity: 1, price });
        }
        const newRaw = JSON.stringify(updated);
        if (newRaw !== raw) {
          localStorage.setItem('guest_cart', newRaw);
          // avoid dispatching a global event here - some listeners may trigger a full reload
        }
      } catch (e) {
        // ignore localStorage errors
      }
    }
  };

  // Toggle mobile menu
  const toggleMobileMenu = () => {
    setMobileMenuOpen(!mobileMenuOpen);
  };

  // Memoize displayProducts and marquee to avoid re-calculation on every render
  const displayProducts = useMemo(() => (topProducts && topProducts.length > 0 ? topProducts : sampleProducts).slice(0, 5), [topProducts]);
  const marqueeProducts = useMemo(() => [...displayProducts, ...displayProducts], [displayProducts]);

  const { addToCart: addToCartApi } = useCart() as any;

  const [activeProduct, setActiveProduct] = useState<BackendProduct | null>(null);
  const [ratingProduct, setRatingProduct] = useState<BackendProduct | null>(null);
  const [featureModal, setFeatureModal] = useState<{ title: string; content: string; icon?: JSX.Element } | null>(null);
  const [activeTestimonial, setActiveTestimonial] = useState<Testimonial | null>(null);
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

  const openFeatureInfo = (title: string, content: string, icon?: JSX.Element) => setFeatureModal({ title, content, icon });
  const closeFeatureInfo = () => setFeatureModal(null);
  const closeTestimonialModal = () => setActiveTestimonial(null);

  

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
      <section id="products" className="products-section" ref={productsSectionRef}>
        <div className="container">
          <motion.div className="section-header" initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger}>
            <motion.h2 className="section-title" variants={fadeUp}>Featured Products</motion.h2>
            <motion.p className="section-description" variants={fadeUp}>Hand-selected premium spirits from the world's finest distilleries</motion.p>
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
              onMouseEnter={pauseCarousel}
              onMouseLeave={startCarousel}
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
                      animate={carouselControls}
                      style={{ y: productsYSpring }}
                    >
                      {marqueeProducts.map((product, idx) => (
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

      {/* Info modal for features */}
      {featureModal && (
        <InfoModal title={featureModal.title} content={featureModal.content} icon={featureModal.icon} onClose={closeFeatureInfo} />
      )}

      {/* Testimonial modal */}
      {activeTestimonial && (
        <InfoModal
          title={activeTestimonial.name}
          subtitle={activeTestimonial.role}
          content={`"${activeTestimonial.content}"`}
          avatar={activeTestimonial.avatar}
          icon={<FiAward />}
          onClose={closeTestimonialModal}
        />
      )}

      {/* Promotions Section */}
      <section id="promotions" className="promotions-section">
        <div className="container">
          <motion.div className="promotion-banner" initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger}>
            <motion.div className="promotion-content" variants={fadeUp}>
              <h2 className="promotion-title">Exclusive Collection</h2>
              <p className="promotion-description">Discover rare and limited-edition spirits from renowned distilleries worldwide</p>
              <div className="countdown-timer">
                <div className="countdown-item">
                  <div className="countdown-number">{countdown.days}</div>
                  <div className="countdown-label">Days</div>
                </div>
                <div className="countdown-item">
                  <div className="countdown-number">{countdown.hours}</div>
                  <div className="countdown-label">Hours</div>
                </div>
                <div className="countdown-item">
                  <div className="countdown-number">{countdown.minutes}</div>
                  <div className="countdown-label">Minutes</div>
                </div>
                <div className="countdown-item">
                  <div className="countdown-number">{countdown.seconds}</div>
                  <div className="countdown-label">Seconds</div>
                </div>
              </div>
              <motion.button className="promotion-button" aria-label="Explore Collection" whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.98 }} onClick={() => document.getElementById('products')?.scrollIntoView({ behavior: 'smooth' })}>
                Explore Collection
              </motion.button>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Key Features Section */}
      <section id="services" className="features-section">
        <div className="container">
          <motion.div className="section-header" initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger}>
            <motion.h2 className="section-title" variants={fadeUp}>The DrinkAll Difference</motion.h2>
            <motion.p className="section-description" variants={fadeUp}>Uncompromising quality, exceptional service, and unparalleled expertise</motion.p>
          </motion.div>
          <motion.div className="features-grid" initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger}>
            <motion.div
              className="feature-card glass-card"
              variants={fadeUp}
              whileHover={{ y: -6 }}
              role="button"
              tabIndex={0}
              onClick={() => openFeatureInfo('Premium Delivery', 'Temperature-controlled delivery ensuring perfect condition', <FiTruck />)}
              onKeyDown={(e) => { if (e.key === 'Enter') openFeatureInfo('Premium Delivery', 'Temperature-controlled delivery ensuring perfect condition', <FiTruck />); }}
            >
              <div className="feature-icon"><FiTruck /></div>
              <h3 className="feature-title">Premium Delivery</h3>
              <p className="feature-description">Temperature-controlled delivery ensuring perfect condition</p>
            </motion.div>
            <motion.div
              className="feature-card glass-card"
              variants={fadeUp}
              whileHover={{ y: -6 }}
              role="button"
              tabIndex={0}
              onClick={() => openFeatureInfo('Master Curation', 'Handpicked by spirits experts and master sommeliers', <FiAward />)}
              onKeyDown={(e) => { if (e.key === 'Enter') openFeatureInfo('Master Curation', 'Handpicked by spirits experts and master sommeliers', <FiAward />); }}
            >
              <div className="feature-icon"><FiAward /></div>
              <h3 className="feature-title">Master Curation</h3>
              <p className="feature-description">Handpicked by spirits experts and master sommeliers</p>
            </motion.div>
            <motion.div
              className="feature-card glass-card"
              variants={fadeUp}
              whileHover={{ y: -6 }}
              role="button"
              tabIndex={0}
              onClick={() => openFeatureInfo('Authenticity Guaranteed', 'Every bottle verified for authenticity and provenance', <FiShield />)}
              onKeyDown={(e) => { if (e.key === 'Enter') openFeatureInfo('Authenticity Guaranteed', 'Every bottle verified for authenticity and provenance', <FiShield />); }}
            >
              <div className="feature-icon"><FiShield /></div>
              <h3 className="feature-title">Authenticity Guaranteed</h3>
              <p className="feature-description">Every bottle verified for authenticity and provenance</p>
            </motion.div>
            <motion.div
              className="feature-card glass-card"
              variants={fadeUp}
              whileHover={{ y: -6 }}
              role="button"
              tabIndex={0}
              onClick={() => openFeatureInfo('Concierge Service', 'Personal spirits consultant for every customer', <FiHeadphones />)}
              onKeyDown={(e) => { if (e.key === 'Enter') openFeatureInfo('Concierge Service', 'Personal spirits consultant for every customer', <FiHeadphones />); }}
            >
              <div className="feature-icon"><FiHeadphones /></div>
              <h3 className="feature-title">Concierge Service</h3>
              <p className="feature-description">Personal spirits consultant for every customer</p>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section id="testimonials" className="testimonials-section">
        <div className="container">
          <motion.div className="section-header" initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger}>
            <motion.h2 className="section-title" variants={fadeUp}>Trusted by Connoisseurs</motion.h2>
            <motion.p className="section-description" variants={fadeUp}>Discover why discerning spirits enthusiasts choose DrinkAll</motion.p>
          </motion.div>
          <motion.div className="testimonials-grid" initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger}>
            {testimonials.map(testimonial => (
              <motion.div
                key={testimonial.id}
                className="testimonial-card"
                variants={fadeUp}
                role="button"
                tabIndex={0}
                onClick={() => setActiveTestimonial(testimonial)}
                onKeyDown={(e) => { if (e.key === 'Enter') setActiveTestimonial(testimonial); }}
              >
                <div className="testimonial-content">
                  <div className="testimonial-text">"{testimonial.content}"</div>
                  <div className="testimonial-author">
                    <LazyLoadImage src={testimonial.avatar} alt={testimonial.name} className="testimonial-avatar" effect="blur" />
                    <div className="author-info">
                      <div className="author-name">{testimonial.name}</div>
                      <div className="author-role">{testimonial.role}</div>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Newsletter Section */}
      <section className="newsletter-section">
        <div className="container">
          <motion.div className="newsletter-content" initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger}>
            <motion.h2 className="newsletter-title" variants={fadeUp}>Join the Connoisseur Circle</motion.h2>
            <motion.p className="newsletter-description" variants={fadeUp}>Exclusive access to rare releases, expert insights, and member-only events</motion.p>
            <motion.div className="newsletter-form" variants={fadeUp}>
              <input type="email" placeholder="Enter your email address" aria-label="Email address" />
              <motion.button className="subscribe-button" aria-label="Subscribe" whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.98 }}>
                <FiSend style={{ marginRight: 8 }} /> Subscribe
              </motion.button>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Global Footer */}
      <GlobalFooter />
    </div>
  );
};

export default LandingPage;