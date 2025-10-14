import { useState, useEffect, useRef } from 'react';
import { motion, useScroll, useTransform, useSpring } from 'framer-motion';
import { LazyLoadImage } from 'react-lazy-load-image-component';
import 'react-lazy-load-image-component/src/effects/blur.css';
import { FiShoppingCart, FiEye, FiSend, FiTruck, FiAward, FiShield, FiHeadphones } from 'react-icons/fi';
import '../styles/landingPage.css';
import GlobalHeader from '../components/GlobalHeader';
import GlobalFooter from '../components/GlobalFooter';
import heroBar from '../assets/images/HeroBannerBG.jpg';
import cocktailImage from '../assets/images/cocktails.jpg';
import blackLabelImage from '../assets/images/BlackLabel.jpg';
import jagermeisterImage from '../assets/images/jagermeister.jpg';
import blueLabelImage from '../assets/images/BlueLabel.jpg';

interface Product {
  id: number;
  name: string;
  price: number;
  image: string;
  description: string;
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

  // Sample featured products
  const featuredProducts: Product[] = [
    {
      id: 1,
      name: 'Premium Black Label',
      price: 49.99,
      image: blackLabelImage,
      description: 'Our flagship premium blend with rich flavor notes'
    },
    {
      id: 2,
      name: 'Signature Blue Label',
      price: 59.99,
      image: blueLabelImage,
      description: 'Smooth and refined with a unique character'
    },
    {
      id: 3,
      name: 'Classic Jagermeister',
      price: 39.99,
      image: jagermeisterImage,
      description: 'Traditional herbal liqueur with complex taste'
    },
    {
      id: 4,
      name: 'Craft Cocktail Set',
      price: 29.99,
      image: cocktailImage,
      description: 'Perfect for creating professional cocktails at home'
    }
  ];

  // Sample testimonials
  const testimonials: Testimonial[] = [
    {
      id: 1,
      name: 'Sarah Johnson',
      role: 'Cocktail Enthusiast',
      content: 'The quality of products here is unmatched. I love how easy it is to find everything I need for my home bar.',
      avatar: 'https://randomuser.me/api/portraits/women/44.jpg'
    },
    {
      id: 2,
      name: 'Michael Chen',
      role: 'Professional Bartender',
      content: 'As a bartender, I rely on DrinkAll for consistent quality and excellent customer service. Highly recommended!',
      avatar: 'https://randomuser.me/api/portraits/men/32.jpg'
    },
    {
      id: 3,
      name: 'Emily Rodriguez',
      role: 'Home Entertainer',
      content: 'The selection is incredible and the delivery is always on time. My parties have never been better!',
      avatar: 'https://randomuser.me/api/portraits/women/68.jpg'
    }
  ];

  // Calculate countdown timer
  useEffect(() => {
    const calculateCountdown = () => {
      const endDate = new Date();
      endDate.setDate(endDate.getDate() + 7); // 7 days from now
      const difference = endDate.getTime() - new Date().getTime();
      
      if (difference > 0) {
        setCountdown({
          days: Math.floor(difference / (1000 * 60 * 60 * 24)),
          hours: Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
          minutes: Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60)),
          seconds: Math.floor((difference % (1000 * 60)) / 1000)
        });
      }
    };

    const timer = setInterval(calculateCountdown, 1000);
    calculateCountdown();

    return () => clearInterval(timer);
  }, []);

  // Simulated initial loading state for skeletons
  useEffect(() => {
    const t = setTimeout(() => setIsLoading(false), 700);
    return () => clearTimeout(t);
  }, []);

  // Framer Motion variants
  const fadeUp = {
    hidden: { opacity: 0, y: 24 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: 'easeOut' } }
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

  // Toggle mobile menu
  const toggleMobileMenu = () => {
    setMobileMenuOpen(!mobileMenuOpen);
  };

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
              Premium selection, expertly curated, delivered to your door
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
            <motion.p className="section-description" variants={fadeUp}>Discover our handpicked selection of premium beverages</motion.p>
          </motion.div>
          <motion.div
            className="products-grid"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={stagger}
            style={{ y: productsYSpring, willChange: 'transform' }}
          >
            {isLoading
              ? Array.from({ length: 4 }).map((_, i) => (
                  <div key={`skeleton-${i}`} className="product-card skeleton-card" aria-hidden="true">
                    <div className="skeleton-image shimmer" />
                    <div className="product-info">
                      <div className="skeleton-line shimmer" style={{ width: '70%' }} />
                      <div className="skeleton-line shimmer" style={{ width: '90%' }} />
                      <div className="skeleton-line shimmer" style={{ width: '40%' }} />
                      <div className="skeleton-button shimmer" />
                    </div>
                  </div>
                ))
              : featuredProducts.map((product) => (
                  <motion.div key={product.id} className="product-card hover-lift" variants={fadeUp} whileHover={{ scale: 1.02 }}>
                    <div className="product-image-container">
                      <LazyLoadImage src={product.image} alt={product.name} className="product-image" effect="blur" />
                      <div className="product-overlay">
                        <button className="quick-view-button" aria-label={`Quick view ${product.name}`}>
                          <FiEye style={{ marginRight: 6 }} /> Quick View
                        </button>
                      </div>
                    </div>
                    <div className="product-info">
                      <h3 className="product-name">{product.name}</h3>
                      <p className="product-description">{product.description}</p>
                      <div className="product-price">${product.price.toFixed(2)}</div>
                      <button className="add-to-cart-button" aria-label={`Add ${product.name} to cart`}>
                        <FiShoppingCart style={{ marginRight: 6 }} /> Add to Cart
                      </button>
                    </div>
                  </motion.div>
                ))}
          </motion.div>
          <div className="view-all-container">
            <motion.button className="view-all-button" aria-label="View all products" whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.98 }} onClick={() => document.getElementById('products')?.scrollIntoView({ behavior: 'smooth' })}>
              View All Products
            </motion.button>
          </div>
        </div>
      </section>

      {/* Promotions Section */}
      <section id="promotions" className="promotions-section">
        <div className="container">
          <motion.div className="promotion-banner" initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger}>
            <motion.div className="promotion-content" variants={fadeUp}>
              <h2 className="promotion-title">Limited Time Offer</h2>
              <p className="promotion-description">Get 20% off on all premium spirits this week only!</p>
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
              <motion.button className="promotion-button" aria-label="Shop the sale" whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.98 }} onClick={() => document.getElementById('products')?.scrollIntoView({ behavior: 'smooth' })}>
                Shop the Sale
              </motion.button>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Key Features Section */}
      <section id="services" className="features-section">
        <div className="container">
          <motion.div className="section-header" initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger}>
            <motion.h2 className="section-title" variants={fadeUp}>Why Choose DrinkAll</motion.h2>
            <motion.p className="section-description" variants={fadeUp}>Experience the best in beverage delivery and service</motion.p>
          </motion.div>
          <motion.div className="features-grid" initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger}>
            <motion.div className="feature-card glass-card" variants={fadeUp} whileHover={{ y: -6 }}>
              <div className="feature-icon"><FiTruck /></div>
              <h3 className="feature-title">Fast Delivery</h3>
              <p className="feature-description">Get your order delivered within 24 hours</p>
            </motion.div>
            <motion.div className="feature-card glass-card" variants={fadeUp} whileHover={{ y: -6 }}>
              <div className="feature-icon"><FiAward /></div>
              <h3 className="feature-title">Expert Curation</h3>
              <p className="feature-description">Our experts select only the finest products</p>
            </motion.div>
            <motion.div className="feature-card glass-card" variants={fadeUp} whileHover={{ y: -6 }}>
              <div className="feature-icon"><FiShield /></div>
              <h3 className="feature-title">Secure Payment</h3>
              <p className="feature-description">Encrypted and protected checkout every time</p>
            </motion.div>
            <motion.div className="feature-card glass-card" variants={fadeUp} whileHover={{ y: -6 }}>
              <div className="feature-icon"><FiHeadphones /></div>
              <h3 className="feature-title">Support</h3>
              <p className="feature-description">Friendly, responsive customer service</p>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section id="testimonials" className="testimonials-section">
        <div className="container">
          <motion.div className="section-header" initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger}>
            <motion.h2 className="section-title" variants={fadeUp}>What Our Customers Say</motion.h2>
            <motion.p className="section-description" variants={fadeUp}>Hear from people who love our products and services</motion.p>
          </motion.div>
          <motion.div className="testimonials-grid" initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger}>
            {testimonials.map(testimonial => (
              <motion.div key={testimonial.id} className="testimonial-card" variants={fadeUp}>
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
            <motion.h2 className="newsletter-title" variants={fadeUp}>Subscribe to Our Newsletter</motion.h2>
            <motion.p className="newsletter-description" variants={fadeUp}>Stay updated with the latest products and offers</motion.p>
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