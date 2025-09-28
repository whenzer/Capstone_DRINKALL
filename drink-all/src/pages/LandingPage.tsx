import { useState, useEffect } from 'react';
import { LazyLoadImage } from 'react-lazy-load-image-component';
import 'react-lazy-load-image-component/src/effects/blur.css';
import '../styles/landingPage.css';
import GlobalHeader from '../components/GlobalHeader';
import GlobalFooter from '../components/GlobalFooter';
import heroBar from '../assets/images/hero-bar.jpg';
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

  // Intersection Observer for animation on scroll
  useEffect(() => {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('animate-in');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1 });

    document.querySelectorAll('.animate-on-scroll').forEach(el => {
      observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  // Toggle mobile menu
  const toggleMobileMenu = () => {
    setMobileMenuOpen(!mobileMenuOpen);
  };

  return (
    <div className="landing-page">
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
        </div>
        <div className="hero-content-wrapper">
          <div className="hero-content">
            <h1 className="hero-title">Discover the Perfect Drink for Every Occasion</h1>
            <p className="hero-subtitle">Premium selection, expertly curated, delivered to your door</p>
            <div className="hero-cta">
              <button 
                className="primary-button" 
                aria-label="Shop Now" 
                onClick={() => document.getElementById('products')?.scrollIntoView({ behavior: 'smooth' })}
              >
                SHOP NOW
              </button>
              <button 
                className="secondary-button" 
                aria-label="Play Mini Game"
              >
                PLAY MINI GAME
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Products Section */}
      <section id="products" className="products-section">
        <div className="container">
          <div className="section-header animate-on-scroll">
            <h2 className="section-title">Featured Products</h2>
            <p className="section-description">Discover our handpicked selection of premium beverages</p>
          </div>
          <div className="products-grid">
            {featuredProducts.map(product => (
              <div key={product.id} className="product-card animate-on-scroll">
                <div className="product-image-container">
                  <LazyLoadImage 
                    src={product.image} 
                    alt={product.name} 
                    className="product-image" 
                    effect="blur"
                  />
                  <div className="product-overlay">
                    <button 
                      className="quick-view-button" 
                      aria-label={`Quick view ${product.name}`}
                    >
                      Quick View
                    </button>
                  </div>
                </div>
                <div className="product-info">
                  <h3 className="product-name">{product.name}</h3>
                  <p className="product-description">{product.description}</p>
                  <div className="product-price">${product.price.toFixed(2)}</div>
                  <button 
                    className="add-to-cart-button" 
                    aria-label={`Add ${product.name} to cart`}
                  >
                    Add to Cart
                  </button>
                </div>
              </div>
            ))}
          </div>
          <div className="view-all-container">
            <button 
              className="view-all-button" 
              aria-label="View all products"
              onClick={() => document.getElementById('products')?.scrollIntoView({ behavior: 'smooth' })}
            >
              View All Products
            </button>
          </div>
        </div>
      </section>

      {/* Promotions Section */}
      <section id="promotions" className="promotions-section">
        <div className="container">
          <div className="promotion-banner animate-on-scroll">
            <div className="promotion-content">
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
              <button 
                className="promotion-button" 
                aria-label="Shop the sale"
                onClick={() => document.getElementById('products')?.scrollIntoView({ behavior: 'smooth' })}
              >
                Shop the Sale
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Key Features Section */}
      <section id="services" className="features-section">
        <div className="container">
          <div className="section-header animate-on-scroll">
            <h2 className="section-title">Why Choose DrinkAll</h2>
            <p className="section-description">Experience the best in beverage delivery and service</p>
          </div>
          <div className="features-grid">
            <div className="feature-card animate-on-scroll">
              <div className="feature-icon">🚚</div>
              <h3 className="feature-title">Fast Delivery</h3>
              <p className="feature-description">Get your order delivered within 24 hours</p>
            </div>
            <div className="feature-card animate-on-scroll">
              <div className="feature-icon">🍸</div>
              <h3 className="feature-title">Expert Curation</h3>
              <p className="feature-description">Our team of experts selects only the finest products</p>
            </div>
            <div className="feature-card animate-on-scroll">
              <div className="feature-icon">💰</div>
              <h3 className="feature-title">Best Prices</h3>
              <p className="feature-description">Competitive pricing on all premium beverages</p>
            </div>
            <div className="feature-card animate-on-scroll">
              <div className="feature-icon">📋</div>
              <h3 className="feature-title">Easy Ordering</h3>
              <p className="feature-description">Simple and intuitive ordering process</p>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section id="testimonials" className="testimonials-section">
        <div className="container">
          <div className="section-header animate-on-scroll">
            <h2 className="section-title">What Our Customers Say</h2>
            <p className="section-description">Hear from people who love our products and services</p>
          </div>
          <div className="testimonials-grid">
            {testimonials.map(testimonial => (
              <div key={testimonial.id} className="testimonial-card animate-on-scroll">
                <div className="testimonial-content">
                  <div className="testimonial-text">"{testimonial.content}"</div>
                  <div className="testimonial-author">
                    <LazyLoadImage 
                      src={testimonial.avatar} 
                      alt={testimonial.name} 
                      className="testimonial-avatar" 
                      effect="blur"
                    />
                    <div className="author-info">
                      <div className="author-name">{testimonial.name}</div>
                      <div className="author-role">{testimonial.role}</div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Newsletter Section */}
      <section className="newsletter-section">
        <div className="container">
          <div className="newsletter-content animate-on-scroll">
            <h2 className="newsletter-title">Subscribe to Our Newsletter</h2>
            <p className="newsletter-description">Stay updated with the latest products and offers</p>
            <div className="newsletter-form">
              <input 
                type="email" 
                placeholder="Enter your email address" 
                aria-label="Email address"
              />
              <button className="subscribe-button" aria-label="Subscribe">Subscribe</button>
            </div>
          </div>
        </div>
      </section>

      {/* Global Footer */}
      <GlobalFooter />
    </div>
  );
};

export default LandingPage;