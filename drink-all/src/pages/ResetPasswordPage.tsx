import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiLock, FiCheckCircle, FiAlertCircle, FiEye, FiEyeOff } from 'react-icons/fi';
import GlobalHeader from '../components/GlobalHeader';
import GlobalFooter from '../components/GlobalFooter';
import { API_BASE_URL } from '../utils/apiService';
import zxcvbn from 'zxcvbn';
import '../styles/reset-password.css';

const ResetPasswordPage: React.FC = () => {
  const { token } = useParams<{ token: string }>();
  const navigate = useNavigate();
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [isSuccess, setIsSuccess] = useState(false);
  const [strength, setStrength] = useState<'weak' | 'medium' | 'strong' | null>(null);

  useEffect(() => {
    if (!newPassword) {
      setStrength(null);
      return;
    }
    const score = zxcvbn(newPassword).score;
    const level = score <= 1 ? 'weak' : score === 2 ? 'medium' : 'strong';
    setStrength(level);
  }, [newPassword]);

  const validatePassword = (password: string): string | null => {
    if (!password) {
      return 'Password is required.';
    }
    if (password.length < 6) {
      return 'Password must be at least 6 characters.';
    }
    if (strength === 'weak' || !strength) {
      return 'Password must be at least medium strength.';
    }
    return null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;

    const passwordError = validatePassword(newPassword);
    if (passwordError) {
      setMessage({ type: 'error', text: passwordError });
      return;
    }

    if (newPassword !== confirmPassword) {
      setMessage({ type: 'error', text: 'Passwords do not match' });
      return;
    }

    setIsSubmitting(true);
    setMessage(null);

    try {
      const response = await fetch(`${API_BASE_URL}/api/user/reset-password/${token}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ newPassword }),
      });

      const data = await response.json();

      if (data.success) {
        setIsSuccess(true);
        setMessage({ type: 'success', text: 'Password reset successfully! Redirecting to home page...' });
        setTimeout(() => {
          navigate('/');
          setTimeout(() => window.dispatchEvent(new CustomEvent('openSignInModal')), 100);
        }, 2000);
      } else {
        setMessage({ type: 'error', text: data.message || 'Failed to reset password' });
      }
    } catch (error) {
      setMessage({ type: 'error', text: error instanceof Error ? error.message : 'An unexpected error occurred' });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="reset-password-page">
      <GlobalHeader />
      <motion.div
        className="reset-password-content"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="reset-password-container">
          <div className="reset-password-header">
            <div className="header-icon-wrapper">
              <FiLock className="header-icon" />
            </div>
            <h1 className="reset-password-title">Reset Your Password</h1>
            <p className="reset-password-subtitle">
              Enter your new password below to complete the reset process.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="reset-password-form">
            <div className="form-group">
              <label htmlFor="newPassword" className="form-label">New Password</label>
              <div className="password-input-wrapper">
                <input
                  type={showPassword ? 'text' : 'password'}
                  id="newPassword"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="form-input"
                  placeholder="Enter new password"
                  required
                  disabled={isSubmitting || isSuccess}
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <FiEyeOff /> : <FiEye />}
                </button>
              </div>
              <div className="password-strength" aria-live="polite">
                <div className="strength-bar">
                  <span className={`strength-segment ${strength === 'weak' ? 'active weak' : ''}`}></span>
                  <span className={`strength-segment ${strength === 'medium' ? 'active medium' : ''}`}></span>
                  <span className={`strength-segment ${strength === 'strong' ? 'active strong' : ''}`}></span>
                </div>
                <div className={`strength-label ${strength || ''}`}>
                  {strength ? (strength === 'weak' ? 'Weak' : strength === 'medium' ? 'Medium' : 'Strong') : 'Enter a password'}
                </div>
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="confirmPassword" className="form-label">Confirm New Password</label>
              <div className="password-input-wrapper">
                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  id="confirmPassword"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="form-input"
                  placeholder="Confirm new password"
                  required
                  disabled={isSubmitting || isSuccess}
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
                >
                  {showConfirmPassword ? <FiEyeOff /> : <FiEye />}
                </button>
              </div>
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
              disabled={isSubmitting || isSuccess || !token}
            >
              {isSubmitting ? 'Resetting...' : isSuccess ? 'Redirecting...' : 'Reset Password'}
            </button>
          </form>

          <div className="reset-password-footer">
            <p>Remember your password? <button type="button" className="login-link" onClick={() => window.dispatchEvent(new CustomEvent('openSignInModal'))}>Sign In</button></p>
          </div>
        </div>
      </motion.div>
      <GlobalFooter />
    </div>
  );
};

export default ResetPasswordPage;