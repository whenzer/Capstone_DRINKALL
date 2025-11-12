import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { LazyLoadImage } from 'react-lazy-load-image-component';
// import { motion, AnimatePresence } from 'framer-motion';
import {motion} from 'framer-motion';
import {
  FiFacebook,
  FiYoutube,
  FiMail,
  FiPhone,
  FiMapPin,
  FiCreditCard,
  FiShield,
  FiAward,
  FiTruck,
  FiHeadphones
} from 'react-icons/fi';
import { FaCcVisa, FaCcMastercard, FaCcAmex } from 'react-icons/fa';
import logo from '../assets/images/DrinkAllLogo.png';
import TermsModal from './TermsModal';
import PrivacyModal from './PrivacyModal';
import FAQModal from './FAQModal';
import './components.css';

const GlobalFooter: React.FC = () => {
  // const [email, setEmail] = useState('');
  // const [isSubscribed, setIsSubscribed] = useState(false);
  const [isTermsOpen, setIsTermsOpen] = useState(false);
  const [isPrivacyOpen, setIsPrivacyOpen] = useState(false);
  const [isFAQOpen, setIsFAQOpen] = useState(false);

  const fadeUp = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 }
  };

  const stagger = {
    hidden: {},
    visible: { transition: { staggerChildren: 0.1 } }
  };

  // const handleNewsletterSubmit = (e: React.FormEvent) => {
  //   e.preventDefault();
  //   if (email) {
  //     setIsSubscribed(true);
  //     setTimeout(() => setIsSubscribed(false), 3000);
  //     setEmail('');
  //   }
  // };

  return (
    <motion.footer
      className="global-footer"
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      viewport={{ once: true }}
    >
      {/* Newsletter Section */}
      {/* <motion.div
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
      </motion.div> */}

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
                <a href="tel:+63291234567" className="contact-link">+63 (2) 9123-4567</a>
              </div>
              <div className="contact-item">
                <FiMail className="contact-icon" />
                <a href="mailto:drinkallwineandliquor@gmail.com" className="contact-link">drinkallwineandliquor@gmail.com</a>
              </div>
              <div className="contact-item">
                <FiMapPin className="contact-icon" />
                <span>Unit 12 Millennium Commercial Center Emilio Aguinaldo Highway Palico 3, Imus, Philippines</span>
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
          {/* <motion.div className="footer-column" variants={fadeUp}>
            <h4 className="footer-column-title">Shop</h4>
            <ul className="footer-link-list">
              <li><Link to="/shop" className="footer-link" onClick={() => window.scrollTo(0, 0)}>All Products</Link></li>
              <li><Link to="/shop?category=beer" className="footer-link" onClick={() => window.scrollTo(0, 0)}>Beer Collection</Link></li>
              <li><Link to="/shop?category=wine" className="footer-link" onClick={() => window.scrollTo(0, 0)}>Fine Wines</Link></li>
              <li><Link to="/shop?category=spirits" className="footer-link" onClick={() => window.scrollTo(0, 0)}>Premium Spirits</Link></li>
              <li><Link to="/shop?category=whiskey" className="footer-link" onClick={() => window.scrollTo(0, 0)}>Whiskey</Link></li>
              <li><Link to="/shop?category=vodka" className="footer-link" onClick={() => window.scrollTo(0, 0)}>Vodka</Link></li>
              <li><Link to="/cart" className="footer-link" onClick={() => window.scrollTo(0, 0)}>Shopping Cart</Link></li>
            </ul>
          </motion.div> */}

          {/* Customer Service */}
          <motion.div className="footer-column" variants={fadeUp}>
            <h4 className="footer-column-title">Customer Service</h4>
            <ul className="footer-link-list">
              <li><Link to="/purchases" className="footer-link" onClick={() => window.scrollTo(0, 0)}>My Orders</Link></li>
              <li><a href="mailto:drinkallwineandliquor@gmail.com" className="footer-link">Contact Support</a></li>
              {/* <li>
                <button 
                  onClick={() => setIsTermsOpen(true)} 
                  className="footer-link footer-link-button"
                >
                  Shipping & Delivery
                </button>
              </li> */}
              {/* <li>
                <button 
                  onClick={() => setIsTermsOpen(true)} 
                  className="footer-link footer-link-button"
                >
                  Returns & Refunds
                </button>
              </li> */}
              {/* <li><Link to="/cart" className="footer-link">Track Your Order</Link></li> */}
              <li><a href="tel:+63291234567" className="footer-link">Call Us</a></li>
              <li>
                <button 
                  onClick={() => setIsFAQOpen(true)} 
                  className="footer-link footer-link-button"
                >
                  FAQs
                </button>
              </li>
            </ul>
          </motion.div>

          {/* Company & Legal */}
          <motion.div className="footer-column" variants={fadeUp}>
            <h4 className="footer-column-title">Company</h4>
            <ul className="footer-link-list">
              <li><Link to="/blogs" className="footer-link" onClick={() => window.scrollTo(0, 0)}>Blog & Articles</Link></li>
              <li><Link to="/mini-game" className="footer-link" onClick={() => window.scrollTo(0, 0)}>Mini Game</Link></li>
              {/* <li>
                <a 
                  href="https://web.facebook.com/DrinkAllWineandLiquor" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="footer-link"
                >
                  About Us
                </a>
              </li> */}
              {/* <li>
                <a 
                  href="https://web.facebook.com/DrinkAllWineandLiquor" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="footer-link"
                >
                  Our Story
                </a>
              </li> */}
              <li>
                <button 
                  onClick={() => setIsPrivacyOpen(true)} 
                  className="footer-link footer-link-button"
                >
                  Privacy Policy
                </button>
              </li>
              <li>
                <button 
                  onClick={() => setIsTermsOpen(true)} 
                  className="footer-link footer-link-button"
                >
                  Terms & Conditions
                </button>
              </li>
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
                href="https://web.facebook.com/DrinkAllWineandLiquor"
                target="_blank"
                rel="noopener noreferrer"
                className="social-link facebook"
                aria-label="Follow us on Facebook"
                whileHover={{ scale: 1.1, y: -2 }}
                whileTap={{ scale: 0.95 }}
              >
                <FiFacebook className="social-icon" />
              </motion.a>
              {/* <motion.a
                href="https://www.instagram.com/drinkallwineandliquor/"
                target="_blank"
                rel="noopener noreferrer"
                className="social-link instagram"
                aria-label="Follow us on Instagram"
                whileHover={{ scale: 1.1, y: -2 }}
                whileTap={{ scale: 0.95 }}
              >
                <FiInstagram className="social-icon" />
              </motion.a> */}
              {/* <motion.a
                href="https://twitter.com/drinkallph"
                target="_blank"
                rel="noopener noreferrer"
                className="social-link twitter"
                aria-label="Follow us on Twitter"
                whileHover={{ scale: 1.1, y: -2 }}
                whileTap={{ scale: 0.95 }}
              >
                <FiTwitter className="social-icon" />
              </motion.a> */}
              <motion.a
                href="https://www.youtube.com/@supermarns_143"
                target="_blank"
                rel="noopener noreferrer"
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
                <span>Fast Shipping</span>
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
            <div className="payment-method-item">
              <FaCcVisa className="payment-icon" />
              <span className="payment-label">Visa</span>
            </div>
            <div className="payment-method-item">
              <FaCcMastercard className="payment-icon" />
              <span className="payment-label">Mastercard</span>
            </div>
            <div className="payment-method-item">
              <FaCcAmex className="payment-icon" />
              <span className="payment-label">AmEx</span>
            </div>
            <div className="payment-method-item cod-payment">
              <FiCreditCard className="payment-icon generic" />
              <span className="payment-label">Cash on Delivery</span>
            </div>
          </div>
          <p className="payment-subtitle">Pay securely with card via Stripe or Cash on Delivery</p>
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
              © {new Date().getFullYear()} DrinkAll Wine and Liquor. All rights reserved.
            </p>
            <div className="footer-bottom-links">
              {/* <button 
                onClick={() => setIsTermsOpen(true)} 
                className="footer-bottom-link"
              >
                Accessibility
              </button>
              <button 
                onClick={() => setIsTermsOpen(true)} 
                className="footer-bottom-link"
              >
                Cookie Policy
              </button> */}
              {/* <Link to="/terms" className="footer-bottom-link">Sitemap</Link> */}
            </div>
          </div>
        </motion.div>
      </div>

      {/* Decorative Elements */}
      <div className="footer-decoration">
        <div className="decoration-orb orb-1"></div>
        <div className="decoration-orb orb-2"></div>
        <div className="decoration-orb orb-3"></div>
      </div>

      {/* Terms & Conditions Modal */}
      <TermsModal
        isOpen={isTermsOpen}
        onClose={() => setIsTermsOpen(false)}
        showAcceptButton={false}
      />

      {/* Privacy Policy Modal */}
      <PrivacyModal
        isOpen={isPrivacyOpen}
        onClose={() => setIsPrivacyOpen(false)}
      />

      {/* FAQ Modal */}
      <FAQModal
        isOpen={isFAQOpen}
        onClose={() => setIsFAQOpen(false)}
      />
    </motion.footer>
  );
};

export default GlobalFooter;