import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { FiMenu, FiUser, FiShoppingCart, FiMail, FiLock, FiPhone } from 'react-icons/fi';
import { LazyLoadImage } from 'react-lazy-load-image-component';
import logo from '../assets/images/DrinkAllLogo.png';
import yellowLogo from '../assets/images/Drink-all-Yellow.png';
import './components.css';

interface GlobalHeaderProps {
  onMenuToggle?: () => void;
}

const GlobalHeader: React.FC<GlobalHeaderProps> = ({ onMenuToggle }) => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [navOpen, setNavOpen] = useState(false);
  const [isSignInOpen, setIsSignInOpen] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  
  const [errors, setErrors] = useState<{ email?: string; password?: string; form?: string }>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isRegisterOpen, setIsRegisterOpen] = useState(false);
  const [regEmail, setRegEmail] = useState('');
  const [regContact, setRegContact] = useState('');
  const [regFirstName, setRegFirstName] = useState('');
  const [regMiddleName, setRegMiddleName] = useState('');
  const [regLastName, setRegLastName] = useState('');
  const [regDob, setRegDob] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regConfirmPassword, setRegConfirmPassword] = useState('');
  const [regErrors, setRegErrors] = useState<{ email?: string; contact?: string; firstName?: string; lastName?: string; dob?: string; password?: string; confirmPassword?: string; form?: string }>({});
  const [isRegSubmitting, setIsRegSubmitting] = useState(false);

  // Handle scroll event to change header appearance
  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 10);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!isSignInOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsSignInOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isSignInOpen]);

  const toggleMenu = () => {
    setNavOpen((prev) => !prev);
    onMenuToggle?.();
  };

  const openSignIn = () => {
    setIsSignInOpen(true);
    setErrors({});
  };

  const closeSignIn = () => {
    setIsSignInOpen(false);
    setIsSubmitting(false);
  };

  const openRegister = () => {
    setIsRegisterOpen(true);
    setIsSignInOpen(false);
    setRegErrors({});
  };

  const closeRegister = () => {
    setIsRegisterOpen(false);
    setIsRegSubmitting(false);
  };

  const validateForm = () => {
    const newErrors: { email?: string; password?: string } = {};
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email.trim()) newErrors.email = 'Email is required.';
    else if (!emailRegex.test(email)) newErrors.email = 'Enter a valid email address.';

    if (!password) newErrors.password = 'Password is required.';
    else if (password.length < 6) newErrors.password = 'Password must be at least 6 characters.';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;
    setIsSubmitting(true);
    try {
      await new Promise((res) => setTimeout(res, 800));
      closeSignIn();
    } catch (err) {
      setErrors((prev) => ({ ...prev, form: 'Login failed. Please try again.' }));
    } finally {
      setIsSubmitting(false);
    }
  };

  const validateRegister = () => {
    const newErrors: { email?: string; contact?: string; firstName?: string; lastName?: string; dob?: string; password?: string; confirmPassword?: string } = {};
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const phoneRegex = /^[0-9]{7,15}$/;

    if (!regEmail.trim()) newErrors.email = 'Email is required.';
    else if (!emailRegex.test(regEmail)) newErrors.email = 'Enter a valid email address.';

    if (!regContact.trim()) newErrors.contact = 'Contact number is required.';
    else if (!phoneRegex.test(regContact)) newErrors.contact = 'Enter a valid contact number.';

    if (!regFirstName.trim()) newErrors.firstName = 'First name is required.';
    if (!regLastName.trim()) newErrors.lastName = 'Last name is required.';

    if (!regDob) newErrors.dob = 'Date of birth is required.';
    else {
      const birth = new Date(regDob);
      const today = new Date();
      let age = today.getFullYear() - birth.getFullYear();
      const m = today.getMonth() - birth.getMonth();
      if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) age--;
      if (isNaN(age)) newErrors.dob = 'Enter a valid date.';
      else if (age < 18) newErrors.dob = 'You must be 18+ to register.';
    }

    if (!regPassword) newErrors.password = 'Password is required.';
    else if (regPassword.length < 6) newErrors.password = 'Password must be at least 6 characters.';

    if (!regConfirmPassword) newErrors.confirmPassword = 'Confirm your password.';
    else if (regConfirmPassword !== regPassword) newErrors.confirmPassword = 'Passwords do not match.';

    setRegErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const onRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateRegister()) return;
    setIsRegSubmitting(true);
    try {
      await new Promise((res) => setTimeout(res, 900));
      localStorage.setItem('isAdult', 'true');
      closeRegister();
    } catch (err) {
      setRegErrors((prev) => ({ ...prev, form: 'Registration failed. Please try again.' }));
    } finally {
      setIsRegSubmitting(false);
    }
  };

  return (
    <>
    <motion.header
      className={`global-header ${isScrolled ? 'scrolled' : ''}`}
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: 'easeOut' }}
    >
      <div className="container">
        <div className="header-content">
          <LazyLoadImage src={logo} alt="DrinkAll Logo" className="header-logo" effect="blur" />

          <nav className={`header-nav ${navOpen ? 'open' : ''}`}>
            <ul className="nav-links">
              <li><a href="#products" className="nav-link">Products</a></li>
              <li><a href="#promotions" className="nav-link">Promotions</a></li>
              <li><a href="#services" className="nav-link">Services</a></li>
              <li><a href="#testimonials" className="nav-link">Testimonials</a></li>
            </ul>
          </nav>

          <div className="header-actions">
            <button className="icon-button" aria-label="Cart"><FiShoppingCart /></button>
            <button className="sign-in-button" onClick={openSignIn}><FiUser style={{ marginRight: 6 }} /> Sign In</button>
            <button className={`mobile-menu-button ${navOpen ? 'active' : ''}`} aria-label="Toggle Menu" onClick={toggleMenu}>
              <FiMenu size={22} />
            </button>
          </div>
        </div>
      </div>
    </motion.header>

    {isSignInOpen && (
      <motion.div
        className="modal-overlay"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={(e) => {
          if (e.target === e.currentTarget) closeSignIn();
        }}
      >
        <motion.div
          className="modal"
          role="dialog"
          aria-modal="true"
          aria-labelledby="signin-title"
          initial={{ scale: 0.95, y: 20, opacity: 0 }}
          animate={{ scale: 1, y: 0, opacity: 1 }}
          transition={{ duration: 0.25 }}
        >
          <div className="modal-header">
            <div className="modal-title-wrap">
              <LazyLoadImage src={yellowLogo} alt="DrinkAll" className="modal-logo" effect="blur" />
              <h3 id="signin-title" className="modal-title">Sign In</h3>
            </div>
            {/* Close button removed as requested; overlay click and Escape still close */}
          </div>
          <form className="modal-body" onSubmit={onSubmit} noValidate>
            <div className="form-group">
              <label htmlFor="email">Email</label>
              <div className="input-wrapper">
                <span className="input-icon" aria-hidden="true"><FiMail /></span>
                <input
                  id="email"
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={`input ${errors.email ? 'input-error' : ''}`}
                  aria-invalid={!!errors.email}
                  aria-describedby={errors.email ? 'email-error' : undefined}
                  required
                />
              </div>
              {errors.email && (
                <div id="email-error" className="error-text">{errors.email}</div>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="password">Password</label>
              <div className="input-wrapper">
                <span className="input-icon" aria-hidden="true"><FiLock /></span>
                <input
                  id="password"
                  type={'password'}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={`input ${errors.password ? 'input-error' : ''}`}
                  aria-invalid={!!errors.password}
                  aria-describedby={errors.password ? 'password-error' : undefined}
                  required
                />
                {/* Show password toggle removed as requested */}
              </div>
              {errors.password && (
                <div id="password-error" className="error-text">{errors.password}</div>
              )}
            </div>

            

            {errors.form && <div className="error-text" role="alert">{errors.form}</div>}

            <div className="modal-actions">
              <button type="submit" className="submit-button" disabled={isSubmitting}>
                {isSubmitting ? 'Signing in…' : 'Sign In'}
              </button>
            </div>
            <div className="modal-footer">
              <div className="signup-text">
                Need an account? <button type="button" className="link" onClick={openRegister}>Sign up</button>
              </div>
            </div>
          </form>
        </motion.div>
      </motion.div>
    )}
    {isRegisterOpen && (
      <motion.div
        className="modal-overlay"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={(e) => {
          if (e.target === e.currentTarget) closeRegister();
        }}
      >
        <motion.div
          className="modal"
          role="dialog"
          aria-modal="true"
          aria-labelledby="signup-title"
          initial={{ scale: 0.95, y: 20, opacity: 0 }}
          animate={{ scale: 1, y: 0, opacity: 1 }}
          transition={{ duration: 0.25 }}
        >
          <div className="modal-header">
            <div className="modal-title-wrap">
              <LazyLoadImage src={logo} alt="DrinkAll" className="modal-logo" effect="blur" />
              <h3 id="signup-title" className="modal-title">Create Account</h3>
            </div>
            {/* Close button removed as requested; overlay click closes */}
          </div>
          <form className="modal-body" onSubmit={onRegisterSubmit} noValidate>
            <div className="form-group">
              <label htmlFor="reg-email">Email</label>
              <div className="input-wrapper">
                <span className="input-icon" aria-hidden="true"><FiMail /></span>
                <input id="reg-email" type="email" placeholder="you@example.com" value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                  className={`input ${regErrors.email ? 'input-error' : ''}`}
                  aria-invalid={!!regErrors.email} aria-describedby={regErrors.email ? 'reg-email-error' : undefined} required />
              </div>
              {regErrors.email && (<div id="reg-email-error" className="error-text">{regErrors.email}</div>)}
            </div>

            <div className="form-group">
              <label htmlFor="reg-contact">Contact No.</label>
              <div className="input-wrapper">
                <span className="input-icon" aria-hidden="true"><FiPhone /></span>
                <input id="reg-contact" type="tel" placeholder="e.g. 09123456789" value={regContact}
                  onChange={(e) => setRegContact(e.target.value)}
                  className={`input ${regErrors.contact ? 'input-error' : ''}`}
                  aria-invalid={!!regErrors.contact} aria-describedby={regErrors.contact ? 'reg-contact-error' : undefined} required />
              </div>
              {regErrors.contact && (<div id="reg-contact-error" className="error-text">{regErrors.contact}</div>)}
            </div>

            <div className="form-group">
              <label htmlFor="reg-first">First Name</label>
              <input id="reg-first" type="text" placeholder="First name" value={regFirstName}
                onChange={(e) => setRegFirstName(e.target.value)}
                className={`input ${regErrors.firstName ? 'input-error' : ''}`}
                aria-invalid={!!regErrors.firstName} aria-describedby={regErrors.firstName ? 'reg-first-error' : undefined} required />
              {regErrors.firstName && (<div id="reg-first-error" className="error-text">{regErrors.firstName}</div>)}
            </div>

            <div className="form-group">
              <label htmlFor="reg-middle">Middle Name (optional)</label>
              <input id="reg-middle" type="text" placeholder="Middle name" value={regMiddleName}
                onChange={(e) => setRegMiddleName(e.target.value)} className="input" />
            </div>

            <div className="form-group">
              <label htmlFor="reg-last">Last Name</label>
              <input id="reg-last" type="text" placeholder="Last name" value={regLastName}
                onChange={(e) => setRegLastName(e.target.value)}
                className={`input ${regErrors.lastName ? 'input-error' : ''}`}
                aria-invalid={!!regErrors.lastName} aria-describedby={regErrors.lastName ? 'reg-last-error' : undefined} required />
              {regErrors.lastName && (<div id="reg-last-error" className="error-text">{regErrors.lastName}</div>)}
            </div>

            <div className="form-group">
              <label htmlFor="reg-dob">Date of Birth</label>
              <input id="reg-dob" type="date" value={regDob}
                onChange={(e) => setRegDob(e.target.value)}
                className={`input ${regErrors.dob ? 'input-error' : ''}`}
                aria-invalid={!!regErrors.dob} aria-describedby={regErrors.dob ? 'reg-dob-error' : undefined} required />
              {regErrors.dob && (<div id="reg-dob-error" className="error-text">{regErrors.dob}</div>)}
            </div>

            <div className="form-group">
              <label htmlFor="reg-password">Password</label>
              <div className="input-wrapper">
                <span className="input-icon" aria-hidden="true"><FiLock /></span>
                <input id="reg-password" type="password" placeholder="Create a password" value={regPassword}
                  onChange={(e) => setRegPassword(e.target.value)}
                  className={`input ${regErrors.password ? 'input-error' : ''}`}
                  aria-invalid={!!regErrors.password} aria-describedby={regErrors.password ? 'reg-password-error' : undefined} required />
              </div>
              {regErrors.password && (<div id="reg-password-error" className="error-text">{regErrors.password}</div>)}
            </div>

            <div className="form-group">
              <label htmlFor="reg-confirm">Confirm Password</label>
              <div className="input-wrapper">
                <span className="input-icon" aria-hidden="true"><FiLock /></span>
                <input id="reg-confirm" type="password" placeholder="Confirm your password" value={regConfirmPassword}
                  onChange={(e) => setRegConfirmPassword(e.target.value)}
                  className={`input ${regErrors.confirmPassword ? 'input-error' : ''}`}
                  aria-invalid={!!regErrors.confirmPassword} aria-describedby={regErrors.confirmPassword ? 'reg-confirm-error' : undefined} required />
              </div>
              {regErrors.confirmPassword && (<div id="reg-confirm-error" className="error-text">{regErrors.confirmPassword}</div>)}
            </div>

            {regErrors.form && <div className="error-text" role="alert">{regErrors.form}</div>}

            <div className="modal-actions">
              <button type="submit" className="submit-button" disabled={isRegSubmitting}>
                {isRegSubmitting ? 'Creating account…' : 'Sign Up'}
              </button>
            </div>
          </form>
        </motion.div>
      </motion.div>
    )}
    </>
  );
};

export default GlobalHeader;