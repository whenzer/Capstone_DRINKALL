import React, { useState } from 'react';
import { FiTruck, FiPackage, FiInfo } from 'react-icons/fi';
import fetchWithRefresh, { API_BASE_URL } from '../utils/apiService';
import '../styles/admin-modals.css';

interface Props { 
  orderId: string; 
  onClose: () => void; 
  onShipped: () => void; 
}

const ShipModal: React.FC<Props> = ({ orderId, onClose, onShipped }) => {
  const [slug, setSlug] = useState('');
  const [tracking, setTracking] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!slug || !tracking) return;
    setSaving(true);
    setError(null);
    try {
      const res = await fetchWithRefresh(`${API_BASE_URL}/api/admin/order/${orderId}/ship`, {
        method: 'POST', 
        headers: { 'Content-Type': 'application/json' }, 
        body: JSON.stringify({ slug, trackingNumber: tracking })
      });
      if (!res.ok) throw new Error(`Ship failed (${res.status})`);
      onShipped();
      onClose();
    } catch (err) {
      console.error('Failed to ship order:', err);
      setError('Error: Make sure the courier slug and tracking number are correct');
    } finally { 
      setSaving(false); 
    }
  };

  const handleOverlayClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  return (
    <div className="ship-modal-overlay" onClick={handleOverlayClick}>
      <div className="ship-modal-card">
        <div className="ship-modal-header">
          <div className="ship-modal-title-row">
            <div className="ship-modal-icon-badge">
              <FiTruck size={28} strokeWidth={2.5} />
            </div>
            <h3 className="ship-modal-title">Mark Order as Shipped</h3>
          </div>
          <div className="ship-modal-order-id">
            Order: <strong>{orderId}</strong>
          </div>
        </div>

        <form onSubmit={submit}>
          <div className="ship-modal-body">
            <div className="ship-modal-fields">
              <div className="ship-field-group">
                <label className="ship-field-label">
                  <FiPackage size={16} />
                  Courier Slug
                </label>
                <input 
                  type="text"
                  className="ship-field-input"
                  value={slug} 
                  onChange={(e) => setSlug(e.target.value)} 
                  placeholder="e.g. lbc, j&t"
                  disabled={saving}
                  required
                />
              </div>

              <div className="ship-field-group">
                <label className="ship-field-label">
                  <FiTruck size={16} />
                  Tracking Number
                </label>
                <input 
                  type="text"
                  className="ship-field-input"
                  value={tracking} 
                  onChange={(e) => setTracking(e.target.value)} 
                  placeholder="Enter tracking number"
                  disabled={saving}
                  required
                />
              </div>
            </div>

            <div className="ship-modal-tip">
              <div className="ship-modal-tip-icon">
                <FiInfo size={18} />
              </div>
              <div className="ship-modal-tip-text">
                Use the courier slug from your shipping provider integration (e.g. lbc, j&t) 
                to ensure tracking links work correctly.
              </div>
            </div>
          </div>

          <div className="ship-modal-footer">
            {error && (
              <div className="ship-modal-error">
                {error}
              </div>
            )}
            <div className="ship-modal-actions">
              <button 
                type="button" 
                className="ship-btn ship-btn-cancel" 
                onClick={onClose} 
                disabled={saving}
              >
                Cancel
              </button>
              <button 
                type="submit" 
                className="ship-btn ship-btn-submit" 
                disabled={saving || !slug || !tracking}
              >
                <FiTruck size={18} />
                {saving ? 'Shipping Order...' : 'Mark as Shipped'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ShipModal;
