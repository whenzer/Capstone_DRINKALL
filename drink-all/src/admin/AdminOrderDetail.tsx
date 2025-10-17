import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import fetchWithRefresh, { API_BASE_URL } from '../utils/apiService';
import ShipModal from './ShipModal';

const AdminOrderDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [order, setOrder] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [shipOpen, setShipOpen] = useState(false);
  const [processingAction, setProcessingAction] = useState(false);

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
      {loading && <div className="admin-loading">Loading…</div>}
      {error && <div className="error">{error}</div>}
      {order && (
        <div className="card" style={{ marginTop: 12 }}>
          <h2 style={{ marginTop: 0 }}>Order {order._id}</h2>
          <p><strong>Status:</strong> {order.status}</p>
          <p><strong>Payment:</strong> {order.paymentMethod || 'Unknown'}</p>
          <p><strong>Customer:</strong> {order.user?.firstname} {order.user?.lastname}</p>
          <h3>Items</h3>
          <ul style={{ paddingLeft: 18 }}>
            {Array.isArray(order.items) ? order.items.map((it: any) => (
              <li key={it._id || it.productId}>{it.productId?.name || it.productId || it._id} × {it.quantity}</li>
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
