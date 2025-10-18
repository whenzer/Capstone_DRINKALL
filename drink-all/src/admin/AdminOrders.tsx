import React, { useEffect, useMemo, useState } from 'react';
import fetchWithRefresh, { API_BASE_URL } from '../utils/apiService';
import AdminOrderModal from './AdminOrderModal';
import ShipModal from './ShipModal';
import parseMeasurementToMl from '../utils/volume';
import { formatDatePH } from '../utils/formatDatePH';
import '../styles/admin-controls.css';
import { FiSearch, FiFilter, FiChevronUp, FiChevronDown } from 'react-icons/fi';
import { PiShoppingBag } from 'react-icons/pi';
import { IoIosRefresh } from 'react-icons/io';
import { BiSolidFileExport } from 'react-icons/bi';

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
    // Only include orders that are already processing or paid (exclude Pending)
    return s === 'processing' || s === 'paid';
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

  // UI standardization: status tags and action button sizes
  const STATUS_TAG_STYLE: React.CSSProperties = { color: '#000', border: '1px solid #000', background: 'transparent' };
  const ACTION_BTN_STYLE: React.CSSProperties = { minWidth: 92, height: 36, padding: '8px 12px', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', lineHeight: 1 };
  const formatPrice = (value: any) => {
    const v = Number(value) || 0;
    try { return v.toLocaleString('en-PH', { style: 'currency', currency: 'PHP', minimumFractionDigits: 2 }); } catch { return `₱${v.toFixed(2)}`; }
  };

  // Approximate densities (kg per liter) by category. Tune as needed.
  const CATEGORY_DENSITY: { [key: string]: number } = {
    spirits: 0.95, // typical spirit mixture density (approx)
    wine: 1.00,
    beer: 1.01,
    'non-alcoholic': 1.00,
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

  const handleReevaluate = async () => {
    if (!confirm('Re-evaluate order statuses for all orders? This will trigger backend checks and may update order statuses. Continue?')) return;
    setLoading(true);
    try {
      const res = await fetchWithRefresh(`${API_BASE_URL}/api/admin/reevaluate-orders`, { method: 'POST' });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.message || `Re-evaluate failed (${res.status})`);
      showToast(data?.message || 'Re-evaluation started');
      // reload orders
      const r2 = await fetchWithRefresh(`${API_BASE_URL}/api/admin/orders`, { method: 'GET' });
      const d2 = await r2.json().catch(() => ({}));
      setOrders(Array.isArray(d2?.orders) ? d2.orders : orders);
    } catch (err) {
      showToast((err as Error).message || 'Failed to re-evaluate orders');
    } finally {
      setLoading(false);
    }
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
        <div className="orders-controls-row">
          <div className="date-range">
            <div className="date-field">
              <span className="label">Start</span>
              <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
            </div>
            <div className="date-field">
              <span className="label">End</span>
              <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
            </div>
          </div>
          <div className="control-actions">
            <button className="btn-small with-icon" onClick={async () => { setLoading(true); try { const r = await fetchWithRefresh(`${API_BASE_URL}/api/admin/orders`, { method: 'GET' }); const d = await r.json().catch(() => ({})); setOrders(Array.isArray(d?.orders) ? d.orders : orders); } catch {} finally { setLoading(false); } }}>
              <IoIosRefresh />
              <span>Refresh</span>
            </button>
            <button className="btn-small" onClick={handleReevaluate}>Re-evaluate</button>
            <button className="btn-small with-icon" onClick={() => {
            // Export Processing / Paid Shipments in range — only include orders that are processing or paid (exclude Pending)
            const filtered = ordersInRange.filter(o => { const s = String(o.status || '').toLowerCase(); return s === 'processing' || s === 'paid'; });
            const rows = filtered.map(o => {
              // Compute items total and weight
              let itemsTotal = 0;
              let weightKg = 0;
              let itemsSkipped = 0; // count of item units without valid measurement
              if (Array.isArray(o.items)) {
                for (const it of o.items) {
                  const qty = Number(it.quantity) || 0;
                  const unitPrice = Number(it.price) || 0;
                  itemsTotal += unitPrice * qty;

                  // measurement may be on productId (populated) or on the item itself
                  const measurement = it.productId?.measurement || it.measurement || '';
                  const category = (it.productId?.category || '').toLowerCase();
                  const vol = parseMeasurementToMl(measurement, category || null);
                  if (vol.ml) {
                    const liters = vol.ml / 1000;
                    const density = CATEGORY_DENSITY[category] ?? 1.0;
                    weightKg += liters * density * qty;
                  } else {
                    itemsSkipped += qty;
                  }
                }
              }

              const shippingFee = Number(o.shippingFee) || 0;

              return {
                id: o._id,
                date: formatDatePH(o.createdAt || o.updatedAt || ''),
                itemsTotal: itemsTotal,
                shippingFee: shippingFee,
                weightKg: Math.round((weightKg + Number.EPSILON) * 1000) / 1000,
                itemsSkipped: itemsSkipped,
                amount: o.totalAmount || 0,
                status: o.status || '',
                customerId: o.user?._id || '',
                customerName: o.user ? `${o.user.firstname || ''} ${o.user.lastname || ''}`.trim() : '',
                customerEmail: o.user?.email || '',
                customerContact: o.user?.contact || '',
                shippingAddress: o.shippingAddress || o.user?.address || '',
                method: o.paymentMethod || ''
              };
            });

            if (!rows.length) return alert('No processing shipments to export');
            const header = ['id','date','itemsTotal','shippingFee','amount', 'weightKg','itemsSkipped','status','customerId','customerName','customerEmail','customerContact','shippingAddress','method'];
            const rowStrings = rows.map(r => header.map(h => `"${String((r as any)[h] ?? '').replace(/"/g,'""')}"`).join(','));

            // Compute totals for numeric columns
            const totals: Record<string, number> = {};
            for (const h of header) totals[h] = 0;
            for (const r of rows) {
              for (const key of ['itemsTotal','shippingFee','weightKg','itemsSkipped','amount']) {
                totals[key] = (totals[key] || 0) + (Number((r as any)[key]) || 0);
              }
            }

            const totalRowObj: Record<string, any> = {};
            for (const h of header) totalRowObj[h] = '';
            totalRowObj['id'] = 'TOTAL';
            totalRowObj['itemsTotal'] = totals['itemsTotal'];
            totalRowObj['shippingFee'] = totals['shippingFee'];
            totalRowObj['weightKg'] = Math.round((totals['weightKg'] + Number.EPSILON) * 1000) / 1000;
            totalRowObj['itemsSkipped'] = totals['itemsSkipped'];
            totalRowObj['amount'] = totals['amount'];
            // overallTotal column removed; overall totals can be derived from itemsTotal + shippingFee if needed

            const totalRowString = header.map(h => `"${String((totalRowObj as any)[h] ?? '').replace(/"/g,'""')}"`).join(',');

            const csv = [header.join(',')].concat(rowStrings).concat([totalRowString]).join('\n'); const blob = new Blob([csv], { type: 'text/csv' }); const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = `Processing_shipments_${startDate}_${endDate}.csv`; document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
          }}>
              <BiSolidFileExport />
              <span>Export Processing CSV</span>
            </button>
          </div>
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
                <div className={`badge status-${String(o.status || '').replace(/\s+/g, '-').toLowerCase()}`} style={STATUS_TAG_STYLE}>{o.status || '—'}</div>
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
            <div className="order-actions" onClick={(e) => e.stopPropagation()} style={{ display: 'flex', gap: 8, marginTop: 'auto' }}>
              <button className="btn-outline" style={ACTION_BTN_STYLE} onClick={() => setViewOrderId(o._id)}>Details</button>
              <button className="btn-primary" style={ACTION_BTN_STYLE} onClick={() => handleProcess(o._id, o)}>Process</button>
              <button className="btn-cta" style={ACTION_BTN_STYLE} onClick={() => setShipOpenFor(o._id)}>Ship</button>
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
