import React, { useEffect, useMemo, useState } from 'react';
import fetchWithRefresh, { API_BASE_URL } from '../utils/apiService';
import AdminOrderModal from './AdminOrderModal';
import ShipModal from './ShipModal';
import { FiSearch, FiFilter } from 'react-icons/fi';
import { PiShoppingBag } from 'react-icons/pi';

interface OrderItem {
  _id: string;
  user?: any;
  items?: any[];
  status?: string;
  createdAt?: string;
  totalAmount?: number;
  shippingAddress?: string;
  shippingFee?: number;
  shippingTrackingNumber?: string;
  paymentMethod?: string;
  slug?: string;
  paymentIntentId?: string;
}

const AdminOrders: React.FC = () => {
  const [orders, setOrders] = useState<OrderItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        const res = await fetchWithRefresh(`${API_BASE_URL}/api/admin/orders`, { method: 'GET' });
        if (!res.ok) throw new Error(`Failed to load orders (${res.status})`);
        const data = await res.json();
        setOrders(Array.isArray(data?.orders) ? data.orders : []);
      } catch (err) {
        setError((err as Error).message || 'Failed to load orders');
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('All');

  const statuses = useMemo(() => {
    const s = new Set<string>();
    orders.forEach((o) => { if (o.status) s.add(o.status); });
    return ['All', ...Array.from(s)];
  }, [orders]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return orders.filter((o) => {
      if (statusFilter !== 'All' && o.status !== statusFilter) return false;
      if (!q) return true;
      const name = o.user ? `${o.user.firstname || ''} ${o.user.lastname || ''}`.toLowerCase() : '';
      return (o._id || '').toLowerCase().includes(q) || name.includes(q) || String((o as any).paymentMethod || '').toLowerCase().includes(q);
    });
  }, [orders, query, statusFilter]);

  // pagination
  const pageSize = 9;
  const [page, setPage] = useState(1);
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const pageItems = filtered.slice((page - 1) * pageSize, page * pageSize);

  // quick actions and toast
  const [toast, setToast] = useState<string | null>(null);
  const [shipOpenFor, setShipOpenFor] = useState<string | null>(null);
  const [expandedItems, setExpandedItems] = useState<Record<string, boolean>>({});
  const [viewOrderId, setViewOrderId] = useState<string | null>(null);

  const formatPrice = (value: any) => {
    const v = Number(value) || 0;
    try { return v.toLocaleString('en-PH', { style: 'currency', currency: 'PHP', minimumFractionDigits: 2 }); } catch { return `₱${v.toFixed(2)}`; }
  };

  const showToast = (msg: string) => { setToast(msg); setTimeout(() => setToast(null), 3500); };

  const handleProcess = async (orderId: string, o: any) => {
    // determine if allowed: reuse same rules as AdminOrderDetail
    const pm = String(o.paymentMethod || '').toLowerCase();
    let canProcess = false;
    if (pm.includes('card')) canProcess = o.status === 'Paid';
    else if (pm.includes('cash') || pm.includes('cod')) canProcess = o.status === 'Pending';
    else canProcess = o.status === 'Paid';
    if (!canProcess) { showToast('Cannot process this order at its current status/payment'); return; }
    if (!confirm('Mark order as Processing?')) return;
    try {
      const res = await fetchWithRefresh(`${API_BASE_URL}/api/admin/order/${orderId}/process`, { method: 'POST' });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.message || `Process failed (${res.status})`);
      showToast(data?.message || 'Order marked as Processing');
      // reload orders
      const r2 = await fetchWithRefresh(`${API_BASE_URL}/api/admin/orders`, { method: 'GET' });
      const d2 = await r2.json().catch(() => ({}));
      setOrders(Array.isArray(d2?.orders) ? d2.orders : orders);
    } catch (err) { showToast((err as Error).message || 'Failed to process'); }
  };


  return (
    <div className="admin-panel container">
      <div className="admin-panel-header">
        <div>
          <h2 style={{ display: 'flex', alignItems: 'center', gap: 8 }}><PiShoppingBag /> Orders</h2>
          <div className="admin-sub">Manage orders, shipments and statuses</div>
        </div>

        <div className="orders-toolbar">
          <div className="search">
            <FiSearch />
            <input placeholder="Search by ID, customer or payment" value={query} onChange={(e) => setQuery(e.target.value)} />
          </div>
          <div className="filters">
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
              {statuses.map((s) => (<option key={s} value={s}>{s}</option>))}
            </select>
            <button className="btn-small"><FiFilter /> Filter</button>
          </div>
        </div>
      </div>

      {loading && <div className="admin-loading">Loading…</div>}
      {error && <div className="error">{error}</div>}
      {!loading && filtered.length === 0 && <div className="admin-loading">No orders found.</div>}

      <div className="orders-grid">
        {pageItems.map((o) => (
          <div key={o._id} className="order-card clickable" onClick={() => setViewOrderId(o._id)} role="button" tabIndex={0} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') setViewOrderId(o._id); }}>
            <div className="order-row">
              <div>
                <div className="order-id">{o._id}</div>
                  <div className="order-customer">{o.user ? `${o.user.firstname || ''} ${o.user.lastname || ''}` : '—'}</div>
                  <div className="muted" style={{ marginTop: 4 }}>{o.user?.address ? (o.user.address.length > 60 ? `${o.user.address.slice(0,60)}…` : o.user.address) : ''}</div>
              </div>
              <div className="order-meta">
                <div className={`badge status-${String(o.status || '').replace(/\s+/g, '-').toLowerCase()}`}>{o.status || '—'}</div>
                <div className={`badge payment-${String((o as any).paymentMethod || '').replace(/\s+/g, '-').toLowerCase()}`}>{(o as any).paymentMethod || '—'}</div>
              </div>
            </div>
            <div className="order-info">
              <div>{Array.isArray(o.items) ? o.items.length : '—'} items • <strong>{formatPrice((o as any).totalAmount)}</strong></div>
              <div className="muted order-date">{o.createdAt ? new Date(o.createdAt).toLocaleString() : '—'}</div>
            </div>

            {Array.isArray(o.items) && o.items.length > 0 && (
              <div style={{ marginTop: 8 }} onClick={(e) => e.stopPropagation()}>
                <a
                  href="#"
                  className="link-button"
                  role="button"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setExpandedItems((s) => ({ ...s, [o._id]: !s[o._id] }));
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      e.stopPropagation();
                      setExpandedItems((s) => ({ ...s, [o._id]: !s[o._id] }));
                    }
                  }}
                >
                  {expandedItems[o._id] ? 'Hide items' : 'Show items'}
                </a>
                {expandedItems[o._id] && (
                  <ul style={{ marginTop: 8 }}>
                    {o.items.map((it: any) => (
                      <li key={it._id} style={{ marginBottom: 6 }}>
                        <div><strong>{it.productId?.name || 'Unnamed product'}</strong> — {it.productId?.category || ''}</div>
                        <div className="muted">Qty: {it.quantity} · Unit: {formatPrice(it.price)} · Line: {formatPrice((it.price || 0) * (it.quantity || 1))}</div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
            <div className="order-actions" onClick={(e) => e.stopPropagation()}>
              <button className="btn-small" onClick={() => setViewOrderId(o._id)}>View</button>
              <button className="btn-small" onClick={() => handleProcess(o._id, o)} style={{ marginLeft: 8 }}>Process</button>
              <button className="btn-small" onClick={() => setShipOpenFor(o._id)} style={{ marginLeft: 8 }}>Ship</button>
            </div>
          </div>
        ))}
      </div>

      {viewOrderId && (
        <AdminOrderModal orderId={viewOrderId} onClose={() => setViewOrderId(null)} onUpdated={async () => { setViewOrderId(null); const r = await fetchWithRefresh(`${API_BASE_URL}/api/admin/orders`, { method: 'GET' }); const d = await r.json().catch(() => ({})); setOrders(Array.isArray(d?.orders) ? d.orders : orders); }} />
      )}

      <div className="pagination">
        <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page <= 1}>Prev</button>
        <div style={{ padding: '6px 10px', alignSelf: 'center' }}>Page {page} / {totalPages}</div>
        <button onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={page >= totalPages}>Next</button>
      </div>

      <div className="toast-container">
        {toast && <div className="toast">{toast}</div>}
      </div>

      {shipOpenFor && (
        <ShipModal orderId={shipOpenFor} onClose={() => setShipOpenFor(null)} onShipped={async () => {
          setShipOpenFor(null);
          // reload orders briefly
          const r = await fetchWithRefresh(`${API_BASE_URL}/api/admin/orders`, { method: 'GET' });
          const d = await r.json().catch(() => ({}));
          setOrders(Array.isArray(d?.orders) ? d.orders : orders);
        }} />
      )}
    </div>
  );
};

export default AdminOrders;
