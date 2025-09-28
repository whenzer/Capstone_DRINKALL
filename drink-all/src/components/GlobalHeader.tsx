import { useState } from 'react';
import { LazyLoadImage } from 'react-lazy-load-image-component';
import logo from '../assets/images/DrinkAllLogo.png';
import './components.css';

interface GlobalHeaderProps {
  onMenuToggle?: () => void;
}

const GlobalHeader: React.FC<GlobalHeaderProps> = ({ onMenuToggle }) => {
  const [isScrolled, setIsScrolled] = useState(false);

  // Handle scroll event to change header appearance
  window.addEventListener('scroll', () => {
    setIsScrolled(window.scrollY > 10);
  }, { passive: true });

  return (
    <header className={`global-header ${isScrolled ? 'scrolled' : ''}`}>
      <div className="container">
        <div className="header-content">
          <LazyLoadImage 
            src={logo} 
            alt="DrinkAll Logo" 
            className="header-logo" 
            effect="blur"
          />
          
          <nav className="header-nav">
            <ul className="nav-links">
              <li><a href="#products" className="nav-link">Products</a></li>
              <li><a href="#promotions" className="nav-link">Promotions</a></li>
              <li><a href="#services" className="nav-link">Services</a></li>
              <li><a href="#testimonials" className="nav-link">Testimonials</a></li>
            </ul>
          </nav>
          
          <div className="header-actions">
            <button className="sign-in-button">Sign In</button>
            <button 
              className="mobile-menu-button" 
              aria-label="Toggle Menu"
              onClick={onMenuToggle}
            >
              <span className="menu-icon"></span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};

export default GlobalHeader;