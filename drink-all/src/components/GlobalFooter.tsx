import React, { useState } from 'react';
import { LazyLoadImage } from 'react-lazy-load-image-component';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FiFacebook,
  FiInstagram,
  FiTwitter,
  FiYoutube,
  FiMail,
  FiPhone,
  FiMapPin,
  FiArrowUp,
  FiCreditCard,
  FiShield,
  FiAward,
  FiTruck,
  FiHeadphones
} from 'react-icons/fi';
import { FaCcVisa, FaCcMastercard, FaCcAmex, FaCcPaypal, FaCcApplePay } from 'react-icons/fa';
import logo from '../assets/images/DrinkAllLogo.png';
import './components.css';

const GlobalFooter: React.FC = () => {
  const [email, setEmail] = useState('');
  const [isSubscribed, setIsSubscribed] = useState(false);

  const fadeUp = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 }
  };

  const stagger = {
    hidden: {},
    visible: { transition: { staggerChildren: 0.1 } }
  };

  const handleNewsletterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (email) {
      setIsSubscribed(true);
      setTimeout(() => setIsSubscribed(false), 3000);
      setEmail('');
    }
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <motion.footer
      className="global-footer"
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      viewport={{ once: true }}
    >
      {/* Newsletter Section */}
      <motion.div
        className="footer-newsletter"
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true }}
        variants={stagger}
      >
        <div className="container">
          <motion.div className="newsletter-content" variants={fadeUp}>
            <div className="newsletter-icon">
              <FiMail className="newsletter-main-icon" />
            </div>
            <div className="newsletter-text">
              <h3 className="newsletter-title">Stay Updated with Premium Spirits</h3>
              <p className="newsletter-subtitle">
                Get exclusive access to new arrivals, tasting events, and special offers
              </p>
            </div>
            <form className="newsletter-form" onSubmit={handleNewsletterSubmit}>
              <div className="newsletter-input-group">
                <input
                  type="email"
                  placeholder="Enter your email address"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
                <motion.button
                  type="submit"
                  className="newsletter-submit"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  disabled={isSubscribed}
                >
                  {isSubscribed ? 'Subscribed!' : 'Subscribe'}
                </motion.button>
              </div>
              <AnimatePresence>
                {isSubscribed && (
                  <motion.div
                    className="subscription-success"
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                  >
                    <FiAward className="success-icon" />
                    <span>Thank you for subscribing!</span>
                  </motion.div>
                )}
              </AnimatePresence>
            </form>
          </motion.div>
        </div>
      </motion.div>

      {/* Main Footer Content */}
      <div className="container">
        <motion.div
          className="footer-main"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          variants={stagger}
        >
          {/* Brand Column */}
          <motion.div className="footer-brand-column" variants={fadeUp}>
            <LazyLoadImage
              src={logo}
              alt="DrinkAll Logo"
              className="footer-logo"
              effect="blur"
            />
            <p className="brand-description">
              Your premier destination for premium spirits, curated with passion and expertise.
              Discover exceptional liquors from around the world.
            </p>
            <div className="brand-contact">
              <div className="contact-item">
                <FiPhone className="contact-icon" />
                <span>+63 (2) 123-4567</span>
              </div>
              <div className="contact-item">
                <FiMail className="contact-icon" />
                <span>hello@drinkall.ph</span>
              </div>
              <div className="contact-item">
                <FiMapPin className="contact-icon" />
                <span>Makati City, Philippines</span>
              </div>
            </div>
            <div className="brand-certifications">
              <div className="cert-badge">
                <FiShield className="cert-icon" />
                <span>Licensed Importer</span>
              </div>
              <div className="cert-badge">
                <FiAward className="cert-icon" />
                <span>Premium Quality</span>
              </div>
            </div>
          </motion.div>

          {/* Shop Links */}
          <motion.div className="footer-column" variants={fadeUp}>
            <h4 className="footer-column-title">Shop</h4>
            <ul className="footer-link-list">
              <li><a href="/shop" className="footer-link">All Products</a></li>
              <li><a href="/shop?category=whiskey" className="footer-link">Whiskey Collection</a></li>
              <li><a href="/shop?category=vodka" className="footer-link">Premium Vodka</a></li>
              <li><a href="/shop?category=wine" className="footer-link">Fine Wines</a></li>
              <li><a href="/shop?category=rum" className="footer-link">Aged Rum</a></li>
              <li><a href="/shop?category=gin" className="footer-link">Artisanal Gin</a></li>
              <li><a href="/shop?featured=true" className="footer-link">Featured Products</a></li>
            </ul>
          </motion.div>

          {/* Customer Service */}
          <motion.div className="footer-column" variants={fadeUp}>
            <h4 className="footer-column-title">Customer Service</h4>
            <ul className="footer-link-list">
              <li><a href="/help" className="footer-link">Help Center</a></li>
              <li><a href="/shipping" className="footer-link">Shipping & Delivery</a></li>
              <li><a href="/returns" className="footer-link">Returns & Exchanges</a></li>
              <li><a href="/size-guide" className="footer-link">Size Guide</a></li>
              <li><a href="/track-order" className="footer-link">Track Your Order</a></li>
              <li><a href="/contact" className="footer-link">Contact Us</a></li>
              <li><a href="/faq" className="footer-link">FAQ</a></li>
            </ul>
          </motion.div>

          {/* Company & Legal */}
          <motion.div className="footer-column" variants={fadeUp}>
            <h4 className="footer-column-title">Company</h4>
            <ul className="footer-link-list">
              <li><a href="/about" className="footer-link">About DrinkAll</a></li>
              <li><a href="/careers" className="footer-link">Careers</a></li>
              <li><a href="/press" className="footer-link">Press & Media</a></li>
              <li><a href="/investors" className="footer-link">Investor Relations</a></li>
              <li><a href="/sustainability" className="footer-link">Sustainability</a></li>
              <li><a href="/privacy" className="footer-link">Privacy Policy</a></li>
              <li><a href="/terms" className="footer-link">Terms of Service</a></li>
            </ul>
          </motion.div>

          {/* Connect & Social */}
          <motion.div className="footer-column" variants={fadeUp}>
            <h4 className="footer-column-title">Connect With Us</h4>
            <p className="social-description">
              Follow us for the latest in premium spirits, exclusive tastings, and behind-the-scenes content.
            </p>
            <div className="footer-social">
              <motion.a
                href="#"
                className="social-link facebook"
                aria-label="Follow us on Facebook"
                whileHover={{ scale: 1.1, y: -2 }}
                whileTap={{ scale: 0.95 }}
              >
                <FiFacebook className="social-icon" />
              </motion.a>
              <motion.a
                href="#"
                className="social-link instagram"
                aria-label="Follow us on Instagram"
                whileHover={{ scale: 1.1, y: -2 }}
                whileTap={{ scale: 0.95 }}
              >
                <FiInstagram className="social-icon" />
              </motion.a>
              <motion.a
                href="#"
                className="social-link twitter"
                aria-label="Follow us on Twitter"
                whileHover={{ scale: 1.1, y: -2 }}
                whileTap={{ scale: 0.95 }}
              >
                <FiTwitter className="social-icon" />
              </motion.a>
              <motion.a
                href="#"
                className="social-link youtube"
                aria-label="Subscribe to our YouTube channel"
                whileHover={{ scale: 1.1, y: -2 }}
                whileTap={{ scale: 0.95 }}
              >
                <FiYoutube className="social-icon" />
              </motion.a>
            </div>

            {/* Trust Badges */}
            <div className="trust-badges">
              <div className="trust-item">
                <FiTruck className="trust-icon" />
                <span>Free Shipping</span>
              </div>
              <div className="trust-item">
                <FiShield className="trust-icon" />
                <span>Secure Payment</span>
              </div>
              <div className="trust-item">
                <FiHeadphones className="trust-icon" />
                <span>24/7 Support</span>
              </div>
            </div>
          </motion.div>
        </motion.div>

        {/* Payment Methods */}
        <motion.div
          className="footer-payment"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          variants={fadeUp}
        >
          <h5 className="payment-title">Accepted Payment Methods</h5>
          <div className="payment-methods">
            <FaCcVisa className="payment-icon" />
            <FaCcMastercard className="payment-icon" />
            <FaCcAmex className="payment-icon" />
            <FaCcPaypal className="payment-icon" />
            <FaCcApplePay className="payment-icon" />
            <FiCreditCard className="payment-icon generic" />
          </div>
        </motion.div>

        {/* Footer Bottom */}
        <motion.div
          className="footer-bottom"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          variants={fadeUp}
        >
          <div className="footer-bottom-content">
            <p className="footer-copyright">
              © {new Date().getFullYear()} DrinkAll Philippines. All rights reserved.
            </p>
            <div className="footer-bottom-links">
              <a href="/accessibility" className="footer-bottom-link">Accessibility</a>
              <a href="/cookies" className="footer-bottom-link">Cookie Policy</a>
              <a href="/sitemap" className="footer-bottom-link">Sitemap</a>
            </div>
          </div>

          {/* Back to Top Button */}
          <motion.button
            className="back-to-top"
            onClick={scrollToTop}
            aria-label="Back to top"
            whileHover={{ scale: 1.1, y: -2 }}
            whileTap={{ scale: 0.9 }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1 }}
          >
            <FiArrowUp className="back-to-top-icon" />
          </motion.button>
        </motion.div>
      </div>

      {/* Decorative Elements */}
      <div className="footer-decoration">
        <div className="decoration-orb orb-1"></div>
        <div className="decoration-orb orb-2"></div>
        <div className="decoration-orb orb-3"></div>
      </div>
    </motion.footer>
  );
};

export default GlobalFooter;