import React, { useEffect, useMemo, useState } from 'react';
import fetchWithRefresh, { API_BASE_URL } from '../utils/apiService';
import AdminOrderModal from './AdminOrderModal';
import ShipModal from './ShipModal';
import { formatDatePH } from '../utils/formatDatePH';
import '../styles/admin-controls.css';
import { FiSearch, FiFilter, FiChevronUp, FiChevronDown } from 'react-icons/fi';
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
  // possible alternate date fields from different backends
  updatedAt?: string;
  lastUpdate?: string;
  deliveryDate?: string;
}

const AdminOrders: React.FC = () => {
  const [orders, setOrders] = useState<OrderItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [startDate, setStartDate] = useState<string>(() => new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().slice(0,10));
  const [endDate, setEndDate] = useState<string>(() => new Date().toISOString().slice(0,10));

  // KPIs
  const ordersInRange = useMemo(() => {
    const sd = new Date(startDate);
    const ed = new Date(endDate);
    ed.setHours(23,59,59,999);
    return orders.filter(o => {
      const d = new Date(o.createdAt || o.updatedAt || 0);
      // compare using UTC timestamps (dates may be stored as ISO strings)
      return d >= sd && d <= ed;
    });
  }, [orders, startDate, endDate]);

  const totalOrders = ordersInRange.length;
  const pendingShipments = ordersInRange.filter(o => {
    const s = String(o.status || '').toLowerCase();
    return s === 'processing' || s === 'paid' || s === 'pending';
  }).length;
  const avgOrderValue = ordersInRange.reduce((s, o) => s + (Number(o.totalAmount) || 0), 0) / Math.max(1, ordersInRange.length);
  const totalRevenue = ordersInRange.reduce((s, o) => s + (Number(o.totalAmount) || 0), 0);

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
  const [dateSort, setDateSort] = useState<'desc'|'asc'>('desc');
  const togglePendingShipments = () => {
    if (statusFilter === 'Processing') setStatusFilter('All');
    else setStatusFilter('Processing');
  };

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
  // sort filtered list by selected date sort (createdAt/updatedAt/deliveryDate)
  const sortedFiltered = useMemo(() => {
    const list = [...filtered];
    const getTime = (o: any) => {
      const d = o.createdAt || o.updatedAt || o.deliveryDate || 0;
      return new Date(d).getTime() || 0;
    };
    list.sort((a: any, b: any) => {
      const ta = getTime(a);
      const tb = getTime(b);
      return dateSort === 'desc' ? tb - ta : ta - tb;
    });
    return list;
  }, [filtered, dateSort]);

  const totalPages = Math.max(1, Math.ceil(sortedFiltered.length / pageSize));
  const pageItems = sortedFiltered.slice((page - 1) * pageSize, page * pageSize);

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
            <button className="btn-small" title="Sort by date" onClick={() => { setDateSort((d) => d === 'desc' ? 'asc' : 'desc'); setPage(1); }}>
              {dateSort === 'desc' ? <FiChevronDown /> : <FiChevronUp />}
            </button>
          </div>
        </div>
      </div>

      {loading && <div className="admin-loading">Loading…</div>}
      {error && <div className="error">{error}</div>}
      {!loading && filtered.length === 0 && <div className="admin-loading">No orders found.</div>}

      {/* KPI summary */}
      <div style={{ marginBottom: 12 }}>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 8 }}>
          <label>Start: <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} /></label>
          <label>End: <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} /></label>
          <button className="btn-small" onClick={async () => { setLoading(true); try { const r = await fetchWithRefresh(`${API_BASE_URL}/api/admin/orders`, { method: 'GET' }); const d = await r.json().catch(() => ({})); setOrders(Array.isArray(d?.orders) ? d.orders : orders); } catch {} finally { setLoading(false); } }}>Refresh</button>
          <button className="btn-small" onClick={() => {
            // Export Pending Shipments in range
            const rows = ordersInRange.filter(o => { const s = String(o.status || '').toLowerCase(); return s === 'processing' || s === 'paid' || s === 'pending'; }).map(o => ({ id: o._id, date: formatDatePH(o.createdAt || o.updatedAt || ''), amount: o.totalAmount || 0, status: o.status || '', customerId: o.user?._id || '', method: o.paymentMethod || '' }));
            if (!rows.length) return alert('No pending shipments to export');
            const header = ['id','date','amount','status','customerId','method'];
            const rowStrings = rows.map(r => header.map(h => `"${String((r as any)[h] ?? '').replace(/"/g,'""')}"`).join(','));
            const csv = [header.join(',')].concat(rowStrings).join('\n'); const blob = new Blob([csv], { type: 'text/csv' }); const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = `pending_shipments_${startDate}_${endDate}.csv`; document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
          }}>Export Pending CSV</button>
        </div>
  <div className="kpis">
        <div className="kpi-card">
          <div className="kpi-title">Total Orders</div>
          <div className="kpi-value">{totalOrders}</div>
          <div className="kpi-sub">Orders in selected view</div>
        </div>
        <div className={`kpi-card clickable ${statusFilter === 'Processing' ? 'active' : ''}`} role="button" tabIndex={0} onClick={togglePendingShipments} onKeyDown={(e) => { if (e.key === 'Enter') togglePendingShipments(); }}>
          <div className="kpi-title">Pending Shipments</div>
          <div className="kpi-value">{pendingShipments}</div>
          <div className="kpi-sub">Processing / Paid</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-title">Avg Order</div>
          <div className="kpi-value">{isNaN(avgOrderValue) ? '—' : `₱${avgOrderValue.toFixed(2)}`}</div>
          <div className="kpi-sub">Average order value</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-title">Revenue</div>
          <div className="kpi-value">{formatPrice(totalRevenue)}</div>
          <div className="kpi-sub">Total order value</div>
        </div>
        </div>
      </div>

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
              <div className="muted order-date">{o.createdAt ? formatDatePH(o.createdAt) : '—'}</div>
            </div>

            {Array.isArray(o.items) && o.items.length > 0 && (
              <div style={{ marginTop: 8 }} onClick={(e) => e.stopPropagation()}>
                <button
                  className="pill-toggle"
                  onClick={(e) => { e.stopPropagation(); setExpandedItems((s) => ({ ...s, [o._id]: !s[o._id] })); }}
                  aria-pressed={!!expandedItems[o._id]}
                >
                  {expandedItems[o._id] ? 'Hide items' : `Show items (${o.items.length})`}
                </button>
                {expandedItems[o._id] && (
                  <ul style={{ marginTop: 8, paddingLeft: 0 }}>
                    {o.items.map((it: any) => (
                      <li key={it._id} style={{ marginBottom: 8, display: 'flex', gap: 12, alignItems: 'center' }}>
                        <img src={it.productId?.image || ''} alt={it.productId?.name || ''} style={{ width: 56, height: 44, objectFit: 'cover', borderRadius: 6, background: '#f3f4f6' }} />
                        <div style={{ flex: 1 }}>
                          <div style={{ fontWeight: 600 }}>{it.productId?.name || it.productId || 'Unnamed'}</div>
                          <div className="muted" style={{ fontSize: 13 }}>{it.productId?.category || ''}</div>
                        </div>
                        <div style={{ textAlign: 'right', minWidth: 140 }}>
                          <div>{formatPrice((it.price || 0) * (it.quantity || 1))}</div>
                          <div className="muted" style={{ fontSize: 13 }}>{it.quantity} × {formatPrice(it.price)}</div>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
            <div className="order-actions" onClick={(e) => e.stopPropagation()} style={{ display: 'flex', gap: 8 }}>
              <button className="btn-outline" onClick={() => setViewOrderId(o._id)}>Details</button>
              <button className="btn-primary" onClick={() => handleProcess(o._id, o)}>Process</button>
              <button className="btn-cta" onClick={() => setShipOpenFor(o._id)}>Ship</button>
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
