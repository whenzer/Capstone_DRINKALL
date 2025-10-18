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
    } catch (err) {
      alert((err as Error).message || 'Failed to ship');
    } finally { setSaving(false); }
  };

  return (
    <div className="modal-overlay admin-modal" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="modal-card" style={{ maxWidth: 520 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h3 style={{ margin: 0 }}>Mark Order as Shipped</h3>
          <div className="muted" style={{ fontSize: 13 }}>Order: <strong>{orderId}</strong></div>
        </div>
        <form onSubmit={submit} style={{ marginTop: 12 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <label style={{ display: 'block' }}>
              <div style={{ fontSize: 13, marginBottom: 6 }}>Courier slug</div>
              <input value={slug} onChange={(e) => setSlug(e.target.value)} placeholder="e.g. lbc" />
            </label>
            <label style={{ display: 'block' }}>
              <div style={{ fontSize: 13, marginBottom: 6 }}>Tracking number</div>
              <input value={tracking} onChange={(e) => setTracking(e.target.value)} placeholder="Tracking number" />
            </label>
          </div>
          <div className="muted" style={{ marginTop: 8, fontSize: 13 }}>Tip: use the courier slug used in the shipping provider integration (e.g. lbc, j&t) so tracking links work.</div>
          <div className="modal-actions" style={{ marginTop: 14, display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
            <button type="button" className="button-ghost" onClick={onClose} disabled={saving}>Cancel</button>
            <button type="submit" className="btn-primary" disabled={saving}>{saving ? 'Marking…' : 'Mark as Shipped'}</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ShipModal;
