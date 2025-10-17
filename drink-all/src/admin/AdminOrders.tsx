import React, { useEffect, useMemo, useState } from 'react';
import fetchWithRefresh, { API_BASE_URL } from '../utils/apiService';
import { Link } from 'react-router-dom';
import ShipModal from './ShipModal';
import { FiSearch, FiFilter } from 'react-icons/fi';

interface OrderItem {
  _id: string;
  user?: any;
  items?: any[];
  status?: string;
  createdAt?: string;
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
  const pageSize = 8;
  const [page, setPage] = useState(1);
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const pageItems = filtered.slice((page - 1) * pageSize, page * pageSize);

  // quick actions and toast
  const [toast, setToast] = useState<string | null>(null);
  const [shipOpenFor, setShipOpenFor] = useState<string | null>(null);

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
          <h2>Orders</h2>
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
          <div key={o._id} className="order-card">
            <div className="order-row">
              <div>
                <div className="order-id">{o._id}</div>
                <div className="order-customer">{o.user ? `${o.user.firstname || ''} ${o.user.lastname || ''}` : '—'}</div>
              </div>
              <div className="order-meta">
                <div className={`badge status-${String(o.status || '').replace(/\s+/g, '-').toLowerCase()}`}>{o.status || '—'}</div>
                <div className={`badge payment-${String((o as any).paymentMethod || '').replace(/\s+/g, '-').toLowerCase()}`}>{(o as any).paymentMethod || '—'}</div>
              </div>
            </div>
            <div className="order-info">
              <div>{Array.isArray(o.items) ? o.items.length : '—'} items</div>
              <div className="muted">{o.createdAt ? new Date(o.createdAt).toLocaleString() : '—'}</div>
            </div>
            <div className="order-actions">
              <Link to={`/admin/orders/${o._id}`} className="btn-small">View</Link>
              <button className="btn-small" onClick={() => handleProcess(o._id, o)} style={{ marginLeft: 8 }}>Process</button>
              <button className="btn-small" onClick={() => setShipOpenFor(o._id)} style={{ marginLeft: 8 }}>Ship</button>
            </div>
          </div>
        ))}
      </div>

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
