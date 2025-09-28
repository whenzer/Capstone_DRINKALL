import { LazyLoadImage } from 'react-lazy-load-image-component';
import logo from '../assets/images/DrinkAllLogo.png';
import './components.css';

const GlobalFooter: React.FC = () => {
  return (
    <footer className="global-footer">
      <div className="container">
        <div className="footer-content">
          <div className="footer-column">
            <LazyLoadImage 
              src={logo} 
              alt="DrinkAll Logo" 
              className="footer-logo" 
              effect="blur"
            />
          </div>
          
          <div className="footer-column">
            <h4 className="footer-column-title">Shop</h4>
            <ul className="footer-link-list">
              <li><a href="#" className="footer-link" aria-label="View All Products">All Products</a></li>
              <li><a href="#" className="footer-link" aria-label="View New Arrivals">New Arrivals</a></li>
              <li><a href="#" className="footer-link" aria-label="View Best Sellers">Best Sellers</a></li>
              <li><a href="#" className="footer-link" aria-label="View Deals">Deals</a></li>
            </ul>
          </div>
          
          <div className="footer-column">
            <h4 className="footer-column-title">Company</h4>
            <ul className="footer-link-list">
              <li><a href="#" className="footer-link" aria-label="About Us">About Us</a></li>
              <li><a href="#" className="footer-link" aria-label="Careers">Careers</a></li>
              <li><a href="#" className="footer-link" aria-label="Contact Us">Contact Us</a></li>
              <li><a href="#" className="footer-link" aria-label="Terms & Conditions">Terms & Conditions</a></li>
            </ul>
          </div>
          
          <div className="footer-column">
            <h4 className="footer-column-title">Support</h4>
            <ul className="footer-link-list">
              <li><a href="#" className="footer-link" aria-label="FAQ">FAQ</a></li>
              <li><a href="#" className="footer-link" aria-label="Shipping & Returns">Shipping & Returns</a></li>
              <li><a href="#" className="footer-link" aria-label="Privacy Policy">Privacy Policy</a></li>
              <li><a href="#" className="footer-link" aria-label="Track Order">Track Order</a></li>
            </ul>
          </div>
          
          <div className="footer-column">
            <h4 className="footer-column-title">Connect</h4>
            <div className="footer-social">
              <a href="#" className="social-link" aria-label="Facebook">
                <svg className="social-icon" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/>
                </svg>
              </a>
              <a href="#" className="social-link" aria-label="Instagram">
                <svg className="social-icon" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="2" y="2" width="20" height="20" rx="5" ry="5"/>
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/>
                  <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/>
                </svg>
              </a>
              <a href="#" className="social-link" aria-label="Twitter">
                <svg className="social-icon" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M23 3a10.9 10.9 0 0 1-3.14 1.53 4.48 4.48 0 0 0-7.86 3v1A10.66 10.66 0 0 1 3 4s-4 9 5 13a11.64 11.64 0 0 1-7 2c9 5 20 0 20-11.5a4.5 4.5 0 0 0-.08-.83A7.72 7.72 0 0 0 23 3z"/>
                </svg>
              </a>
            </div>
          </div>
        </div>
        
        <div className="footer-bottom">
          <p className="footer-copyright">© 2023 DrinkAll. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
};

export default GlobalFooter;