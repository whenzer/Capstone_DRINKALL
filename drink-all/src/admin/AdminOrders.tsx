import React, { useEffect, useMemo, useState } from 'react';
import fetchWithRefresh, { API_BASE_URL } from '../utils/apiService';
import AdminOrderModal from './AdminOrderModal';
import ShipModal from './ShipModal';
import parseMeasurementToMl from '../utils/volume';
import { formatDatePH } from '../utils/formatDatePH';

import { 
  MdShoppingBag, 
  MdRefresh, 
  MdFileDownload, 
  MdSearch, 
  MdFilterList,
  MdTrendingUp,
  MdAttachMoney,
  MdLocalShipping,
  MdVisibility,
  MdPlayArrow,
  MdSend
} from 'react-icons/md';
import { 
  FiSearch, 
  FiFilter, 
  FiChevronUp, 
  FiChevronDown,
  FiRefreshCw,
  FiDownload,
  FiEye,
  FiPlay,
  FiSend,
  FiCalendar
} from 'react-icons/fi';
import { PiShoppingBag } from 'react-icons/pi';
import { IoIosRefresh } from 'react-icons/io';
import { BiSolidFileExport } from 'react-icons/bi';
import '../styles/admin-orders.css'
import '../styles/admin-dashboard.css'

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
  const ACTION_BTN_STYLE: React.CSSProperties = { minWidth: 92, height: 36, padding: '8px 12px', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', lineHeight: 1, gap: 6 };
  const formatPrice = (value: any) => {
    const v = Number(value) || 0;
    try { return v.toLocaleString('en-PH', { style: 'currency', currency: 'PHP', minimumFractionDigits: 2 }); } catch { return `₱${v.toFixed(2)}`; }
  };

  // Helper: map status to ador-badge variants
  function getStatusBadgeClass(s: string): string {
    const v = (s || '').toLowerCase();
    switch (v) {
      case 'pending': return 'status-pending';
      case 'paid': return 'status-paid';
      case 'processing': return 'status-processing';
      case 'shipped':
      case 'out for delivery':
      case 'in transit': return 'status-in-transit';
      case 'delivered': return 'status-delivered';
      default: return 'status-pending';
    }
  }

  // Helper: map payment method to ador-badge variants
  function getPaymentBadgeClass(p: string): string {
    const v = (p || '').toLowerCase();
    if (v.includes('cash') || v.includes('cod')) return 'payment-cod';
    if (v.includes('card') || v.includes('stripe')) return 'payment-card';
    return 'payment-default';
  }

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
    <div className="ador-panel">
      {/* Header Section */}
      <div className="ador-header">
        <div>
          <h2 style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <MdShoppingBag />
            Orders
          </h2>
          <div className="ador-sub">Manage orders, shipments and order statuses</div>
        </div>
        <div className="ador-actions">
          <button className="ador-btn-small" onClick={handleReevaluate}>
            <FiRefreshCw />
            Re-evaluate
          </button>
          <button className="ador-btn-small" onClick={async () => { 
            setLoading(true); 
            try { 
              const r = await fetchWithRefresh(`${API_BASE_URL}/api/admin/orders`, { method: 'GET' }); 
              const d = await r.json().catch(() => ({})); 
              setOrders(Array.isArray(d?.orders) ? d.orders : orders); 
            } catch {} finally { 
              setLoading(false); 
            } 
          }}>
            <FiRefreshCw />
            Refresh
          </button>
        </div>
      </div>

      {loading && <div className="ador-loading">Loading orders...</div>}
      {error && <div className="ador-error">{error}</div>}
      {!loading && filtered.length === 0 && <div className="ador-loading">No orders found.</div>}

      {/* Search and Filters */}
      <div className="ador-controls-row">
        <div className="ador-search">
          <FiSearch />
          <input 
            placeholder="Search by ID, customer or payment method" 
            value={query} 
            onChange={(e) => setQuery(e.target.value)} 
          />
        </div>
        <div className="ador-filters">
          <div className="control-group">
            <label className="control-label">
              <MdFilterList className="label-icon" />
              Status
            </label>
            <select 
              value={statusFilter} 
              onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
              className="status-select"
            >
              {statuses.map((s) => (<option key={s} value={s}>{s}</option>))}
            </select>
          </div>
          <button 
            className="ador-btn-small" 
            title="Sort by date" 
            onClick={() => { 
              setDateSort((d) => d === 'desc' ? 'asc' : 'desc'); 
              setPage(1); 
            }}
          >
            {dateSort === 'desc' ? <FiChevronDown /> : <FiChevronUp />}
            Sort
          </button>
        </div>
      </div>

      {/* Date Range and Export Controls */}
      <div className="ador-controls-row">
        <div className="ador-date-range">
          <div className="control-group">
            <label className="control-label">
              <FiCalendar className="label-icon" />
              Start Date
            </label>
            <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="date-input" />
          </div>
          <div className="control-group">
            <label className="control-label">
              <FiCalendar className="label-icon" />
              End Date
            </label>
            <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} className="date-input" />
          </div>
        </div>
        <div className="ador-actions">
          <button className="ador-btn-small" title="Export Processing/ Paid shipments in range" onClick={() => {
            const filtered = ordersInRange.filter(o => { const s = String(o.status || '').toLowerCase(); return s === 'processing' || s === 'paid'; });
            const rows = filtered.map(o => {
              let itemsTotal = 0;
              let weightKg = 0;
              let itemsSkipped = 0;
              if (Array.isArray(o.items)) {
                for (const it of o.items) {
                  const qty = Number(it.quantity) || 0;
                  const unitPrice = Number(it.price) || 0;
                  itemsTotal += unitPrice * qty;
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
                itemsTotal,
                shippingFee,
                weightKg: Math.round((weightKg + Number.EPSILON) * 1000) / 1000,
                itemsSkipped,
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
            if (!rows.length) { alert('No processing shipments to export'); return; }
            const header = ['id','date','itemsTotal','shippingFee','amount','weightKg','itemsSkipped','status','customerId','customerName','customerEmail','customerContact','shippingAddress','method'];
            const rowStrings = rows.map(r => header.map(h => `"${String((r as any)[h] ?? '').replace(/"/g,'""')}"`).join(','));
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
            const totalRowString = header.map(h => `"${String((totalRowObj as any)[h] ?? '').replace(/"/g,'""')}"`).join(',');
            const csv = [header.join(',')].concat(rowStrings).concat([totalRowString]).join('\n');
            const blob = new Blob([csv], { type: 'text/csv' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `Processing_shipments_${startDate}_${endDate}.csv`;
            document.body.appendChild(a);
            a.click();
            a.remove();
            URL.revokeObjectURL(url);
          }}>
            <FiDownload />
            Export Processing CSV
          </button>
        </div>
      </div>

      {/* KPI Section */}
      <div className="ador-kpis">
        <div className="ador-kpi-card">
          <div className="ador-kpi-title">Total Orders</div>
          <div className="ador-kpi-value">{totalOrders}</div>
          <div className="ador-kpi-sub">Orders in selected period</div>
        </div>
        <div 
          className={`ador-kpi-card clickable ${statusFilter === 'Processing' ? 'active' : ''}`} 
          role="button" 
          tabIndex={0} 
          onClick={togglePendingShipments} 
          onKeyDown={(e) => { if (e.key === 'Enter') togglePendingShipments(); }}
        >
          <div className="ador-kpi-title">Pending Shipments</div>
          <div className="ador-kpi-value">{pendingShipments}</div>
          <div className="ador-kpi-sub">Processing / Paid orders</div>
        </div>
        <div className="ador-kpi-card">
          <div className="ador-kpi-title">Average Order Value</div>
          <div className="ador-kpi-value">{isNaN(avgOrderValue) ? '—' : `₱${avgOrderValue.toFixed(2)}`}</div>
          <div className="ador-kpi-sub">Per order average</div>
        </div>
        <div className="ador-kpi-card">
          <div className="ador-kpi-title">Total Revenue</div>
          <div className="ador-kpi-value">{formatPrice(totalRevenue)}</div>
          <div className="ador-kpi-sub">Total order value</div>
        </div>
      </div>

      {/* Orders Grid */}
      <div className="ador-orders-grid">
        {pageItems.map((o) => (
          <div key={o._id} className="ador-order-card clickable" onClick={() => setViewOrderId(o._id)} role="button" tabIndex={0} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') setViewOrderId(o._id); }}>
            <div className="ador-order-row" style={{ paddingRight: 0 }}>
              <div>
                <div className="ador-order-id" style={{ maxWidth: 'unset', overflow: 'visible', textOverflow: 'unset' }}>{o._id}</div>
                <div className="ador-order-customer">{o.user ? `${o.user.firstname || ''} ${o.user.lastname || ''}` : 'Guest Customer'}</div>
                <div className="ador-muted" style={{ marginTop: 4, fontSize: '0.75rem' }}>
                  {o.user?.address ? (o.user.address.length > 60 ? `${o.user.address.slice(0,60)}…` : o.user.address) : 'No address provided'}
                </div>
              </div>
              <div className="ador-order-meta">
                 <div className={`ador-badge ${getStatusBadgeClass(o.status || '')}`} style={STATUS_TAG_STYLE}>
                   {o.status || 'Unknown'}
                 </div>
                 <div className={`ador-badge ${getPaymentBadgeClass((o as any).paymentMethod || '')}`}>
                   {(o as any).paymentMethod || 'Unknown'}
                 </div>
               </div>
            </div>
            
            <div className="ador-order-info">
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span style={{ fontWeight: '600', color: 'var(--gray-900)' }}>
                  {Array.isArray(o.items) ? o.items.length : 0} items
                </span>
                <span style={{ color: 'var(--gray-400)' }}>•</span>
                <span style={{ fontWeight: '700', color: 'var(--primary-color)', fontSize: '1.1rem' }}>
                  {formatPrice((o as any).totalAmount)}
                </span>
              </div>
              <div className="ador-muted">
                {o.createdAt ? formatDatePH(o.createdAt) : 'No date'}
              </div>
            </div>

            {Array.isArray(o.items) && o.items.length > 0 && (
              <div style={{ marginTop: '1rem' }} onClick={(e) => e.stopPropagation()}>
                <button
                  className="ador-pill-toggle"
                  onClick={(e) => { e.stopPropagation(); setExpandedItems((s) => ({ ...s, [o._id]: !s[o._id] })); }}
                  aria-pressed={!!expandedItems[o._id]}
                >
                  {expandedItems[o._id] ? 'Hide items' : `Show items (${o.items.length})`}
                </button>
                {expandedItems[o._id] && (
                  <div style={{ marginTop: '0.75rem', padding: '0.75rem', background: 'var(--gray-50)', borderRadius: 'var(--border-radius)', border: '1px solid var(--gray-200)' }}>
                    {o.items.map((it: any) => (
                      <div key={it._id} style={{ 
                        display: 'flex', 
                        gap: '0.75rem', 
                        alignItems: 'center', 
                        padding: '0.5rem 0',
                        borderBottom: '1px solid var(--gray-200)'
                      }}>
                        <img 
                          src={it.productId?.image || ''} 
                          alt={it.productId?.name || ''} 
                          style={{ 
                            width: 48, 
                            height: 48, 
                            objectFit: 'cover', 
                            borderRadius: 'var(--border-radius)', 
                            background: 'var(--gray-100)' 
                          }} 
                        />
                        <div style={{ flex: 1 }}>
                          <div style={{ fontWeight: '600', fontSize: '0.875rem', color: 'var(--gray-900)' }}>
                            {it.productId?.name || it.productId || 'Unnamed Product'}
                          </div>
                          <div className="ador-muted" style={{ fontSize: '0.75rem', textTransform: 'capitalize' }}>
                            {it.productId?.category || 'Uncategorized'}
                          </div>
                        </div>
                        <div style={{ textAlign: 'right', minWidth: 120 }}>
                          <div style={{ fontWeight: '600', color: 'var(--gray-900)' }}>
                            {formatPrice((it.price || 0) * (it.quantity || 1))}
                          </div>
                          <div className="ador-muted" style={{ fontSize: '0.75rem' }}>
                            {it.quantity} × {formatPrice(it.price)}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
            
            <div className="ador-order-actions" onClick={(e) => e.stopPropagation()}>
              <button 
                className="ador-btn-outline" 
                onClick={() => setViewOrderId(o._id)}
                style={ACTION_BTN_STYLE}
              >
                <FiEye className="button-icon" />
                Details
              </button>
              <button 
                className="ador-btn-primary" 
                onClick={() => handleProcess(o._id, o)}
                style={ACTION_BTN_STYLE}
              >
                <FiPlay className="button-icon" />
                Process
              </button>
              <button 
                className="ador-btn-cta" 
                onClick={() => setShipOpenFor(o._id)}
                style={ACTION_BTN_STYLE}
              >
                <FiSend className="button-icon" />
                Ship
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Pagination */}
      <div className="ador-pagination">
        <button 
          onClick={() => setPage((p) => Math.max(1, p - 1))} 
          disabled={page <= 1}
        >
          Previous
        </button>
        <div className="ador-pagination-info">
          Page {page} of {totalPages}
        </div>
        <button 
          onClick={() => setPage((p) => Math.min(totalPages, p + 1))} 
          disabled={page >= totalPages}
        >
          Next
        </button>
      </div>

      {/* Toast Notifications */}
      <div className="ador-toast-container">
        {toast && <div className="ador-toast">{toast}</div>}
      </div>

      {/* Modals */}
      {viewOrderId && (
        <AdminOrderModal 
          orderId={viewOrderId} 
          onClose={() => setViewOrderId(null)} 
          onUpdated={async () => { 
            setViewOrderId(null); 
            const r = await fetchWithRefresh(`${API_BASE_URL}/api/admin/orders`, { method: 'GET' }); 
            const d = await r.json().catch(() => ({})); 
            setOrders(Array.isArray(d?.orders) ? d.orders : orders); 
          }} 
        />
      )}

      {shipOpenFor && (
        <ShipModal 
          orderId={shipOpenFor} 
          onClose={() => setShipOpenFor(null)} 
          onShipped={async () => {
            setShipOpenFor(null);
            // reload orders briefly
            const r = await fetchWithRefresh(`${API_BASE_URL}/api/admin/orders`, { method: 'GET' });
            const d = await r.json().catch(() => ({}));
            setOrders(Array.isArray(d?.orders) ? d.orders : orders);
          }} 
        />
      )}
    </div>
  );
};

export default AdminOrders;
