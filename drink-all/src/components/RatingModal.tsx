import React, { useEffect, useState } from 'react';
import fetchWithRefresh, { API_BASE_URL } from '../utils/apiService';
import '../styles/rating.css';

interface Props {
  open: boolean;
  onClose: () => void;
  productId: string;
  orderId: string;
  // onSubmitted receives the updated product returned by the server (if any)
  onSubmitted?: (product?: any) => void;
}

const RatingModal: React.FC<Props> = ({ open, onClose, productId, orderId, onSubmitted }) => {
  const [star, setStar] = useState<number>(5);
  const [review, setReview] = useState<string>('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) {
      setStar(5);
      setReview('');
      setError(null);
      setSubmitting(false);
    }
  }, [open]);

  if (!open) return null;

  const submit = async () => {
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetchWithRefresh(`${API_BASE_URL}/protected/product/${productId}/rate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ orderId, star, review }),
      });
      let body: any = {};
      try { body = await res.json(); } catch (e) { body = {}; }
      if (!res.ok || body?.success === false) {
        const serverMsg = body?.message || res.statusText || `HTTP ${res.status}`;
        throw new Error(serverMsg);
      }
      // server returns updated product in body.data — pass it to caller
      onSubmitted?.(body?.data);
      onClose();
    } catch (err) {
      setError((err as Error)?.message || 'Submit failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="rating-modal-overlay" role="dialog" aria-modal="true" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="rating-modal">
        <button className="rating-close" aria-label="Close" onClick={onClose}>×</button>
        <h3>Rate your product</h3>
        <div className="rating-stars" aria-hidden="true">
          {Array.from({ length: 5 }).map((_, i) => {
            const val = i + 1;
            return (
              <button key={val} className={`star ${val <= star ? 'filled' : ''}`} onClick={() => setStar(val)} aria-label={`Set ${val} star`}>{val <= star ? '★' : '☆'}</button>
            );
          })}
        </div>
        <textarea placeholder="Write a short review (optional)" value={review} onChange={(e) => setReview(e.target.value)} />
        {error && <div className="rating-error">{error}</div>}
        <div className="rating-actions">
          <button className="btn ghost" onClick={onClose} disabled={submitting}>Cancel</button>
          <button className="btn primary" onClick={submit} disabled={submitting}>{submitting ? 'Submitting…' : 'Submit Rating'}</button>
        </div>
      </div>
    </div>
  );
};

export default RatingModal;
