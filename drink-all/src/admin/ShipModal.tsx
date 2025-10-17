import React, { useState } from 'react';
import fetchWithRefresh, { API_BASE_URL } from '../utils/apiService';

interface Props { orderId: string; onClose: () => void; onShipped: () => void; }

const ShipModal: React.FC<Props> = ({ orderId, onClose, onShipped }) => {
  const [slug, setSlug] = useState('');
  const [tracking, setTracking] = useState('');
  const [saving, setSaving] = useState(false);

  const submit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!slug || !tracking) return alert('Please fill both fields');
    setSaving(true);
    try {
      const res = await fetchWithRefresh(`${API_BASE_URL}/api/admin/order/${orderId}/ship`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ slug, trackingNumber: tracking })
      });
      if (!res.ok) throw new Error(`Ship failed (${res.status})`);
      onShipped();
      onClose();
      alert('Order marked as shipped');
  } catch (err) { alert((err as Error).message || 'Failed to ship'); }
    finally { setSaving(false); }
  };

  return (
    <div className="modal-overlay admin-modal" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="modal-card">
        <h3>Mark as Shipped</h3>
        <form onSubmit={submit}>
          <label>Courier slug<input value={slug} onChange={(e) => setSlug(e.target.value)} placeholder="e.g. lbc" /></label>
          <label>Tracking number<input value={tracking} onChange={(e) => setTracking(e.target.value)} placeholder="Tracking number" /></label>
          <div className="modal-actions">
            <button type="button" className="button-ghost" onClick={onClose} disabled={saving}>Cancel</button>
            <button type="submit" className="submit-button" disabled={saving}>{saving ? 'Please wait…' : 'Mark shipped'}</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ShipModal;
