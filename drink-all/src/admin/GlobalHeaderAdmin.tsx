import React, { useState, useEffect } from 'react';
import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { LazyLoadImage } from 'react-lazy-load-image-component';
import { FiUser, FiMenu, FiUserCheck } from 'react-icons/fi';
import { IoIosArrowBack, IoIosClose } from 'react-icons/io';
import { MdDashboard } from 'react-icons/md';
import { FaTicketAlt } from 'react-icons/fa';
import { AiOutlineShoppingCart, AiOutlineReconciliation } from 'react-icons/ai';
import { BiCollection } from 'react-icons/bi';
import logo from '../assets/images/Drink-all-Yellow.png';
import yellowLogo from '../assets/images/Drink-all-Yellow.png';

/**
 * Props interface for GlobalHeaderAdmin component
 */
interface GlobalHeaderAdminProps {
  /** Current user data from ProtectedLayout */
  user?: {
    firstname?: string;
    firstName?: string;
    name?: string;
    role?: string;
  };
  /** Optional callback when menu is toggled */
  onMenuToggle?: () => void;
}

/**
 * GlobalHeaderAdmin Component
 * 
 * A fixed header component specifically designed for Admin users that replaces
 * the traditional sidebar navigation with a modern header-based approach.
 * 
 * Features:
 * - Fixed positioning at top of viewport
 * - Responsive navigation menu
 * - Profile dropdown with "Back to User Side" option
 * - Maintains all existing sidebar functionality
 * - Full accessibility support with ARIA attributes
 * - Smooth animations and transitions
 * 
 * @param props - Component props
 * @returns JSX.Element
 */
const GlobalHeaderAdmin: React.FC<GlobalHeaderAdminProps> = ({ user, onMenuToggle }) => {
  const navigate = useNavigate();
  const location = useLocation();
  
  // State management
  const [isScrolled, setIsScrolled] = useState(false);
  const [navOpen, setNavOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [currentUserName, setCurrentUserName] = useState<string | null>(null);

  // Hover timers for user menu
  let hoverOpenTimer: number | null = null;
  let hoverCloseTimer: number | null = null;

  /**
   * Handle scroll event to change header appearance
   */
  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 10);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  /**
   * Set favicon to yellow logo for admin area
   */
  useEffect(() => {
    const href = yellowLogo as unknown as string;
    let link = document.querySelector('link[rel="icon"]') as HTMLLinkElement | null;
    if (!link) {
      link = document.createElement('link');
      link.rel = 'icon';
      document.head.appendChild(link);
    }
    link.type = 'image/png';
    link.href = href;
  }, []);

  /**
   * Extract user name from user prop or localStorage
   */
  useEffect(() => {
    const updateName = () => {
      try {
        // First try from props
        if (user) {
          const name = user.firstname || user.firstName || user.name || null;
          setCurrentUserName(name);
          return;
        }

        // Fallback to localStorage
        const userDataRaw = localStorage.getItem('userData');
        if (userDataRaw) {
          const u = JSON.parse(userDataRaw);
          const name = u.firstname || u.firstName || u.name || null;
          setCurrentUserName(name);
          return;
        }

        // Fallback to token
        const token = localStorage.getItem('accessToken');
        if (token) {
          const [, payload] = token.split('.');
          if (payload) {
            const json = JSON.parse(atob(payload.replace(/-/g, '+').replace(/_/g, '/')));
            const name = json.firstname || json.firstName || json.name || null;
            setCurrentUserName(name);
            return;
          }
        }
        
        setCurrentUserName(null);
      } catch {
        setCurrentUserName(null);
      }
    };

    updateName();
    
    // Listen for storage changes
    window.addEventListener('storage', updateName);
    return () => window.removeEventListener('storage', updateName);
  }, [user]);

  /**
   * Handle escape key to close mobile menu
   */
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setNavOpen(false);
        setUserMenuOpen(false);
      }
    };

    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, []);

  /**
   * Toggle mobile navigation menu
   */
  const toggleMenu = () => {
    setNavOpen((prev) => !prev);
    onMenuToggle?.();
  };

  /**
   * Navigate back to user side
   */
  const handleBackToUserSide = () => {
    navigate('/');
  };

  /**
   * User menu hover handlers with delays for better UX
   */
  const openUserMenuWithDelay = () => {
    if (hoverCloseTimer) {
      clearTimeout(hoverCloseTimer);
      hoverCloseTimer = null;
    }
    if (hoverOpenTimer) clearTimeout(hoverOpenTimer);
    hoverOpenTimer = window.setTimeout(() => setUserMenuOpen(true), 100);
  };

  const closeUserMenuWithDelay = () => {
    if (hoverOpenTimer) {
      clearTimeout(hoverOpenTimer);
      hoverOpenTimer = null;
    }
    if (hoverCloseTimer) clearTimeout(hoverCloseTimer);
    hoverCloseTimer = window.setTimeout(() => setUserMenuOpen(false), 120);
  };

  /**
   * Focus handlers for accessibility
   */
  const onUserAreaFocus = () => setUserMenuOpen(true);
  
  const onUserAreaBlur: React.FocusEventHandler<HTMLDivElement> = (e) => {
    const next = e.relatedTarget as HTMLElement | null;
    const isInside = next && e.currentTarget.contains(next);
    if (!isInside) setUserMenuOpen(false);
  };

  /**
   * Navigation items configuration
   */
  const navigationItems = [
    {
      to: '/admin',
      icon: <MdDashboard size={18} />,
      label: 'Dashboard',
      end: true
    },
    {
      to: '/admin/orders',
      icon: <AiOutlineShoppingCart size={18} />,
      label: 'Orders',
      end: false
    },
    {
      to: '/admin/products',
      icon: <AiOutlineReconciliation size={18} />,
      label: 'Products',
      end: false
    },
    {
      to: '/admin/collections',
      icon: <BiCollection size={18} />,
      label: 'Collections',
      end: false
    },
    {
      to: '/admin/raffles',
      icon: <FaTicketAlt size={18} />,
      label: 'Raffles',
      end: false
    }
    ,{
      to: '/admin/id-verifications',
      icon: <FiUserCheck size={18} />,
      label: 'ID Verifications',
      end: false
    }
  ];

  return (
    <>
      <motion.header
        className={`admin-global-header ${isScrolled ? 'scrolled' : ''}`}
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: 'easeOut' }}
      >
        <div className="admin-header-container">
          <div className="admin-header-content">
            {/* Logo and Brand */}
            <div className="admin-header-brand">
              <a href="/admin" className="admin-header-logo-link" aria-label="Go to admin dashboard">
                <LazyLoadImage 
                  src={logo} 
                  alt="DrinkALL Admin Logo" 
                  className="admin-header-logo" 
                  effect="blur" 
                />
              </a>
              <div className="admin-brand-text">
                <span className="admin-brand-name">DrinkALL</span>
                <span className="admin-brand-subtitle">Admin Panel</span>
              </div>
            </div>

            {/* Desktop Navigation */}
            <nav className="admin-header-nav desktop-nav" role="navigation" aria-label="Admin navigation">
              <ul className="admin-nav-links">
                {navigationItems.map((item) => (
                  <li key={item.to}>
                    <NavLink
                      to={item.to}
                      end={item.end}
                      className={({ isActive }) => 
                        `admin-nav-link ${isActive ? 'active' : ''}`
                      }
                      aria-current={location.pathname === item.to ? 'page' : undefined}
                    >
                      <span className="admin-nav-icon">{item.icon}</span>
                      <span className="admin-nav-text">{item.label}</span>
                    </NavLink>
                  </li>
                ))}
              </ul>
            </nav>

            {/* Header Actions */}
            <div className="admin-header-actions">
              {/* Profile Menu */}
              {currentUserName && (
                <div
                  className={`admin-user-menu ${userMenuOpen ? 'open' : ''}`}
                  onMouseEnter={openUserMenuWithDelay}
                  onMouseLeave={closeUserMenuWithDelay}
                  onFocus={onUserAreaFocus}
                  onBlur={onUserAreaBlur}
                >
                  <button
                    className="admin-user-button"
                    aria-haspopup="menu"
                    aria-expanded={userMenuOpen}
                    aria-controls="admin-user-menu-dropdown"
                    aria-label={`User menu for ${currentUserName}`}
                  >
                    <FiUser size={16} />
                    <span className="admin-user-name">{currentUserName}</span>
                  </button>
                  {userMenuOpen && (
                    <div
                      id="admin-user-menu-dropdown"
                      className="admin-user-menu-dropdown"
                      role="menu"
                      aria-label="User menu"
                    >
                      <button 
                        className="admin-menu-item" 
                        role="menuitem" 
                        onClick={handleBackToUserSide}
                        aria-label="Return to user interface"
                      >
                        <span className="admin-menu-icon">
                          <IoIosArrowBack size={16} />
                        </span>
                        <span>Back to User Side</span>
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* Mobile Menu Toggle */}
              <button 
                className={`admin-mobile-menu-button ${navOpen ? 'active' : ''}`} 
                aria-label="Toggle navigation menu"
                aria-expanded={navOpen}
                aria-controls="admin-mobile-nav"
                onClick={toggleMenu}
              >
                {navOpen ? <IoIosClose size={24} /> : <FiMenu size={22} />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Navigation */}
        <nav 
          id="admin-mobile-nav"
          className={`admin-mobile-nav ${navOpen ? 'open' : ''}`}
          role="navigation" 
          aria-label="Mobile admin navigation"
          aria-hidden={!navOpen}
        >
          <ul className="admin-mobile-nav-links">
            {navigationItems.map((item) => (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) => 
                    `admin-mobile-nav-link ${isActive ? 'active' : ''}`
                  }
                  onClick={() => setNavOpen(false)}
                  aria-current={location.pathname === item.to ? 'page' : undefined}
                >
                  <span className="admin-nav-icon">{item.icon}</span>
                  <span className="admin-nav-text">{item.label}</span>
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      </motion.header>

      {/* Mobile Overlay */}
      {navOpen && (
        <div 
          className="admin-mobile-overlay"
          onClick={() => setNavOpen(false)}
          aria-hidden="true"
        />
      )}
    </>
  );
};

export default GlobalHeaderAdmin;