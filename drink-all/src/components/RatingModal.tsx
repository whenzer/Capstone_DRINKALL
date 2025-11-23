import React, { useEffect, useState } from 'react';
import fetchWithRefresh, { API_BASE_URL } from '../utils/apiService';
import buildRatingPayload from '../utils/buildRatingPayload';
import '../styles/rating-ultra.css';

interface Props {
  open: boolean;
  onClose: () => void;
  productId: string;
  orderId: string;
  onSubmitted?: (product?: any) => void;
}

const RatingModal: React.FC<Props> = ({ open, onClose, productId, orderId, onSubmitted }) => {
  const [star, setStar] = useState<number>(5);
  const [hoveredStar, setHoveredStar] = useState<number>(0);
  const [review, setReview] = useState<string>('');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [anonymous, setAnonymous] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showSuccess, setShowSuccess] = useState(false);

  const starReactions = [
    { stars: 1, emoji: '😞', label: 'Poor', color: '#dc2626' },
    { stars: 2, emoji: '😕', label: 'Fair', color: '#f59e0b' },
    { stars: 3, emoji: '😐', label: 'Good', color: '#fbbf24' },
    { stars: 4, emoji: '😊', label: 'Great', color: '#84cc16' },
    { stars: 5, emoji: '🤩', label: 'Excellent', color: '#10b981' },
  ];

  const quickTags = [
    '✨ Exceeded expectations',
    '💯 Great quality',
    '⚡ Fast delivery',
    '📦 Well packaged',
    '💰 Good value',
    '👍 Would recommend',
    '❤️ Love it',
    '🎯 As described',
  ];

  const currentReaction = starReactions.find(r => r.stars === (hoveredStar || star));
  const maxChars = 500;

  useEffect(() => {
    if (!open) {
      setStar(5);
      setHoveredStar(0);
      setReview('');
      setSelectedTags([]);
      setError(null);
      setSubmitting(false);
      setShowSuccess(false);
    }
  }, [open]);

  if (!open) return null;

  const toggleTag = (tag: string) => {
    setSelectedTags(prev =>
      prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag]
    );
  };

  const submit = async () => {
    setSubmitting(true);
    setError(null);
    try {
      let fullReview = review;
      if (selectedTags.length > 0) {
        const tagsText = selectedTags.join(', ');
        fullReview = review ? `${review}\n\n${tagsText}` : tagsText;
      }

      const res = await fetchWithRefresh(`${API_BASE_URL}/protected/product/${productId}/rate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(buildRatingPayload({ orderId, star, review: fullReview, anonymous } as any)),
      });
      let body: any = {};
      try { body = await res.json(); } catch (e) { body = {}; }
      if (!res.ok || body?.success === false) {
        const serverMsg = body?.message || res.statusText || `HTTP ${res.status}`;
        throw new Error(serverMsg);
      }

      // Show success animation
      setShowSuccess(true);
      setTimeout(() => {
        onSubmitted?.(body?.data);
        onClose();
      }, 1500);
    } catch (err) {
      setError((err as Error)?.message || 'Submit failed');
      setSubmitting(false);
    }
  };

  return (
    <div className="rating-ultra-overlay" role="dialog" aria-modal="true" onClick={(e) => { if (e.target === e.currentTarget && !submitting) onClose(); }}>
      <div className={`rating-ultra-modal ${showSuccess ? 'success-mode' : ''}`}>
        {!showSuccess ? (
          <>
            {/* Close Button */}
            <button className="rating-ultra-close" aria-label="Close" onClick={onClose} disabled={submitting}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="18" y1="6" x2="6" y2="18"/>
                <line x1="6" y1="6" x2="18" y2="18"/>
              </svg>
            </button>

            {/* Header */}
            <div className="rating-ultra-header">
              <div className="rating-ultra-icon-badge">
                <svg width="32" height="32" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
                </svg>
              </div>
              <h2 className="rating-ultra-title">Share Your Experience</h2>
              <p className="rating-ultra-subtitle">Your feedback helps others make better choices</p>
            </div>

            {/* Star Rating with Reaction */}
            <div className="rating-ultra-stars-section">
              <div className="rating-ultra-reaction" style={{ color: currentReaction?.color }}>
                <span className="reaction-emoji">{currentReaction?.emoji}</span>
                <span className="reaction-label">{currentReaction?.label}</span>
              </div>
              <div className="rating-ultra-stars">
                {starReactions.map((reaction) => (
                  <button
                    key={reaction.stars}
                    className={`rating-ultra-star ${star >= reaction.stars ? 'active' : ''} ${hoveredStar >= reaction.stars ? 'hovered' : ''}`}
                    onClick={() => setStar(reaction.stars)}
                    onMouseEnter={() => setHoveredStar(reaction.stars)}
                    onMouseLeave={() => setHoveredStar(0)}
                    aria-label={`${reaction.stars} star${reaction.stars > 1 ? 's' : ''}`}
                    disabled={submitting}
                  >
                    <svg width="40" height="40" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
                    </svg>
                  </button>
                ))}
              </div>
            </div>

            {/* Quick Tags */}
            <div className="rating-ultra-tags-section">
              <label className="rating-ultra-label">Quick feedback (optional)</label>
              <div className="rating-ultra-tags">
                {quickTags.map((tag) => (
                  <button
                    key={tag}
                    className={`rating-ultra-tag ${selectedTags.includes(tag) ? 'selected' : ''}`}
                    onClick={() => toggleTag(tag)}
                    disabled={submitting}
                  >
                    {tag}
                  </button>
                ))}
              </div>
            </div>

            {/* Review Textarea */}
            <div className="rating-ultra-review-section">
              <label className="rating-ultra-label" htmlFor="review-text">
                Tell us more (optional)
              </label>
              <div className="rating-ultra-textarea-wrapper">
                <textarea
                  id="review-text"
                  className="rating-ultra-textarea"
                  placeholder="Share details about your experience..."
                  value={review}
                  onChange={(e) => setReview(e.target.value.slice(0, maxChars))}
                  maxLength={maxChars}
                  disabled={submitting}
                  rows={4}
                />
                <div className="rating-ultra-char-count">
                  <span className={review.length >= maxChars ? 'limit-reached' : ''}>
                    {review.length} / {maxChars}
                  </span>
                </div>
              </div>
            </div>

            {/* Anonymous toggle */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 18 }}>
              <div
                aria-label="Anonymous review"
                className={`switch-control ${anonymous ? 'on' : ''}`}
                role="switch"
                aria-checked={anonymous}
                tabIndex={0}
                onClick={() => !submitting && setAnonymous(v => !v)}
                onKeyDown={(e) => { if (!submitting && (e.key === 'Enter' || e.key === ' ')) { setAnonymous(v => !v); e.preventDefault(); } }}
                style={{ display: 'inline-flex', alignItems: 'center' }}
              >
                <div className="knob" />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                <div style={{ fontWeight: 700, color: '#1a1a1a' }}>Anonymous review</div>
                <div style={{ fontSize: '0.86rem', color: '#6b7280' }}>Hide your name from the public review</div>
              </div>
            </div>

            {/* Error Display */}
            {error && (
              <div className="rating-ultra-error">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z"/>
                </svg>
                <span>{error}</span>
              </div>
            )}

            {/* Action Buttons */}
            <div className="rating-ultra-actions">
              <button
                className="rating-ultra-btn rating-ultra-btn-secondary"
                onClick={onClose}
                disabled={submitting}
              >
                Cancel
              </button>
              <button
                className="rating-ultra-btn rating-ultra-btn-primary"
                onClick={submit}
                disabled={submitting}
              >
                {submitting ? (
                  <>
                    <svg className="rating-ultra-spinner" width="20" height="20" viewBox="0 0 24 24">
                      <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" fill="none" strokeLinecap="round"/>
                    </svg>
                    Submitting...
                  </>
                ) : (
                  <>
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z"/>
                    </svg>
                    Submit Review
                  </>
                )}
              </button>
            </div>
          </>
        ) : (
          /* Success Animation */
          <div className="rating-ultra-success">
            <div className="success-checkmark">
              <svg width="80" height="80" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path className="checkmark-path" d="M20 6L9 17l-5-5"/>
              </svg>
            </div>
            <h3 className="success-title">Thank You!</h3>
            <p className="success-message">Your review has been submitted successfully</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default RatingModal;
