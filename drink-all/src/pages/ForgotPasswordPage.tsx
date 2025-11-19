import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { FiMail, FiCheckCircle, FiAlertCircle } from 'react-icons/fi';
import GlobalHeader from '../components/GlobalHeader';
import GlobalFooter from '../components/GlobalFooter';
import { API_BASE_URL } from '../utils/apiService';
import '../styles/forgot-password.css';

const ForgotPasswordPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) {
      setMessage({ type: 'error', text: 'Please enter your email address' });
      return;
    }

    setIsSubmitting(true);
    setMessage(null);

    try {
      const response = await fetch(`${API_BASE_URL}/api/user/reset-password-request`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email: email.trim() }),
      });

      const data = await response.json();

      if (data.success) {
        setMessage({ type: 'success', text: 'Password reset email sent! Please check your inbox.' });
        setEmail('');
      } else {
        setMessage({ type: 'error', text: data.message || 'Failed to send reset email' });
      }
    } catch (error) {
      setMessage({ type: 'error', text: 'Network error. Please try again.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="forgot-password-page">
      <GlobalHeader />
      <motion.div
        className="forgot-password-content"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="forgot-password-container">
          <div className="forgot-password-header">
            <div className="header-icon-wrapper">
              <FiMail className="header-icon" />
            </div>
            <h1 className="forgot-password-title">Forgot Your Password?</h1>
            <p className="forgot-password-subtitle">
              No worries! Enter your email address and we'll send you a link to reset your password.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="forgot-password-form">
            <div className="form-group">
              <label htmlFor="email" className="form-label">Email Address</label>
              <input
                type="email"
                id="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="form-input"
                placeholder="Enter your email address"
                required
                disabled={isSubmitting}
              />
            </div>

            {message && (
              <motion.div
                className={`message ${message.type}`}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.2 }}
              >
                {message.type === 'success' ? (
                  <FiCheckCircle className="message-icon" />
                ) : (
                  <FiAlertCircle className="message-icon" />
                )}
                <span>{message.text}</span>
              </motion.div>
            )}

            <button
              type="submit"
              className="submit-button"
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Sending...' : 'Send Reset Link'}
            </button>
          </form>

          <div className="forgot-password-footer">
            <p>Remember your password? <button type="button" className="login-link" onClick={() => window.dispatchEvent(new CustomEvent('openSignInModal'))}>Sign In</button></p>
          </div>
        </div>
      </motion.div>
      <GlobalFooter />
    </div>
  );
};

export default ForgotPasswordPage;