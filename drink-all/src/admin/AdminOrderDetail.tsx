import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import fetchWithRefresh, { API_BASE_URL } from '../utils/apiService';
import ShipModal from './ShipModal';
import { formatDatePH } from '../utils/formatDatePH';

const AdminOrderDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [order, setOrder] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [shipOpen, setShipOpen] = useState(false);
  const [processingAction, setProcessingAction] = useState(false);

  const formatPrice = (v: any) => { const n = Number(v) || 0; try { return n.toLocaleString('en-PH', { style: 'currency', currency: 'PHP', minimumFractionDigits: 2 }); } catch { return `₱${n.toFixed(2)}`; } };

  const formatShippingAddress = (address: any): string => {
    if (!address) return '';
    if (typeof address === 'string') return address;
    const parts = [address.street, address.city, address.province, address.zipcode, address.country].filter(Boolean);
    return parts.join(', ');
  };

  const load = async () => {
    if (!id) return;
    setLoading(true);
    try {
      const res = await fetchWithRefresh(`${API_BASE_URL}/api/admin/order/${id}`, { method: 'GET' });
      if (!res.ok) throw new Error(`Failed to load order (${res.status})`);
      const data = await res.json();
      setOrder(data?.order || null);
    } catch (err) {
      setError((err as Error).message || 'Failed to load order');
    } finally { setLoading(false); }
  };

  useEffect(() => { load(); }, [id]);

  return (
    <div className="admin-panel container">
      <div className="admin-panel-header">
        <button onClick={() => navigate(-1)} className="button-ghost">Back</button>
        <div>
          {/* Action buttons: Process / Ship (availability depends on status and payment method) */}
          {(() => {
            const shipAllowed = ['Pending', 'Paid', 'Processing'];
            const canShip = order && shipAllowed.includes(order.status);

            // Compute processing availability based on payment method
            let canProcess = false;
            if (order) {
              const pm = String(order.paymentMethod || '').toLowerCase();
              if (pm.includes('card')) {
                // Card payments: only process after Paid
                canProcess = order.status === 'Paid';
              } else if (pm.includes('cash') || pm.includes('cod')) {
                // Cash on Delivery: can process while still Pending
                canProcess = order.status === 'Pending';
              } else {
                // default conservative rule
                canProcess = order.status === 'Paid';
              }
            }

            return (
              <>
                {canProcess ? (
                  <button
                    className="btn-secondary"
                    onClick={async () => {
                      if (!id) return;
                      if (!confirm('Mark order as Processing?')) return;
                      setProcessingAction(true);
                      try {
                        const res = await fetchWithRefresh(`${API_BASE_URL}/api/admin/order/${id}/process`, { method: 'POST' });
                        const data = await res.json().catch(() => ({}));
                        if (!res.ok) throw new Error(data?.message || `Process failed (${res.status})`);
                        alert(data?.message || 'Order marked as Processing');
                        await load();
                      } catch (err) { alert((err as Error).message || 'Failed to process order'); }
                      finally { setProcessingAction(false); }
                    }}
                    disabled={processingAction}
                    title={processingAction ? 'Processing…' : ''}
                  >
                    {processingAction ? 'Processing…' : 'Mark as Processing'}
                  </button>
                ) : (
                  <button className="btn-secondary" disabled title={order ? String(order.paymentMethod || '') : 'Unavailable'}>
                    Mark as Processing
                  </button>
                )}

                <button
                  className="btn-primary"
                  onClick={() => { if (canShip) setShipOpen(true); }}
                  disabled={!canShip}
                  title={!canShip ? 'Can only mark as shipped when status is Pending, Paid or Processing' : ''}
                >
                  Mark as Shipped
                </button>
              </>
            );
          })()}
        </div>
      </div>
      {loading && <div className="admin-loading"></div>}
      {error && <div className="error">{error}</div>}
      {order && (
        <div className="card" style={{ marginTop: 12 }}>
          <h2 style={{ marginTop: 0 }}>Order {order._id}</h2>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: 16 }}>
            <div>
              <p><strong>Status:</strong> <span className={`badge status-${String(order.status || '').replace(/\s+/g,'-').toLowerCase()}`} style={{ color: '#000', border: '1px solid #000', background: 'transparent' }}>{order.status}</span></p>
              <p><strong>Payment:</strong> {order.paymentMethod || 'Unknown'}</p>
              <p><strong>Customer:</strong> {order.user?.firstname || ''} {order.user?.lastname || ''}</p>
              <div className="muted" style={{ marginTop: 8 }}>{order.user?.email} · {order.user?.contact} · Age: {order.user?.age} </div>
              <div style={{ marginTop: 8 }}>
                <strong>Address:</strong> {formatShippingAddress(order.shippingAddress) || (order.user?.shippingAddresses && order.user.shippingAddresses.length ? formatShippingAddress(order.user.shippingAddresses[0]) : order.user?.address) || '—'}
              </div>
              <div style={{ marginTop: 12 }}>
                <strong>Shipping</strong>
                <div className="muted">Courier: {order.slug || '—'} · Tracking: {order.shippingTrackingNumber || '—'}</div>
                <div className="muted">Fee: {formatPrice(order.shippingFee)}</div>
              </div>
              <div style={{ marginTop: 12 }}>
                <strong>Dates</strong>
                <div className="muted">Created: {formatDatePH(order.createdAt)}</div>
                {order.updatedAt && <div className="muted">Updated: {formatDatePH(order.updatedAt)}</div>}
                {order.deliveryDate && <div className="muted">Delivery: {formatDatePH(order.deliveryDate)}</div>}
              </div>
            </div>

            <aside style={{ borderLeft: '1px solid #e5e7eb', paddingLeft: 12 }}>
              <div style={{ fontSize: 13, color: '#6b7280' }}>Order totals</div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 8 }}><div>Items</div><div>{formatPrice((order.totalAmount || 0) - (order.shippingFee || 0))}</div></div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}><div>Shipping</div><div>{formatPrice(order.shippingFee)}</div></div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700, marginTop: 8 }}><div>Total Paid</div><div>{formatPrice(order.totalAmount)}</div></div>
            </aside>
          </div>

          <h3 style={{ marginTop: 16 }}>Items</h3>
          <ul style={{ paddingLeft: 0, listStyle: 'none' }}>
            {Array.isArray(order.items) ? order.items.map((it: any) => (
              <li key={it._id || it.productId} style={{ marginBottom: 12, display: 'flex', gap: 12, alignItems: 'center' }}>
                {it.productId?.image ? <img src={it.productId.image} alt={it.productId?.name} style={{ width: 84, height: 64, objectFit: 'cover', borderRadius: 8 }} /> : <div style={{ width: 84, height: 64, background: '#f3f4f6', borderRadius: 8 }} />}
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600 }}>{it.productId?.name || it.productId || 'Unnamed product'}</div>
                  <div className="muted">{it.productId?.meta?.category || it.productId?.category || ''} · {it.productId?.measurement ? `${it.productId.measurement.num} ${it.productId.measurement.unit}` : it.productId?.measurement || ''}</div>
                </div>
                <div style={{ textAlign: 'right', minWidth: 160 }}>
                  <div>{formatPrice((it.price || 0) * (it.quantity || 1))}</div>
                  <div className="muted">{it.quantity} × {formatPrice(it.price)}</div>
                </div>
              </li>
            )) : null}
          </ul>
        </div>
      )}

      {shipOpen && id && (
        <ShipModal orderId={id!} onClose={() => setShipOpen(false)} onShipped={() => load()} />
      )}
    </div>
  );
};

export default AdminOrderDetail;
