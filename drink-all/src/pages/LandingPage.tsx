import React, { useState, useEffect, useMemo } from 'react';
import { motion, useScroll, useTransform, useSpring } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { LazyLoadImage } from 'react-lazy-load-image-component';
import 'react-lazy-load-image-component/src/effects/blur.css';
import { FiShoppingCart, FiTruck, FiAward, FiShield, FiHeadphones, FiInfo } from 'react-icons/fi';
import { IoIosArrowForward } from 'react-icons/io';
import { TbShoppingCartPlus } from 'react-icons/tb';
import '../styles/landingPage.css';
import '../styles/featured-products.css';
import GlobalHeader from '../components/GlobalHeader';
import GlobalFooter from '../components/GlobalFooter';
import cocktailImage from '../assets/images/cocktails.jpg';
import blackLabelImage from '../assets/images/BlackLabel.jpg';
import jagermeisterImage from '../assets/images/jagermeister.jpg';
import blueLabelImage from '../assets/images/BlueLabel.jpg';
import whiskeyLanding from '../assets/images/whiskey_landing.png';
import vodkaLanding from '../assets/images/vodka_landing.png';
import wineLanding from '../assets/images/wine_landing.png';
import rumLanding from '../assets/images/rum_landing.png';
import ginLanding from '../assets/images/gin_landing.png';
import { API_BASE_URL } from '../utils/apiService';
import { normalizeProduct, formatMeasurement } from '../types/product';
import ProductModal from '../components/ProductModal';
import InfoModal from '../components/InfoModal';
import LiquorCategoryModal from '../components/LiquorCategoryModal';

interface BackendProduct { // raw backend shape (legacy tolerant)
  _id: string;
  name: string;
  price: number;
  image?: string;
  description?: string;
  category?: string; // legacy category
  meta?: {
    category?: string;
    subcategory?: string;
    collection?: string;
    tags?: string[];
  };
  measurement?: any;
  origin?: string;
  rating?: number;
  ratings?: any[];
  stock?: number;
  isFeatured?: boolean;
  featuredRank?: number | null;
}

interface LandingResponse {
  topProducts: BackendProduct[];
  categoryProducts: Record<string, BackendProduct[]>;
}

  const LandingPage: React.FC = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [topProductsRaw, setTopProductsRaw] = useState<BackendProduct[]>([]);
  const [allProducts, setAllProducts] = useState<BackendProduct[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [categoryModal, setCategoryModal] = useState<{
    isOpen: boolean;
    categoryName: string;
    searchTerms: string[];
  } | null>(null);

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

  // Fetch landing data (Featured products) and all products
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
        if (alive) setTopProductsRaw(products.length > 0 ? products.slice(0, 10) : []); // fetch extra to allow filtering/sorting
      } catch (err) {
        const message = (err as Error)?.message || 'Failed to load featured products.';
        if (alive) setError(message);
      } finally {
        if (alive) setIsLoading(false);
      }
    };

    const loadAllProducts = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/shop/products`, {
          method: 'GET',
          headers: { 'Accept': 'application/json' }
        });
        if (!response.ok) {
          throw new Error(`Failed to load products (${response.status})`);
        }
        const data = await response.json();
        const products = Array.isArray(data?.data) ? data.data : [];
        if (alive) setAllProducts(products);
      } catch (err) {
        console.error('Failed to load all products:', err);
      }
    };

    loadLanding();
    loadAllProducts();
    return () => { alive = false; };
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

  // Add-to-cart is handled by navigating to the Shop page with modal query params.
  // Guest fallback logic lives in the cart context and Shop/ProductModal flows.

  // Toggle mobile menu
  const toggleMobileMenu = () => {
    setMobileMenuOpen(!mobileMenuOpen);
  };

  // Memoize displayProducts and marquee to avoid re-calculation on every render
  // Filter out products that are out of stock from featured products
  // Normalize, filter featured (prefer explicit isFeatured / featuredRank if present), fallback to rating
  const displayProducts = useMemo(() => {
    const raw = (topProductsRaw && topProductsRaw.length > 0 ? topProductsRaw : sampleProducts);
    const normalized = raw.map((p:any) => normalizeProduct(p));
    // Prefer explicit featured; sort by featuredRank asc then rating desc
    const featuredSorted = normalized.filter(p => p.isFeatured).sort((a,b) => {
      const ar = (typeof a.featuredRank === 'number' ? a.featuredRank : 999);
      const br = (typeof b.featuredRank === 'number' ? b.featuredRank : 999);
      if (ar !== br) return ar - br;
      return (b.rating || 0) - (a.rating || 0);
    });
    const need = 5;
    // Non-featured pool filtered by stock only; featured can show even if out of stock
    const nonFeaturedInStock = normalized
      .filter(p => !p.isFeatured)
      .filter(p => (typeof p.stock !== 'number' || p.stock > 0))
      .sort((a,b) => (b.rating || 0) - (a.rating || 0));
    const result: any[] = [];
    for (const f of featuredSorted) {
      if (result.length >= need) break;
      result.push(f);
    }
    for (const n of nonFeaturedInStock) {
      if (result.length >= need) break;
      result.push(n);
    }
    return result.slice(0, need);
  }, [topProductsRaw]);

  // cart actions are invoked from Shop/ProductModal instead of directly here

  const [activeProduct, setActiveProduct] = useState<BackendProduct | null>(null);
  const [ratingProduct, setRatingProduct] = useState<BackendProduct | null>(null);
  const [featureModal, setFeatureModal] = useState<{ title: string; content: string; icon?: React.ReactNode } | null>(null);
  const navigate = useNavigate();

  // Helper functions
  const formatPrice = (price: number): string => {
    return `₱${price.toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };

  const getRating = (product: BackendProduct): { avg: number; count: number } => {
    // Use the product's actual rating if available, otherwise default to 4.5
    const rating = product.rating || 4.5;
    // Use the actual number of ratings from the ratings array
    const count = product.ratings?.length || 0;
    return { avg: rating, count };
  };

  const onQuickView = (product: BackendProduct) => {
    setActiveProduct(product);
  };

  const openRatingModal = (product: BackendProduct) => {
    setRatingProduct(product);
  };

  const closeModal = () => {
    setActiveProduct(null);
  };

  const closeRatingModal = () => {
    setRatingProduct(null);
  };

  const closeFeatureInfo = () => {
    setFeatureModal(null);
  };

  // const openFeatureInfo = (title: string, content: string, icon?: React.ReactNode) => {
  //   setFeatureModal({ title, content, icon });
  // };

  // Background image rotation
  const [currentBgIndex, setCurrentBgIndex] = useState(0);
  const backgroundImages = [
    'https://images.pexels.com/photos/260922/pexels-photo-260922.jpeg',
    'https://images.pexels.com/photos/1283219/pexels-photo-1283219.jpeg',
    'https://images.pexels.com/photos/34421482/pexels-photo-34421482.jpeg',
    'https://images.pexels.com/photos/7282877/pexels-photo-7282877.jpeg'
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentBgIndex((prev) => (prev + 1) % backgroundImages.length);
    }, 5000); // Change every 5 seconds

    return () => clearInterval(interval);
  }, [backgroundImages.length]);

  

  return (
    <div className="landing-page gradient-bg">
      {/* Global Header */}
      <GlobalHeader onMenuToggle={toggleMobileMenu} />

      {/* Hero Section */}
      <section className="hero-section">
        <div className="hero-background-slider">
          {/* Multiple background images that rotate */}
          {backgroundImages.map((image, index) => (
            <motion.div
              key={index}
              className={`hero-bg-image ${index === currentBgIndex ? 'active' : ''}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: index === currentBgIndex ? 1 : 0 }}
              transition={{ duration: 2, ease: 'easeInOut' }}
            >
              <img src={image} alt={`Luxury Bar Scene ${index + 1}`} />
            </motion.div>
          ))}
        </div>

        {/* Animated gradient overlays */}
        <div className="hero-gradient-overlay">
          <motion.div
            className="gradient-layer layer-1"
            animate={{
              background: [
                'linear-gradient(45deg, rgba(139, 69, 19, 0.4), rgba(212, 175, 55, 0.3))',
                'linear-gradient(135deg, rgba(128, 0, 32, 0.4), rgba(255, 140, 0, 0.3))',
                'linear-gradient(225deg, rgba(34, 139, 34, 0.4), rgba(212, 175, 55, 0.3))',
                'linear-gradient(315deg, rgba(139, 69, 19, 0.4), rgba(128, 0, 32, 0.3))'
              ]
            }}
            transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
          />
          <motion.div
            className="gradient-layer layer-2"
            animate={{
              background: [
                'radial-gradient(circle at 20% 80%, rgba(255, 255, 255, 0.1), transparent 50%)',
                'radial-gradient(circle at 80% 20%, rgba(212, 175, 55, 0.15), transparent 50%)',
                'radial-gradient(circle at 40% 40%, rgba(255, 69, 0, 0.1), transparent 50%)',
                'radial-gradient(circle at 60% 70%, rgba(255, 255, 255, 0.1), transparent 50%)'
              ]
            }}
            transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
          />
        </div>

        {/* Floating particles */}
        <div className="floating-particles">
          {[...Array(20)].map((_, i) => (
            <motion.div
              key={i}
              className="particle"
              initial={{
                x: Math.random() * window.innerWidth,
                y: Math.random() * window.innerHeight,
                scale: Math.random() * 0.5 + 0.5,
                opacity: Math.random() * 0.5 + 0.2
              }}
              animate={{
                x: [
                  Math.random() * window.innerWidth,
                  Math.random() * window.innerWidth,
                  Math.random() * window.innerWidth
                ],
                y: [
                  Math.random() * window.innerHeight,
                  Math.random() * window.innerHeight,
                  Math.random() * window.innerHeight
                ],
                rotate: [0, 180, 360]
              }}
              transition={{
                duration: Math.random() * 20 + 15,
                repeat: Infinity,
                ease: 'linear'
              }}
              style={{
                width: Math.random() * 6 + 2 + 'px',
                height: Math.random() * 6 + 2 + 'px',
                background: ['#d4af37', '#ffffff', '#ff4500'][Math.floor(Math.random() * 3)]
              }}
            />
          ))}
        </div>

        {/* Animated orbs with enhanced effects */}
        <motion.div
          className="orb orb-1"
          animate={{
            x: [0, 60, -40, 0],
            y: [0, -40, 30, 0],
            scale: [1, 1.2, 0.8, 1],
            rotate: [0, 90, 180, 360]
          }}
          transition={{ duration: 15, repeat: Infinity, ease: 'easeInOut' }}
        />
        <motion.div
          className="orb orb-2"
          animate={{
            x: [0, -50, 30, 0],
            y: [0, 35, -25, 0],
            scale: [1, 0.7, 1.3, 1],
            rotate: [360, 270, 180, 0]
          }}
          transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut' }}
        />
        <motion.div
          className="orb orb-3"
          animate={{
            x: [0, 35, -25, 0],
            y: [0, -30, 40, 0],
            scale: [1, 1.4, 0.6, 1],
            rotate: [0, 180, 90, 360]
          }}
          transition={{ duration: 22, repeat: Infinity, ease: 'easeInOut' }}
        />
        <motion.div
          className="orb orb-4"
          animate={{
            x: [0, -35, 45, 0],
            y: [0, 45, -20, 0],
            scale: [1, 0.8, 1.1, 1],
            rotate: [360, 180, 270, 0]
          }}
          transition={{ duration: 16, repeat: Infinity, ease: 'easeInOut' }}
        />

        <div className="hero-content-wrapper">
          <motion.div
            className="hero-content glass-card"
            initial="hidden"
            animate="visible"
            variants={stagger}
            style={{ y: heroYSpring, opacity: heroOpacitySpring, willChange: 'transform, opacity' }}
          >
            <motion.div className="hero-title-container">
              <motion.h1
                className="hero-title"
                variants={fadeUp}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 1, delay: 0.5 }}
              >
                <motion.span
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.8, delay: 0.8 }}
                >
                  Discover the
                </motion.span>
                <motion.span
                  className="hero-title-accent"
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 1, delay: 1.2, type: 'spring', stiffness: 100 }}
                >
                  Perfect Drink
                </motion.span>
                <motion.span
                  initial={{ opacity: 0, y: -20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.8, delay: 1.6 }}
                >
                  for Every Occasion
                </motion.span>
              </motion.h1>
            </motion.div>

            <motion.p
              className="hero-subtitle"
              variants={fadeUp}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1, delay: 2 }}
            >
              <motion.span
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 2, delay: 2.2 }}
              >
                Premium spirits, expertly curated for the discerning palate
              </motion.span>
            </motion.p>

            <motion.div
              className="hero-cta"
              variants={fadeUp}
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1, delay: 2.5 }}
            >
              <motion.button
                className="primary-button"
                aria-label="Shop Now"
                whileHover={{
                  scale: 1.05,
                  boxShadow: '0 10px 30px rgba(212, 175, 55, 0.4)'
                }}
                whileTap={{ scale: 0.98 }}
                onClick={() => document.getElementById('products')?.scrollIntoView({ behavior: 'smooth' })}
                initial={{ opacity: 0, x: -30 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.8, delay: 2.8 }}
              >
                <FiShoppingCart style={{ marginRight: 8 }} />
                Shop Now
              </motion.button>

              <motion.button
                className="secondary-button"
                aria-label="Play Mini Game"
                whileHover={{
                  scale: 1.05,
                  backgroundColor: 'rgba(255, 255, 255, 0.95)'
                }}
                whileTap={{ scale: 0.98 }}
                onClick={() => navigate('/mini-game')}
                initial={{ opacity: 0, x: 30 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.8, delay: 3 }}
              >
                Play Mini Game
              </motion.button>
            </motion.div>

            {/* Animated feature highlights */}
            <motion.div
              className="hero-features"
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1, delay: 3.2 }}
            >
              </motion.div>
            </motion.div>
        </div>
      </section>

      {/* Featured Products Section - Premium Redesign */}
      <section id="products" className="featured-products-section">
        <div className="featured-container">
          {/* Section Header */}
          <motion.div 
            className="featured-header"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={stagger}
          >
            <motion.div className="featured-header-content" variants={fadeUp}>
              <span className="featured-label">Handpicked Selection</span>
              <h2 className="featured-title">Featured Premium Spirits</h2>
              <p className="featured-subtitle">Curated excellence from the world's finest distilleries</p>
            </motion.div>
          </motion.div>

          {/* Error Display */}
          {error && (
            <motion.div 
              className="featured-error"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              role="alert"
            >
              <FiInfo size={20} />
              <span>{error}</span>
            </motion.div>
          )}

          {/* Products Grid */}
          <motion.div
            className="featured-grid"
          >
            {isLoading ? (
              // Skeleton Loading
              Array.from({ length: 3 }).map((_, i) => (
                <motion.div
                  key={`skeleton-${i}`}
                  className="featured-card skeleton-loading"
                  variants={fadeUp}
                  aria-hidden="true"
                >
                  <div className="featured-card-image-wrapper">
                    <div className="skeleton-shimmer" />
                  </div>
                  <div className="featured-card-content">
                    <div className="skeleton-line" style={{ width: '60%', height: '24px' }} />
                    <div className="skeleton-line" style={{ width: '40%', height: '16px', marginTop: '8px' }} />
                    <div className="skeleton-line" style={{ width: '100%', height: '14px', marginTop: '16px' }} />
                    <div className="skeleton-line" style={{ width: '90%', height: '14px' }} />
                    <div className="skeleton-line" style={{ width: '50%', height: '32px', marginTop: '24px' }} />
                  </div>
                </motion.div>
              ))
            ) : (
              // Actual Products
              displayProducts.map((product: any) => {
                const r = getRating(product);
                const cat = product.meta?.category || product.category;
                const chips: string[] = [];
                if (cat) chips.push(cat);
                if (product.meta?.subcategory) chips.push(product.meta.subcategory);
                if (product.meta?.collection) chips.push(product.meta.collection);
                
                return (
                  <motion.div
                    key={product._id}
                    className="featured-card"
                    initial={{ opacity: 1, y: 6 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    whileHover={{ y: -12, scale: 1.02 }}
                    transition={{ duration: 0.3, ease: [0.25, 0.46, 0.45, 0.94] }}
                    onClick={() => onQuickView(product)}
                  >
                    {/* Card Image Section */}
                    <div className="featured-card-image-wrapper">
                      <div className="featured-card-image-gradient" />
                      <LazyLoadImage
                        src={(product.image || '').replace(/[`]/g, '').trim() || cocktailImage}
                        alt={product.name}
                        className="featured-card-image"
                        effect="blur"
                      />
                      
                      {/* Badges Overlay */}
                      <div className="featured-card-badges">
                        {product.isFeatured && (
                          <span className="featured-badge">
                            <FiAward size={14} />
                            Featured
                          </span>
                        )}
                        {product.origin && (
                          <span className={`origin-badge ${product.origin}`}>
                            {product.origin === 'imported' ? 'Imported' : 'Local'}
                          </span>
                        )}
                      </div>

                      {/* Quick View Overlay */}
                      <div className="featured-card-overlay">
                        <motion.button
                          className="featured-quick-view"
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={(e) => {
                            e.stopPropagation();
                            onQuickView(product);
                          }}
                          aria-label={`Quick view ${product.name}`}
                        >
                          <FiInfo size={20} />
                          Quick View
                        </motion.button>
                      </div>
                    </div>

                    {/* Card Content Section */}
                    <div className="featured-card-content">
                      {/* Chips Row */}
                      {chips.length > 0 && (
                        <div className="featured-card-chips">
                          {chips.slice(0, 2).map((chip, i) => (
                            <span key={i} className="featured-chip">{chip}</span>
                          ))}
                        </div>
                      )}

                      {/* Product Title */}
                      <h3 className="featured-card-title">{product.name}</h3>

                      {/* Rating */}
                      <button 
                        className="featured-card-rating"
                        onClick={(e) => {
                          e.stopPropagation();
                          openRatingModal(product);
                        }}
                        aria-label={`Rating ${r.avg} out of 5, ${r.count} reviews`}
                      >
                        <div className="rating-stars">
                          {Array.from({ length: 5 }).map((_, i) => (
                            <span key={i} className={i < Math.round(r.avg) ? 'filled' : ''}>
                              {i < Math.round(r.avg) ? '★' : '☆'}
                            </span>
                          ))}
                        </div>
                        <span className="rating-text">
                          {r.avg.toFixed(1)}
                          {r.count > 0 && <span className="rating-count">({r.count})</span>}
                        </span>
                      </button>

                      {/* Description */}
                      <p className="featured-card-description">
                        {product.description ? 
                          (product.description.length > 80 ? 
                            `${product.description.slice(0, 80).trim()}...` : 
                            product.description
                          ) : 
                          'Premium selection curated for you'
                        }
                      </p>

                      {/* Measurement */}
                      {product.measurement && (
                        <div className="featured-card-measurement">
                          <FiShoppingCart size={14} />
                          <span>{formatMeasurement(product.measurement)}</span>
                        </div>
                      )}

                      {/* Price and CTA */}
                      <div className="featured-card-footer">
                        <div className="featured-card-price">
                          {formatPrice(product.price)}
                        </div>
                        <motion.button
                          className="featured-add-to-cart"
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={(e) => {
                            e.stopPropagation();
                            navigate(`/shop?product=${product._id}&modal=1`);
                          }}
                          aria-label={`Add ${product.name} to cart`}
                        >
                          <TbShoppingCartPlus size={20} />
                          Add to Cart
                        </motion.button>
                      </div>
                    </div>
                  </motion.div>
                );
              })
            )}
          </motion.div>

          {/* View All Button */}
          <motion.div
            className="featured-view-all"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.3 }}
          >
            <motion.button
              className="featured-view-all-button"
              whileHover={{ scale: 1.05, boxShadow: '0 10px 40px rgba(212, 175, 55, 0.3)' }}
              whileTap={{ scale: 0.98 }}
              onClick={() => navigate('/shop')}
              aria-label="View all products"
            >
              <span>Explore All Products</span>
              <IoIosArrowForward size={20} />
            </motion.button>
          </motion.div>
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


      {/* Premium Whiskey Section */}
      <section className="liquor-section whiskey-section">
        <div className="liquor-bg" style={{ backgroundImage: `url('https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80')` }}></div>
        <div className="liquor-overlay"></div>
        <div className="container">
          <motion.div className="liquor-content" initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger}>
            <motion.div className="liquor-text" variants={fadeUp}>
              <h2 className="liquor-title">Premium Whiskey Collection</h2>
              <p className="liquor-description">Discover the finest whiskies from Scotland, Ireland, and beyond. Aged to perfection in oak barrels, each sip tells a story of tradition and craftsmanship available right here in the Philippines.</p>
              <motion.button 
                className="liquor-button" 
                whileHover={{ scale: 1.03 }} 
                whileTap={{ scale: 0.98 }} 
                onClick={() => setCategoryModal({
                  isOpen: true,
                  categoryName: 'Premium Whiskey Collection',
                  searchTerms: ['whiskey', 'premium']
                })}
              >
                Explore Whiskies
              </motion.button>
            </motion.div>
            <motion.div 
              className="liquor-image" 
              variants={fadeUp}
              whileInView={{ 
                rotate: [0, -2, 2, 0],
                scale: [1, 1.05, 1],
                transition: { duration: 3, repeat: Infinity, ease: "easeInOut" }
              }}
              viewport={{ once: true }}
            >
              <motion.img 
                src={whiskeyLanding} 
                alt="Premium Whiskey Bottle" 
                className="bottle-image"
                style={{ y: useTransform(useScroll().scrollYProgress, [0, 1], [0, -50]) }}
              />
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Luxurious Vodka Section */}
      <section className="liquor-section vodka-section">
        <div className="liquor-bg" style={{ backgroundImage: `url('https://images.unsplash.com/photo-1551538827-9c037cb4f32a?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80')` }}></div>
        <div className="liquor-overlay"></div>
        <div className="container">
          <motion.div className="liquor-content reverse" initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger}>
            <motion.div className="liquor-image" variants={fadeUp}>
              <motion.img 
                src={vodkaLanding} 
                alt="Luxurious Vodka Bottle" 
                className="bottle-image"
                whileInView={{ 
                  rotate: [0, 3, -3, 0],
                  scale: [1, 1.08, 1],
                  transition: { duration: 4, repeat: Infinity, ease: "easeInOut", delay: 0.5 }
                }}
                viewport={{ once: true }}
                style={{ y: useTransform(useScroll().scrollYProgress, [0, 1], [0, -30]) }}
              />
            </motion.div>
            <motion.div className="liquor-text" variants={fadeUp}>
              <h2 className="liquor-title">Luxurious Vodka Selection</h2>
              <p className="liquor-description">Experience the purity and elegance of premium vodkas. Distilled multiple times for exceptional smoothness, perfect for cocktails or sipping neat in the vibrant Philippine nightlife scene.</p>
              <motion.button 
                className="liquor-button" 
                whileHover={{ scale: 1.03 }} 
                whileTap={{ scale: 0.98 }} 
                onClick={() => setCategoryModal({
                  isOpen: true,
                  categoryName: 'Luxurious Vodka Selection',
                  searchTerms: ['vodka', 'premium']
                })}
              >
                Discover Vodkas
              </motion.button>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Classic Wine Section */}
      <section className="liquor-section wine-section">
        <div className="liquor-bg" style={{ backgroundImage: `url('https://images.unsplash.com/photo-1506905925346-21bda4d32df4?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80')` }}></div>
        <div className="liquor-overlay"></div>
        <div className="container">
          <motion.div className="liquor-content" initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger}>
            <motion.div className="liquor-text" variants={fadeUp}>
              <h2 className="liquor-title">Classic Wines of Distinction</h2>
              <p className="liquor-description">From the vineyards of France, Italy, and Spain to your table in the Philippines. Red, white, and rosé wines that complement Filipino cuisine and create unforgettable dining experiences.</p>
              <motion.button 
                className="liquor-button" 
                whileHover={{ scale: 1.03 }} 
                whileTap={{ scale: 0.98 }} 
                onClick={() => setCategoryModal({
                  isOpen: true,
                  categoryName: 'Classic Wines of Distinction',
                  searchTerms: ['wine', 'premium']
                })}
              >
                Browse Wines
              </motion.button>
            </motion.div>
            <motion.div 
              className="liquor-image" 
              variants={fadeUp}
              whileInView={{ 
                rotate: [0, -1, 1, 0],
                scale: [1, 1.03, 1],
                transition: { duration: 5, repeat: Infinity, ease: "easeInOut", delay: 1 }
              }}
              viewport={{ once: true }}
            >
              <motion.img 
                src={wineLanding} 
                alt="Classic Wine Bottle" 
                className="bottle-image"
                style={{ y: useTransform(useScroll().scrollYProgress, [0, 1], [0, -40]) }}
              />
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Exotic Rum Section */}
      <section className="liquor-section rum-section">
        <div className="liquor-bg" style={{ backgroundImage: `url('https://images.unsplash.com/photo-1544145945-f90425340c7e?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80')` }}></div>
        <div className="liquor-overlay"></div>
        <div className="container">
          <motion.div className="liquor-content reverse" initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger}>
            <motion.div className="liquor-image" variants={fadeUp}>
              <motion.img 
                src={rumLanding} 
                alt="Exotic Rum Bottle" 
                className="bottle-image"
                whileInView={{ 
                  rotate: [0, 2, -2, 0],
                  scale: [1, 1.06, 1],
                  transition: { duration: 3.5, repeat: Infinity, ease: "easeInOut", delay: 0.8 }
                }}
                viewport={{ once: true }}
                style={{ y: useTransform(useScroll().scrollYProgress, [0, 1], [0, -35]) }}
              />
            </motion.div>
            <motion.div className="liquor-text" variants={fadeUp}>
              <h2 className="liquor-title">Exotic Rum Adventures</h2>
              <p className="liquor-description">Journey through the Caribbean and beyond with our collection of aged rums. From light and crisp to dark and robust, find the perfect rum for tropical evenings in the Philippines.</p>
              <motion.button 
                className="liquor-button" 
                whileHover={{ scale: 1.03 }} 
                whileTap={{ scale: 0.98 }} 
                onClick={() => setCategoryModal({
                  isOpen: true,
                  categoryName: 'Exotic Rum Adventures',
                  searchTerms: ['rum', 'premium']
                })}
              >
                Explore Rums
              </motion.button>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Herbal Gin Section */}
      <section className="liquor-section gin-section">
        <div className="liquor-bg" style={{ backgroundImage: `url('https://images.unsplash.com/photo-1558642891-54be33d52b1d?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80')` }}></div>
        <div className="liquor-overlay"></div>
        <div className="container">
          <motion.div className="liquor-content" initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger}>
            <motion.div className="liquor-text" variants={fadeUp}>
              <h2 className="liquor-title">Artisanal Gin Creations</h2>
              <p className="liquor-description">Botanical masterpieces crafted with juniper, citrus, and exotic herbs. Discover gins that capture the essence of nature, perfect for sophisticated cocktails in Manila's vibrant scene.</p>
              <motion.button 
                className="liquor-button" 
                whileHover={{ scale: 1.03 }} 
                whileTap={{ scale: 0.98 }} 
                onClick={() => setCategoryModal({
                  isOpen: true,
                  categoryName: 'Artisanal Gin Creations',
                  searchTerms: ['gin', 'premium']
                })}
              >
                Find Gins
              </motion.button>
            </motion.div>
            <motion.div 
              className="liquor-image" 
              variants={fadeUp}
              whileInView={{ 
                rotate: [0, -3, 3, 0],
                scale: [1, 1.07, 1],
                transition: { duration: 4.5, repeat: Infinity, ease: "easeInOut", delay: 1.2 }
              }}
              viewport={{ once: true }}
            >
              <motion.img 
                src={ginLanding} 
                alt="Herbal Gin Bottle" 
                className="bottle-image"
                style={{ y: useTransform(useScroll().scrollYProgress, [0, 1], [0, -45]) }}
              />
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Why Choose DrinkAll Section */}
      <section id="services" className="features-section">
        <div className="container">
          <motion.div 
            className="section-header" 
            initial="hidden" 
            whileInView="visible" 
            viewport={{ once: true }} 
            variants={stagger}
          >
            <motion.h2 className="section-title" variants={fadeUp}>Why Choose DrinkAll?</motion.h2>
            <motion.p className="section-description" variants={fadeUp}>Your trusted partner for premium liquors and exceptional service across the Philippines</motion.p>
          </motion.div>
          <motion.div 
            className="features-grid" 
            initial="hidden" 
            whileInView="visible" 
            viewport={{ once: true }} 
            variants={stagger}
          >
            <motion.div
              className="feature-card glass-card"
              variants={fadeUp}
              whileHover={{ y: -6 }}
              role="button"
              tabIndex={0}
              // onClick={() => openFeatureInfo('Premium Selection', 'Curated collection of whiskies, vodkas, wines, rums, and gins from around the world', <FiAward />)}
              //onKeyDown={(e) => { if (e.key === 'Enter') openFeatureInfo('Premium Selection', 'Curated collection of whiskies, vodkas, wines, rums, and gins from around the world', <FiAward />); }}
            >
              <div className="feature-icon"><FiAward /></div>
              <h3 className="feature-title">Premium Selection</h3>
              <p className="feature-description">Curated collection of whiskies, vodkas, wines, rums, and gins from around the world</p>
            </motion.div>
            <motion.div
              className="feature-card glass-card"
              variants={fadeUp}
              whileHover={{ y: -6 }}
              role="button"
              tabIndex={0}
              // onClick={() => openFeatureInfo('Nationwide Delivery', 'Fast and reliable delivery to all major cities and provinces in the Philippines', <FiTruck />)}
              //onKeyDown={(e) => { if (e.key === 'Enter') openFeatureInfo('Nationwide Delivery', 'Fast and reliable delivery to all major cities and provinces in the Philippines', <FiTruck />); }}
            >
              <div className="feature-icon"><FiTruck /></div>
              <h3 className="feature-title">Nationwide Delivery</h3>
              <p className="feature-description">Fast and reliable delivery to all major cities and provinces in the Philippines</p>
            </motion.div>
            <motion.div
              className="feature-card glass-card"
              variants={fadeUp}
              whileHover={{ y: -6 }}
              role="button"
              tabIndex={0}
              //onClick={() => openFeatureInfo('Authentic Products', '100% genuine products with certificates of authenticity and proper documentation', <FiShield />)}
              //onKeyDown={(e) => { if (e.key === 'Enter') openFeatureInfo('Authentic Products', '100% genuine products with certificates of authenticity and proper documentation', <FiShield />); }}
            >
              <div className="feature-icon"><FiShield /></div>
              <h3 className="feature-title">Authentic Products</h3>
              <p className="feature-description">100% genuine products with certificates of authenticity and proper documentation</p>
            </motion.div>
            <motion.div
              className="feature-card glass-card"
              variants={fadeUp}
              whileHover={{ y: -6 }}
              role="button"
              tabIndex={0}
              //onClick={() => openFeatureInfo('Expert Guidance', 'Personalized recommendations from spirits experts to match your preferences', <FiHeadphones />)}
              //onKeyDown={(e) => { if (e.key === 'Enter') openFeatureInfo('Expert Guidance', 'Personalized recommendations from spirits experts to match your preferences', <FiHeadphones />); }}
            >
              <div className="feature-icon"><FiHeadphones /></div>
              <h3 className="feature-title">Expert Guidance</h3>
              <p className="feature-description">Personalized recommendations from spirits experts to match your preferences</p>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Global Footer */}
      <GlobalFooter />

      {/* Liquor Category Modal */}
      {categoryModal && (
        <LiquorCategoryModal
          isOpen={categoryModal.isOpen}
          onClose={() => setCategoryModal(null)}
          categoryName={categoryModal.categoryName}
          searchTerms={categoryModal.searchTerms}
          products={allProducts.map(p => normalizeProduct(p)) as any}
        />
      )}
    </div>
  );
};

export default LandingPage;