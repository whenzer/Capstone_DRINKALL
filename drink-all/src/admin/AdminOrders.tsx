import React, { useEffect, useMemo, useState } from 'react';
import { useLocation } from 'react-router-dom';
import fetchWithRefresh, { API_BASE_URL } from '../utils/apiService';
import AdminOrderModal from './AdminOrderModal';
import ShipModal from './ShipModal';
import ConfirmModal from './ConfirmModal';
import parseMeasurementToMl from '../utils/volume';
import { canMarkReadyForPickup, canMarkPickedUp } from '../utils/adminOrderHelpers';
import { formatDatePH } from '../utils/formatDatePH';

import { 
  MdShoppingBag, 
  MdFilterList,
} from 'react-icons/md';
import { 
  FiSearch, 
  FiChevronUp, 
  FiChevronDown,
  FiRefreshCw,
  FiDownload,
  FiEye,
  FiPlay,
  FiSend,
  FiCheckSquare,
  FiCalendar,
  FiInfo,
  FiChevronLeft,
  FiChevronRight
} from 'react-icons/fi';
import '../styles/admin-orders.css'
import '../styles/admin-orders-mobile.css'
import '../styles/admin-dashboard.css'
import '../styles/admin-orders-redesign.css'

interface OrderItem {
  _id: string;
  user?: any;
  items?: any[];
  status?: string;
  createdAt?: string;
  totalAmount?: number;
  shippingAddress?: string | {
    street: string;
    city: string;
    province: string;
    region: string;
    zipcode: string;
    country: string;
    latitude?: number;
    longitude?: number;
  };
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

interface InfoModalProps {
  title: string;
  content: string;
  onClose: () => void;
}

const InfoModal: React.FC<InfoModalProps> = ({ title, content, onClose }) => {
  return (
    <div className="ador-info-modal-overlay" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="ador-info-modal-card" role="dialog" aria-modal="true">
        <div className="ador-info-modal-header">
          <div className="ador-info-modal-icon">
            <FiInfo size={24} />
          </div>
          <h3 className="ador-info-modal-title">{title}</h3>
        </div>
        <div className="ador-info-modal-body">
          <p className="ador-info-modal-content">{content}</p>
        </div>
        <div className="ador-info-modal-footer">
          <button className="ador-info-modal-btn" onClick={onClose}>
            Got it
          </button>
        </div>
      </div>
    </div>
  );
};

const AdminOrders: React.FC = () => {
  const [orders, setOrders] = useState<OrderItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [startDate, setStartDate] = useState<string>(() => new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().slice(0,10));
  const [endDate, setEndDate] = useState<string>(() => new Date().toISOString().slice(0,10));

  // Helper function to format shipping address (handles both old string and new object formats)
  const formatShippingAddress = (address: OrderItem['shippingAddress']): string => {
    if (!address) return '';
    if (typeof address === 'string') return address;
    // New object format
    const parts = [
      address.street,
      address.city,
      address.province,
      address.zipcode,
      address.country
    ].filter(Boolean);
    return parts.join(', ');
  };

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

  const location = useLocation();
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

  // If a `status` query parameter is present, apply it as the status filter
  useEffect(() => {
    try {
      const params = new URLSearchParams(location.search);
      const statusParam = params.get('status');
      if (statusParam) {
        // Use decoded status, default to 'All' when empty
        setStatusFilter(statusParam || 'All');
        setPage(1);
      }
    } catch (err) {
      // ignore
    }
  }, [location.search]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const sd = new Date(startDate);
    const ed = new Date(endDate);
    ed.setHours(23, 59, 59, 999);
    
    return orders.filter((o) => {
      // Date range filter
      const orderDate = new Date(o.createdAt || o.updatedAt || 0);
      if (orderDate < sd || orderDate > ed) return false;
      
      // Status filter
      if (statusFilter !== 'All' && o.status !== statusFilter) return false;
      
      // Search query filter
      if (!q) return true;
      const name = o.user ? `${o.user.firstname || ''} ${o.user.lastname || ''}`.toLowerCase() : '';
      return (o._id || '').toLowerCase().includes(q) || name.includes(q) || String((o as any).paymentMethod || '').toLowerCase().includes(q);
    });
  }, [orders, query, statusFilter, startDate, endDate]);

  // pagination - dynamic based on screen size
  // Grid is auto-fill with minmax(380px, 1fr), so calculate columns dynamically
  // Desktop (1920px): ~4 cols, Tablet (1024px): ~2 cols, Mobile: 1 col
  const [pageSize, setPageSize] = useState(12); // Default: 3 rows × 4 cols
  
  useEffect(() => {
    const updatePageSize = () => {
      const width = window.innerWidth;
      let cols = 1;
      if (width >= 1600) cols = 4; // Large desktop
      else if (width >= 1200) cols = 3; // Desktop
      else if (width >= 768) cols = 2; // Tablet
      else cols = 1; // Mobile
      setPageSize(cols * 3); // 3 rows
    };
    updatePageSize();
    window.addEventListener('resize', updatePageSize);
    return () => window.removeEventListener('resize', updatePageSize);
  }, []);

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
  const [infoModal, setInfoModal] = useState<{ title: string; content: string } | null>(null);
  const [processConfirm, setProcessConfirm] = useState<{ orderId: string; orderData: any } | null>(null);
  const [readyConfirm, setReadyConfirm] = useState<{ orderId: string; orderData: any } | null>(null);
  const [pickedUpConfirm, setPickedUpConfirm] = useState<{ orderId: string; orderData: any } | null>(null);
  const [reevaluateConfirm, setReevaluateConfirm] = useState(false);
  const [cancelConfirm, setCancelConfirm] = useState<{ orderId: string; orderData: any } | null>(null);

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
    
    // Show confirmation modal instead of browser confirm
    setProcessConfirm({ orderId, orderData: o });
  };

  const handleMarkReady = async (orderId: string, o: any) => {
    // Only proceed when allowed; this will be double-checked on backend
    const status = String(o.status || '').toLowerCase();
    const payment = String(o.paymentMethod || '').toLowerCase();
    if (!(status === 'for pickup' && (payment.includes('pick') || payment.includes('pickup')))) {
      showToast('Order cannot be marked ready for pickup at this time');
      return;
    }
    setReadyConfirm({ orderId, orderData: o });
  };

  const confirmMarkReady = async () => {
    if (!readyConfirm) return;
    const { orderId } = readyConfirm;
    setReadyConfirm(null);
    try {
      const res = await fetchWithRefresh(`${API_BASE_URL}/api/admin/order/${orderId}/ready-for-pickup`, { method: 'POST' });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.message || `Failed to mark ready (${res.status})`);
      showToast(data?.message || 'Order marked Ready For Pickup');
      // reload orders
      const r = await fetchWithRefresh(`${API_BASE_URL}/api/admin/orders`, { method: 'GET' });
      const d = await r.json().catch(() => ({}));
      setOrders(Array.isArray(d?.orders) ? d.orders : orders);
    } catch (err) {
      showToast((err as Error).message || 'Failed to mark order ready');
    }
  };

  const handleMarkPickedUp = async (orderId: string, o: any) => {
    const status = String(o.status || '').toLowerCase();
    const payment = String(o.paymentMethod || '').toLowerCase();
    if (!(status === 'ready for pickup' && (payment.includes('pick') || payment.includes('pickup')))) {
      showToast('Order cannot be marked picked up at this time');
      return;
    }
    setPickedUpConfirm({ orderId, orderData: o });
  };

  const confirmMarkPickedUp = async () => {
    if (!pickedUpConfirm) return;
    const { orderId } = pickedUpConfirm;
    setPickedUpConfirm(null);
    try {
      const res = await fetchWithRefresh(`${API_BASE_URL}/api/admin/handle-pickup-order/${orderId}`, { method: 'POST' });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.message || `Failed to mark picked up (${res.status})`);
      showToast(data?.message || 'Order marked Picked Up');
      // reload orders
      const r = await fetchWithRefresh(`${API_BASE_URL}/api/admin/orders`, { method: 'GET' });
      const d = await r.json().catch(() => ({}));
      setOrders(Array.isArray(d?.orders) ? d.orders : orders);
    } catch (err) {
      showToast((err as Error).message || 'Failed to mark order picked up');
    }
  };

  const confirmProcessOrder = async () => {
    if (!processConfirm) return;
    const { orderId } = processConfirm;
    setProcessConfirm(null);
    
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
    setReevaluateConfirm(true);
  };

  const confirmReevaluate = async () => {
    setReevaluateConfirm(false);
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

      {loading && (
        <div className="ador-loading-skeleton">
          {/* KPI Skeleton */}
          <div className="ador-kpis">
            <div className="skeleton kpi kpi-skel" />
            <div className="skeleton kpi kpi-skel" />
            <div className="skeleton kpi kpi-skel" />
            <div className="skeleton kpi kpi-skel" />
          </div>

          {/* Orders Grid Skeleton */}
          <div className="ador-orders-grid">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="skeleton order-card" />
            ))}
          </div>
        </div>
      )}
      {error && <div className="ador-error">{error}</div>}
      {!loading && filtered.length === 0 && (
        <div className="ador-empty-state">
          <MdShoppingBag size={48} className="ador-empty-icon" />
          <div className="ador-empty-text">No orders found</div>
          <div className="ador-empty-subtext">Try adjusting your filters or search criteria</div>
        </div>
      )}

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
                  const measurement = it.productId?.measurement || it.measurement || {};
                  const category = ((it.productId?.meta?.category || it.productId?.category || '') as string).toLowerCase();
                  const vol = parseMeasurementToMl(typeof measurement === 'string' ? measurement : `${measurement.num || 0} ${measurement.unit || ''}`, category || null);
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
                shippingAddress: formatShippingAddress(o.shippingAddress) || o.user?.address || '',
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
          <div 
            className="ador-kpi-value ador-clickable"
            title={String(totalOrders)}
            onClick={() => setInfoModal({ title: 'Total Orders', content: String(totalOrders) })}
          >
            {totalOrders}
          </div>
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
          <div 
            className="ador-kpi-value ador-clickable"
            title={String(pendingShipments)}
            onClick={(e) => { e.stopPropagation(); setInfoModal({ title: 'Pending Shipments', content: String(pendingShipments) }); }}
          >
            {pendingShipments}
          </div>
          <div className="ador-kpi-sub">Processing / Paid orders</div>
        </div>
        <div className="ador-kpi-card">
          <div className="ador-kpi-title">Average Order Value</div>
          <div 
            className="ador-kpi-value ador-clickable"
            title={isNaN(avgOrderValue) ? '—' : `₱${avgOrderValue.toFixed(2)}`}
            onClick={() => setInfoModal({ title: 'Average Order Value', content: isNaN(avgOrderValue) ? 'No data' : `₱${avgOrderValue.toFixed(2)}` })}
          >
            {isNaN(avgOrderValue) ? '—' : `₱${avgOrderValue.toFixed(2)}`}
          </div>
          <div className="ador-kpi-sub">Per order average</div>
        </div>
        <div className="ador-kpi-card">
          <div className="ador-kpi-title">Total Revenue</div>
          <div 
            className="ador-kpi-value ador-clickable"
            title={formatPrice(totalRevenue)}
            onClick={() => setInfoModal({ title: 'Total Revenue', content: formatPrice(totalRevenue) })}
          >
            {formatPrice(totalRevenue)}
          </div>
          <div className="ador-kpi-sub">Total order value</div>
        </div>
      </div>

      {/* Orders Grid */}
      <div className="ador-orders-grid">
        {pageItems.map((o) => (
          <div key={o._id} className="ador-order-card-new">
            {/* Card Header */}
            <div className="ador-card-header">
              <div className="ador-card-header-left">
                <div className="ador-card-icon">
                  <MdShoppingBag size={24} />
                </div>
                <div className="ador-card-header-info">
                  <div 
                    className="ador-card-order-id ador-clickable"
                    title={o._id}
                    onClick={(e) => { e.stopPropagation(); setInfoModal({ title: 'Order ID', content: o._id }); }}
                  >
                    #{o._id.slice(-8).toUpperCase()}
                  </div>
                  <div className="ador-card-date">
                    <FiCalendar size={14} />
                    {o.createdAt ? formatDatePH(o.createdAt) : 'No date'}
                  </div>
                </div>
              </div>
              <div className="ador-card-badges">
                <div className={`ador-card-status-badge status-${String(o.status || 'unknown').toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '')}`}>
                  <div className="ador-status-dot"></div>
                  {o.status || 'Unknown'}
                </div>
                <div className={`ador-card-payment-badge payment-${String(((o as any).paymentMethod || 'unknown')).toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '')}`}>
                  {(o as any).paymentMethod || 'Unknown'}
                </div>
              </div>
            </div>

            {/* Card Body */}
            <div className="ador-card-body">
              {/* Customer Info */}
              <div className="ador-card-section">
                
                <div 
                  className="ador-card-customer-name ador-clickable"
                  title={o.user ? `${o.user.firstname || ''} ${o.user.lastname || ''}` : 'Guest Customer'}
                  onClick={(e) => { e.stopPropagation(); setInfoModal({ title: 'Customer Name', content: o.user ? `${o.user.firstname || ''} ${o.user.lastname || ''}` : 'Guest Customer' }); }}
                >
                  <div className="ador-card-section-title">Customer</div> {o.user ? `${o.user.firstname || ''} ${o.user.lastname || ''}` : 'Guest Customer'}
                </div>
                
                <div 
                  className="ador-card-customer-idd ador-clickable"
                  title={o.user?._id || ''}
                  onClick={(e) => { e.stopPropagation(); setInfoModal({ title: 'Customer ID', content: o.user?._id || 'No ID provided' }); }}
                >
                  <div className="ador-card-section-title">Customer ID</div>{o.user?._id || ''}
                </div>
              </div>

              {/* Order Summary */}
              <div className="ador-card-summary">
                <div className="ador-card-summary-item">
                  <span className="ador-card-summary-label">Items</span>
                  <span className="ador-card-summary-value">
                    {Array.isArray(o.items) ? o.items.length : 0}
                  </span>
                </div>
                <div className="ador-card-summary-divider"></div>
                <div className="ador-card-summary-item">
                  <span className="ador-card-summary-label">Total</span>
                  <span 
                    className="ador-card-summary-value ador-card-total ador-clickable"
                    title={formatPrice((o as any).totalAmount)}
                    onClick={(e) => { e.stopPropagation(); setInfoModal({ title: 'Order Total', content: formatPrice((o as any).totalAmount) }); }}
                  >
                    {formatPrice((o as any).totalAmount)}
                  </span>
                </div>
              </div>

              {/* Items Preview */}
              {Array.isArray(o.items) && o.items.length > 0 && (
                <div className="ador-card-items-preview">
                  <button
                    className="ador-card-items-toggle"
                    onClick={(e) => { e.stopPropagation(); setExpandedItems((s) => ({ ...s, [o._id]: !s[o._id] })); }}
                    aria-pressed={!!expandedItems[o._id]}
                  >
                    <span>
                      {expandedItems[o._id] ? <FiChevronUp size={16} /> : <FiChevronDown size={16} />}
                      {expandedItems[o._id] ? 'Hide items' : `View ${o.items.length} item${o.items.length !== 1 ? 's' : ''}`}
                    </span>
                  </button>
                  
                  {expandedItems[o._id] && (
                    <div className="ador-card-items-list">
                      {o.items.map((it: any) => (
                        <div key={it._id} className="ador-card-item">
                          <div className="ador-card-item-image-container">
                            <img 
                              src={it.productId?.image || ''} 
                              alt={it.productId?.name || ''} 
                              className="ador-card-item-image"
                            />
                          </div>
                          <div className="ador-card-item-details">
                            <div 
                              className="ador-card-item-name ador-clickable"
                              title={it.productId?.name || it.productId || 'Unnamed Product'}
                              onClick={(e) => { e.stopPropagation(); setInfoModal({ title: 'Product Name', content: it.productId?.name || it.productId || 'Unnamed Product' }); }}
                            >
                              {it.productId?.name || it.productId || 'Unnamed Product'}
                            </div>
                            <div 
                              className="ador-card-item-category ador-clickable"
                              title={(it.productId?.meta?.category || it.productId?.category || 'Uncategorized')}
                              onClick={(e) => { e.stopPropagation(); setInfoModal({ title: 'Category', content: (it.productId?.meta?.category || it.productId?.category || 'Uncategorized') }); }}
                            >
                              {it.productId?.meta?.category || it.productId?.category || 'Uncategorized'}
                            </div>
                            <div 
                              className="ador-card-item-quantity ador-clickable"
                              title={`${it.quantity} × ${formatPrice(it.price)}`}
                              onClick={(e) => { e.stopPropagation(); setInfoModal({ title: 'Quantity & Price', content: `${it.quantity} × ${formatPrice(it.price)}` }); }}
                            >
                              Qty: {it.quantity} × {formatPrice(it.price)}
                            </div>
                          </div>
                          <div 
                            className="ador-card-item-total ador-clickable"
                            title={formatPrice((it.price || 0) * (it.quantity || 1))}
                            onClick={(e) => { e.stopPropagation(); setInfoModal({ title: 'Item Total', content: formatPrice((it.price || 0) * (it.quantity || 1)) }); }}
                          >
                            {formatPrice((it.price || 0) * (it.quantity || 1))}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Card Footer */}
            <div className="ador-card-footer">
              <button 
                className="ador-card-btn ador-card-btn-ghost" 
                onClick={(e) => { e.stopPropagation(); setViewOrderId(o._id); }}
              >
                <FiEye size={16} />
                Details
              </button>
              
              {/* Process Button - Show only when: Pending+COD OR Paid+Card */}
              {(() => {
                const status = (o.status || '').toLowerCase();
                const payment = ((o as any).paymentMethod || '').toLowerCase();
                const showProcess = 
                  (status === 'pending' && (payment.includes('cash') || payment.includes('cod'))) ||
                  (status === 'paid' && payment.includes('card'));
                
                return showProcess ? (
                  <button 
                    className="ador-card-btn ador-card-btn-secondary" 
                    onClick={(e) => { e.stopPropagation(); handleProcess(o._id, o); }}
                  >
                    <FiPlay size={16} />
                    Process
                  </button>
                ) : null;
              })()}

              {/* Mark as Ready - show when For Pickup + Pick Up payment method */}
              {(() => {
                if (canMarkReadyForPickup(o.status, (o as any).paymentMethod)) {
                  return (
                    <button
                      className="ador-card-btn ador-card-btn-secondary"
                      onClick={(e) => { e.stopPropagation(); handleMarkReady(o._id, o); }}
                    >
                      <FiCheckSquare size={16} />
                      Mark as Ready
                    </button>
                  );
                }
                return null;
              })()}

              {/* Mark as Picked Up - show when Ready For Pickup + Pick Up payment method */}
              {(() => {
                if (canMarkPickedUp(o.status, (o as any).paymentMethod)) {
                  return (
                    <button
                      className="ador-card-btn ador-card-btn-primary"
                      onClick={(e) => { e.stopPropagation(); handleMarkPickedUp(o._id, o); }}
                    >
                      <FiSend size={16} />
                      Mark as Picked Up
                    </button>
                  );
                }
                return null;
              })()}

              {/* Ship Button - Show only when status is Processing */}
              {(() => {
                const status = (o.status || '').toLowerCase();
                return status === 'processing' ? (
                  <button 
                    className="ador-card-btn ador-card-btn-primary" 
                    onClick={(e) => { e.stopPropagation(); setShipOpenFor(o._id); }}
                  >
                    <FiSend size={16} />
                    Ship
                  </button>
                ) : null;
              })()}
              {/* Cancel Button - Show when status is Pending or Paid */}
              {(() => {
                const status = (o.status || '').toLowerCase();
                return (status === 'pending' || status === 'paid' || status === 'for pickup') ? (
                  <button
                    className="ador-card-btn ador-card-btn-danger"
                    onClick={(e) => { e.stopPropagation(); setCancelConfirm({ orderId: o._id, orderData: o }); }}
                  >
                    Cancel
                  </button>
                ) : null;
              })()}
            </div>
          </div>
        ))}
      </div>

      {/* Pagination */}
      <div className="ador-pagination">
        <button 
          className="ador-pagination-btn ador-pagination-prev"
          onClick={() => setPage((p) => Math.max(1, p - 1))} 
          disabled={page <= 1}
        >
          <FiChevronLeft size={18} strokeWidth={2.5} />
          <span className="ador-pagination-text">Previous</span>
        </button>
        <div className="ador-pagination-info">
          <span className="ador-pagination-current">Page {page}</span>
          <span className="ador-pagination-separator">of</span>
          <span className="ador-pagination-total">{totalPages}</span>
        </div>
        <button 
          className="ador-pagination-btn ador-pagination-next"
          onClick={() => setPage((p) => Math.min(totalPages, p + 1))} 
          disabled={page >= totalPages}
        >
          <span className="ador-pagination-text">Next</span>
          <FiChevronRight size={18} strokeWidth={2.5} />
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

      {infoModal && (
        <InfoModal 
          title={infoModal.title}
          content={infoModal.content}
          onClose={() => setInfoModal(null)}
        />
      )}

      {/* Process Confirmation Modal */}
      {processConfirm && (
        <ConfirmModal
          isOpen={!!processConfirm}
          title="Process Order"
          message="Mark this order as Processing? This will move the order forward in the fulfillment workflow."
          icon={<FiPlay size={32} strokeWidth={2.5} />}
          confirmText="Mark as Processing"
          cancelText="Cancel"
          onConfirm={confirmProcessOrder}
          onCancel={() => setProcessConfirm(null)}
        />
      )}

      {/* Ready for Pickup Confirmation Modal */}
      {readyConfirm && (
        <ConfirmModal
          isOpen={!!readyConfirm}
          title="Mark as Ready for Pickup"
          message="Mark this order as ready for pickup? This will notify the customer that their order is ready to collect."
          icon={<FiCheckSquare size={32} strokeWidth={2.5} />}
          confirmText="Mark as Ready"
          cancelText="Cancel"
          onConfirm={confirmMarkReady}
          onCancel={() => setReadyConfirm(null)}
        />
      )}

      {/* Picked Up Confirmation Modal */}
      {pickedUpConfirm && (
        <ConfirmModal
          isOpen={!!pickedUpConfirm}
          title="Mark as Picked Up"
          message="Mark this order as picked up? This confirms the customer has collected their items."
          icon={<FiCheckSquare size={32} strokeWidth={2.5} />}
          confirmText="Mark Picked Up"
          cancelText="Cancel"
          onConfirm={confirmMarkPickedUp}
          onCancel={() => setPickedUpConfirm(null)}
        />
      )}

      {/* Re-evaluate Confirmation Modal */}
      {reevaluateConfirm && (
        <ConfirmModal
          isOpen={reevaluateConfirm}
          title="Re-evaluate Orders"
          message="Re-evaluate order statuses for all orders? This will trigger backend checks and may update order statuses based on payment verification."
          icon={<FiRefreshCw size={32} strokeWidth={2.5} />}
          confirmText="Re-evaluate"
          cancelText="Cancel"
          onConfirm={confirmReevaluate}
          onCancel={() => setReevaluateConfirm(false)}
        />
      )}

      {/* Cancel Confirmation Modal */}
      {cancelConfirm && (
        <ConfirmModal
          isOpen={!!cancelConfirm}
          title="Cancel Order"
          message="Are you sure you want to cancel this order? This action cannot be undone."
          icon={<FiInfo size={32} strokeWidth={2.5} />}
          confirmText="Cancel Order"
          cancelText="Keep Order"
          onConfirm={async () => {
            const orderId = cancelConfirm.orderId;
            setCancelConfirm(null);
            try {
              const res = await fetchWithRefresh(`${API_BASE_URL}/api/admin/order/${orderId}/cancel`, { method: 'POST' });
              const data = await res.json().catch(() => ({}));
              if (!res.ok) throw new Error(data?.message || `Cancel failed (${res.status})`);
              showToast(data?.message || 'Order cancelled');
              // reload orders
              const r2 = await fetchWithRefresh(`${API_BASE_URL}/api/admin/orders`, { method: 'GET' });
              const d2 = await r2.json().catch(() => ({}));
              setOrders(Array.isArray(d2?.orders) ? d2.orders : orders);
            } catch (err) {
              showToast((err as Error).message || 'Failed to cancel order');
            }
          }}
          onCancel={() => setCancelConfirm(null)}
        />
      )}
    </div>
  );
};

export default AdminOrders;
