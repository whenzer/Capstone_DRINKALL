import { LazyLoadImage } from 'react-lazy-load-image-component';
import { motion } from 'framer-motion';
import { FiFacebook, FiInstagram, FiTwitter } from 'react-icons/fi';
import logo from '../assets/images/DrinkAllLogo.png';
import './components.css';

const GlobalFooter: React.FC = () => {
  const fadeUp = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 }
  };
  const stagger = {
    hidden: {},
    visible: { transition: { staggerChildren: 0.1 } }
  };

  return (
    <motion.footer className="global-footer" initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }}>
      <div className="container">
        <motion.div className="footer-content" variants={stagger} initial="hidden" whileInView="visible" viewport={{ once: true }}>
          <motion.div className="footer-column" variants={fadeUp}>
            <LazyLoadImage 
              src={logo} 
              alt="DrinkAll Logo" 
              className="footer-logo" 
              effect="blur"
            />
          </motion.div>
          
          <motion.div className="footer-column" variants={fadeUp}>
            <h4 className="footer-column-title">Shop</h4>
            <ul className="footer-link-list">
              <li><a href="/shop" className="footer-link" aria-label="View All Products">All Products</a></li>
              <li><a href="#" className="footer-link" aria-label="View New Arrivals">New Arrivals</a></li>
              <li><a href="#" className="footer-link" aria-label="View Best Sellers">Best Sellers</a></li>
              <li><a href="#" className="footer-link" aria-label="View Deals">Deals</a></li>
            </ul>
          </motion.div>
          
          <motion.div className="footer-column" variants={fadeUp}>
            <h4 className="footer-column-title">Company</h4>
            <ul className="footer-link-list">
              <li><a href="#" className="footer-link" aria-label="About Us">About Us</a></li>
              <li><a href="#" className="footer-link" aria-label="Careers">Careers</a></li>
              <li><a href="#" className="footer-link" aria-label="Contact Us">Contact Us</a></li>
              <li><a href="#" className="footer-link" aria-label="Terms & Conditions">Terms & Conditions</a></li>
            </ul>
          </motion.div>
          
          <motion.div className="footer-column" variants={fadeUp}>
            <h4 className="footer-column-title">Support</h4>
            <ul className="footer-link-list">
              <li><a href="#" className="footer-link" aria-label="FAQ">FAQ</a></li>
              <li><a href="#" className="footer-link" aria-label="Shipping & Returns">Shipping & Returns</a></li>
              <li><a href="#" className="footer-link" aria-label="Privacy Policy">Privacy Policy</a></li>
              <li><a href="#" className="footer-link" aria-label="Track Order">Track Order</a></li>
            </ul>
          </motion.div>
          
          <motion.div className="footer-column" variants={fadeUp}>
            <h4 className="footer-column-title">Connect</h4>
            <div className="footer-social">
              <motion.a href="#" className="social-link" aria-label="Facebook" whileHover={{ scale: 1.08 }} whileTap={{ scale: 0.96 }}>
                <FiFacebook className="social-icon" />
              </motion.a>
              <motion.a href="#" className="social-link" aria-label="Instagram" whileHover={{ scale: 1.08 }} whileTap={{ scale: 0.96 }}>
                <FiInstagram className="social-icon" />
              </motion.a>
              <motion.a href="#" className="social-link" aria-label="Twitter" whileHover={{ scale: 1.08 }} whileTap={{ scale: 0.96 }}>
                <FiTwitter className="social-icon" />
              </motion.a>
            </div>
          </motion.div>
        </motion.div>
        
        <motion.div className="footer-bottom" variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }}>
          <p className="footer-copyright">© {new Date().getFullYear()} DrinkAll. All rights reserved.</p>
        </motion.div>
      </div>
    </motion.footer>
  );
};

export default GlobalFooter;