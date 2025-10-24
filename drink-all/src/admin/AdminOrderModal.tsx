import React, { useEffect, useState } from 'react';
import fetchWithRefresh, { API_BASE_URL } from '../utils/apiService';
import ShipModal from './ShipModal';
import { formatDatePH } from '../utils/formatDatePH';

interface Props { orderId: string; onClose: () => void; onUpdated?: () => void }

const AdminOrderModal: React.FC<Props> = ({ orderId, onClose, onUpdated }) => {
  const [order, setOrder] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [processing, setProcessing] = useState(false);
  const [shipOpen, setShipOpen] = useState(false);

  // UI: status badge styling consistent with AdminOrders
  const STATUS_TAG_STYLE: React.CSSProperties = { color: '#000', border: '1px solid #000', background: 'transparent' };

  useEffect(() => { load(); }, [orderId]);

  const load = async () => {
    setLoading(true); setError(null);
    try {
      const res = await fetchWithRefresh(`${API_BASE_URL}/api/admin/order/${orderId}`, { method: 'GET' });
      if (!res.ok) throw new Error(`Failed to load order (${res.status})`);
      const data = await res.json();
      setOrder(data.order || null);
    } catch (err) { setError((err as Error).message || 'Failed to load order'); }
    finally { setLoading(false); }
  };

  const formatPrice = (v: any) => { const n = Number(v) || 0; try { return n.toLocaleString('en-PH', { style: 'currency', currency: 'PHP', minimumFractionDigits: 2 }); } catch { return `₱${n.toFixed(2)}`; } };

  const handleProcess = async () => {
    if (!order) return;
    // same rules: card -> require Paid, COD -> allow Pending
    const pm = String(order.paymentMethod || '').toLowerCase();
    if ((pm.includes('card') && order.status !== 'Paid')) { alert('Card payment but not yet paid'); return; }
    if (!confirm('Mark order as Processing?')) return;
    setProcessing(true);
    try {
      const res = await fetchWithRefresh(`${API_BASE_URL}/api/admin/order/${orderId}/process`, { method: 'POST' });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.message || `Process failed (${res.status})`);
      alert(data?.message || 'Order marked as Processing');
      await load();
      if (onUpdated) onUpdated();
    } catch (err) { alert((err as Error).message || 'Failed to process'); }
    finally { setProcessing(false); }
  };

  return (
    <div className="modal-overlay admin-modal" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="modal-card order-detail" role="dialog" aria-modal style={{ maxHeight: '80vh', display: 'flex', flexDirection: 'column' }}>
        <button className="modal-close" onClick={onClose}>×</button>
        {loading && <div style={{ padding: 16 }}>Loading…</div>}
        {error && <div className="error" style={{ padding: 16 }}>{error}</div>}
        {order && (
          <>
            <div style={{ padding: 16, overflow: 'auto', flex: 1 }}>
              <h3 style={{ marginTop: 0 }}>Order {order._id}</h3>
              <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
                <div className={`badge status-${String(order.status||'').replace(/\s+/g,'-').toLowerCase()}`} style={STATUS_TAG_STYLE}>{order.status}</div>
                <div className={`badge payment-${String(order.paymentMethod||'').replace(/\s+/g,'-').toLowerCase()}`}>{order.paymentMethod}</div>
                <div style={{ marginLeft: 'auto' }}>{formatPrice(order.totalAmount)}</div>
              </div>

              <div style={{ marginTop: 8, color: '#555' }}>
                <small>Created: {formatDatePH(order.createdAt)}</small>
                {order.updatedAt && <small style={{ marginLeft: 12 }}>Updated: {formatDatePH(order.updatedAt)}</small>}
              </div>

              <section style={{ marginTop: 12 }}>
                <h4>Customer</h4>
                <div>{order.user?.firstname} {order.user?.lastname}</div>
                <div className="muted">{order.user?.email} · {order.user?.contact} · Age: {order.user?.age} </div>
                <div style={{ marginTop: 8 }}><strong>Customer address:</strong> {order.user?.address || '—'}</div>
                {order.user?.idcard && (
                  <div style={{ marginTop: 12 }}>
                    <strong>ID Card:</strong>
                    <div style={{ marginTop: 8 }}>
                      <img
                        src={order.user.idcard}
                        alt="Customer ID Card"
                        style={{
                          maxWidth: '100%',
                          maxHeight: '300px',
                          borderRadius: '8px',
                          border: '1px solid #e5e7eb',
                          boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
                        }}
                      />
                    </div>
                  </div>
                )}
              </section>

              <section style={{ marginTop: 12 }}>
                <h4>Shipping</h4>
                <div>Address: {order.shippingAddress || '—'}</div>
                <div>Fee: {formatPrice(order.shippingFee)} · Tracking: {order.shippingTrackingNumber || '—'}</div>
                <div>Courier slug: {order.slug || '—'}</div>
              </section>

              <section style={{ marginTop: 12 }}>
                <h4>Items</h4>
                <ul style={{ paddingLeft: 0, listStyle: 'none' }}>
                  {Array.isArray(order.items) ? order.items.map((it: any) => (
                    <li key={it._id} style={{ marginBottom: 8 }}>
                      <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                        {it.productId?.image ? <img src={it.productId.image} alt={it.productId.name} style={{ width: 64, height: 48, objectFit: 'cover', borderRadius: 6 }} /> : null}
                        <div>
                          <strong>{it.productId?.name || 'Unnamed product'}</strong>
                          <div className="muted">ID: {typeof it.productId === 'string' ? it.productId : (it.productId?._id || '\u0014')}</div>
                          <div className="muted">{it.productId?.category || ''} · {it.productId?.measurement || ''}</div>
                          <div className="muted">Qty: {it.quantity} · Unit: {formatPrice(it.price)} · Line: {formatPrice((it.price||0) * (it.quantity||1))}</div>
                        </div>
                      </div>
                    </li>
                  )) : <li>No items</li>}
                </ul>
              </section>
            </div>

            <div style={{ borderTop: '1px solid #e5e7eb', padding: 12, display: 'flex', gap: 8, justifyContent: 'flex-end', flexShrink: 0, background: '#fff' }}>
              <button className="button-ghost" onClick={onClose}>Close</button>
              <button className="btn-secondary" onClick={handleProcess} disabled={processing}>{processing ? 'Processing…' : 'Mark as Processing'}</button>
              <button className="btn-primary" onClick={() => setShipOpen(true)}>Mark as Shipped</button>
            </div>
          </>
        )}

        {shipOpen && (
          <ShipModal orderId={orderId} onClose={() => setShipOpen(false)} onShipped={async () => { setShipOpen(false); await load(); if (onUpdated) onUpdated(); }} />
        )}
      </div>
    </div>
  );
};

export default AdminOrderModal;
