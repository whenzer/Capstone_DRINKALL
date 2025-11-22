import React, { useEffect, useMemo, useRef, useState } from 'react';
import fetchWithRefresh, { API_BASE_URL } from '../utils/apiService';
import { normalizeProduct } from '../types/product';
import '../styles/admin-dashboard.css';
import '../styles/admin-dashboard-mobile.css';
import { useNavigate } from 'react-router-dom';
import SalesChart from './SalesChart';
import RestockModal from './RestockModal';
import AdminOrderModal from './AdminOrderModal';
import { formatDatePHShort, formatTimePH } from '../utils/formatDatePH';
import { 
  MdDashboard, 
  MdTrendingUp, 
  MdShoppingCart, 
  MdAttachMoney,
  MdFilterList,
  MdWarning,
  MdBarChart,
  MdInventory,
  MdReceipt,
  MdLocalShipping
} from 'react-icons/md';
import { 
  FiSearch, 
  FiDownload, 
  FiRefreshCw, 
  FiFilter,
  FiEye,
  FiEyeOff,
  FiChevronDown,
  FiChevronUp,
  FiCalendar,
  FiPackage,
  FiClock,
  FiDollarSign,
  FiTruck,
  FiFileText,
  FiUser,
  FiCreditCard,
  FiInfo,
} from 'react-icons/fi';

interface StatResp {
  success: boolean;
  totalSales: number;
  totalOrders: number;
  chartData: { date: string; amount: number }[];
  transactions?: any[];
}

const AdminDashboard: React.FC = () => {
  const [stats, setStats] = useState<StatResp | null>(null);
  const [orders, setOrders] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [recentOrders, setRecentOrders] = useState<any[]>([]);
  const [showStockExpanded, setShowStockExpanded] = useState(false);
  const [stockThreshold, setStockThreshold] = useState<number>(() => {
    try { const s = localStorage.getItem('admin_stock_threshold'); return s ? Number(s) : 5; } catch { return 5; }
  });
  const navigate = useNavigate();
  const [startDate, setStartDate] = useState(() => new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().slice(0,10));
  const [endDate, setEndDate] = useState(() => new Date().toISOString().slice(0,10));
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [txSearchScope, setTxSearchScope] = useState<'card'|'cod'|'both'>('card');
  const [hasLoadedOnce, setHasLoadedOnce] = useState(false);
  const [infoModal, setInfoModal] = useState<{ title: string; content: string } | null>(null);
  // Admin Order Modal state
  const [modalOrderId, setModalOrderId] = useState<string | null>(null);
  // Restock modal state for stock alerts
  const [restockFor, setRestockFor] = useState<any | null>(null);

  hasLoadedOnce;
  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const r = await fetchWithRefresh(`${API_BASE_URL}/api/admin/sales/statistics?startDate=${startDate}&endDate=${endDate}`, { method: 'GET' });
      const data = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(data?.message || `Failed to load statistics (${r.status})`);
      setStats(data as StatResp);
  setHasLoadedOnce(true);

      const r2 = await fetchWithRefresh(`${API_BASE_URL}/api/admin/orders`, { method: 'GET' });
      const d2 = await r2.json().catch(() => ({}));
      if (r2.ok && Array.isArray(d2?.orders)) setOrders(d2.orders);

      // fetch products for stock alerts
  const rp = await fetchWithRefresh(`${API_BASE_URL}/shop/products`, { method: 'GET' });
  const dp = await rp.json().catch(() => ({}));
  // backend returns { success: true, data: products }
  if (rp.ok && Array.isArray(dp?.data)) {
    const normalized = dp.data.map((p:any) => normalizeProduct(p));
    setProducts(normalized);
    // Set global subcategories and collections for ProductModal
    (window as any).__adprProductsForSub = dp.data.map((p: any) => ({
      category: p.meta?.category || p.category,
      subcategory: p.meta?.subcategory
    })).filter((item: any) => item.subcategory); // only include items with subcategory
    
    (window as any).__adprProductsForCollection = dp.data.map((p: any) => ({
      category: p.meta?.category || p.category,
      collection: p.meta?.collection
    })).filter((item: any) => item.collection); // only include items with collection
  }
    } catch (err) {
      setError((err as Error).message || 'Failed to load dashboard');
    } finally { setLoading(false); }
  };

  // Address helpers - prefer structured shippingAddresses if available, fall back to legacy top-level address


  useEffect(() => { load(); }, []);

  // compute COD delivered totals and merge into chartData
  const { mergedChartData, codTotal, codOrdersCount } = useMemo(() => {
    // consider COD orders marked as Delivered only
    const codOrders = orders.filter(o => (o.paymentMethod || '').toLowerCase().includes('cash') && (o.status === 'Delivered' || o.status === 'delivered' || o.status === 'DELIVERED'));
    // compute net for each COD order (prefer explicit netAmount if provided)
    const codNets = codOrders.map(o => {
      const net = typeof o.netAmount !== 'undefined' ? Number(o.netAmount) : (Number(o.totalAmount) || 0) - (Number(o.shippingFee) || 0);
      return Math.max(0, net || 0);
    });
    const codTotalLocal = codNets.reduce((s, v) => s + v, 0);
    const codCount = codOrders.length;
    const map = new Map<string, number>();
    // base from stats.chartData (stripe)
    (stats?.chartData || []).forEach((c: any) => { map.set(c.date, (map.get(c.date) || 0) + (Number(c.amount) || 0)); });
    // helper to pick the most accurate date for an order (delivery date > updatedAt > createdAt)
    const pickOrderDate = (o: any) => {
      const candidates = [o.deliveryDate, o.updatedAt, o.lastUpdate, o.updated_at, o.createdAt];
      for (const c of candidates) if (c) return (new Date(c)).toISOString().slice(0,10);
      return (new Date()).toISOString().slice(0,10);
    };
    // add COD orders by best available date using net amounts
    codOrders.forEach((o, idx) => {
      const d = pickOrderDate(o);
      const net = codNets[idx];
      map.set(d, (map.get(d) || 0) + (net || 0));
    });
    const merged = Array.from(map.entries()).map(([date, amount]) => ({ date, amount }));
    merged.sort((a,b) => a.date.localeCompare(b.date));
    return { mergedChartData: merged, codTotal: codTotalLocal, codOrdersCount: codCount };
  }, [stats, orders]);

  // chart granularity: day | month | year
  const [chartGranularity, setChartGranularity] = useState<'day'|'month'|'year'>('day');

  const aggregatedChartData = useMemo(() => {
    if (!mergedChartData || mergedChartData.length === 0) return mergedChartData || [];
    // group by granularity
    const map = new Map<string, number>();
    mergedChartData.forEach((d: any) => {
      const dateStr = String(d.date || '');
      if (!dateStr) return;
      let key = dateStr;
      if (chartGranularity === 'month') key = dateStr.slice(0,7); // YYYY-MM
      else if (chartGranularity === 'year') key = dateStr.slice(0,4); // YYYY
      map.set(key, (map.get(key) || 0) + (Number(d.amount) || 0));
    });
    const entries = Array.from(map.entries()).sort((a,b) => a[0].localeCompare(b[0]));
    // for month and year, format labels nicer
    const out = entries.map(([k, amount]) => {
      if (chartGranularity === 'month') {
        // format YYYY-MM to 'Mon YYYY' in PH locale/timezone
        const [y,m] = k.split('-');
        const label = new Date(Number(y), Number(m)-1, 1).toLocaleString('en-PH', { month: 'short', year: 'numeric', timeZone: 'Asia/Manila' });
        return { date: k, label, amount };
      }
      if (chartGranularity === 'year') {
        const label = k;
        return { date: k, label, amount };
      }
      // day
      return { date: k, label: k, amount };
    });
    // SalesChart expects {date, amount} array where date used as label; we'll use label as date if present
    return out.map((e:any) => ({ date: e.label || e.date, amount: e.amount }));
  }, [mergedChartData, chartGranularity]);

  const topProducts = useMemo(() => {
    const map: Record<string, { product: any; qty: number }> = {};
    // only count orders within selected date range
    const sDate = new Date(startDate);
    const eDate = new Date(endDate);
    orders.forEach(o => {
      const oDate = new Date(o.createdAt || o.updatedAt || 0);
      if (oDate < sDate || oDate > new Date(eDate.getFullYear(), eDate.getMonth(), eDate.getDate(), 23,59,59)) return;
      (o.items || []).forEach((it: any) => {
        const id = it.productId?._id || it.productId;
        if (!id) return;
        if (!map[id]) map[id] = { product: it.productId || { name: it.name || 'Unknown' }, qty: 0 };
        map[id].qty += (it.quantity || 0);
      });
    });
    return Object.values(map).sort((a,b) => b.qty - a.qty).slice(0,6);
  }, [orders]);

  // apply search to topProducts (filter by product name or id)
  const filteredTopProducts = useMemo(() => {
    try {
      if (!searchQuery) return topProducts;
      const q = String(searchQuery).trim().toLowerCase();
      return (topProducts || []).filter((t:any) => {
        const name = String((t && t.product && t.product.name) || '').toLowerCase();
        const id = String((t && t.product && (t.product._id || t.product.id)) || '').toLowerCase();
        return name.includes(q) || id.includes(q);
      });
    } catch (err) {
      console.error('filteredTopProducts search error', err);
      return topProducts;
    }
  }, [topProducts, searchQuery]);

  const stockAlerts = useMemo(() => {
    const alerts: any[] = [];
    products.forEach((p) => {
      if (typeof p.stock === 'number' && p.stock <= stockThreshold) alerts.push(p);
    });
    return alerts.slice(0,8);
  }, [products, stockThreshold]);

  // Orders counts grouped by status for dashboard summary
  const orderStatusCounts = useMemo(() => {
    const map: Record<string, number> = {};
    const defaultStatuses = ['Pending','Processing','Paid','Payment Failed','Shipped','Out For Delivery','In Transit','Delivered','Cancelled'];
    // initialize
    defaultStatuses.forEach(s => map[s] = 0);
    orders.forEach(o => {
      const key = (o.status || 'Pending') as string;
      // normalize case to match keys exactly if possible
      const found = defaultStatuses.find(s => String(s).toLowerCase() === String(key).toLowerCase());
      const k = found || key;
      map[k] = (map[k] || 0) + 1;
    });
    // total count under key 'All'
    map['All'] = orders.length;
    return map;
  }, [orders]);

  // // Additional KPI values
  // const avgOrderValue = useMemo(() => {
  //   const total = (stats?.totalSales || 0) + (codTotal || 0);
  //   const ordersCount = (stats?.totalOrders || 0) + (codOrdersCount || 0);
  //   return ordersCount > 0 ? (total / ordersCount) : 0;
  // }, [stats, codTotal, codOrdersCount]);

  // const pendingOrdersCount = useMemo(() => orders.filter(o => String((o.status || '')).toLowerCase() === 'pending').length, [orders]);

  // New customers in selected period (approx): users whose earliest order is >= startDate
  // const newCustomersCount = useMemo(() => {
  //   try {
  //     const byUser: Record<string, string> = {};
  //     orders.forEach(o => {
  //       const uid = (o.user && (o.user._id || o.user.id)) || o.user || o._id;
  //       const when = o.createdAt || o.updatedAt || o.lastUpdate || o.created_at || null;
  //       if (!uid) return;
  //       if (!byUser[uid] || new Date(when) < new Date(byUser[uid])) byUser[uid] = when;
  //     });
  //     const sd = new Date(startDate);
  //     return Object.values(byUser).filter(d => d && new Date(d) >= sd).length;
  //   } catch { return 0; }
  // }, [orders, startDate]);

  // Top customers by spend (aggregate ordered totalAmount within date range)
  const topCustomers = useMemo(() => {
    const map: Record<string, { name: string; email: string; total: number; count: number }> = {};
    orders.forEach(o => {
      const uid = (o.user && (o.user._id || o.user.id)) || o.user || o._id || 'guest';
      const name = o.user?.firstname + ' ' + (o.user?.lastname || '') || o.user?.name || o.user?.firstname || 'Guest';
      const email = o.user?.email || '';
      const amount = Number(o.totalAmount) || 0;
      if (!map[uid]) map[uid] = { name, email, total: 0, count: 0 };
      map[uid].total += amount;
      map[uid].count += 1;
    });
    return Object.values(map).sort((a,b) => b.total - a.total).slice(0,5);
  }, [orders]);

  useEffect(() => {
    // set the latest orders to show for recent orders panel
    const sorted = [...orders].sort((a,b) => new Date(String(b.createdAt || b.updatedAt || 0)).getTime() - new Date(String(a.createdAt || a.updatedAt || 0)).getTime());
    setRecentOrders(sorted.slice(0,5));
  }, [orders]);

  const formatPrice = (v: any) => {
    const n = Number(v) || 0; try { return n.toLocaleString('en-PH', { style: 'currency', currency: 'PHP', minimumFractionDigits: 2 }); } catch { return `₱${n.toFixed(2)}`; }
  };

  // transactions pagination
  const [txPage, setTxPage] = useState(1);
  const txPageSize = 8;
  // COD pagination
  const [codPage, setCodPage] = useState(1);
  const [txFilterStatus, setTxFilterStatus] = useState<string>('succeeded'); // default to succeeded per request
  const filteredTx = (stats?.transactions || []).filter((t:any) => {
    if (txFilterStatus === 'all') return true;
    if (txFilterStatus === 'refunded') return (t.status === 'refunded' || t.status === 'partially_refunded');
    if (txFilterStatus === 'succeeded') return (t.status === 'succeeded' || t.status === 'partially_refunded');
    return t.status === txFilterStatus;
  });
  // apply search to transactions (id, metadata.orderId, or customerId)
  const searchedTx = useMemo(() => {
    try {
      const q = String(searchQuery || '').trim().toLowerCase();
      if (!q) return filteredTx;
      return (filteredTx || []).filter((t:any) => {
        try {
          if ((String((t && t.id) || '')).toLowerCase().includes(q)) return true;
          if (String((t && t.metadata && t.metadata.orderId) || '').toLowerCase().includes(q)) return true;
          if ((String(resolveCustomerId(t) || '')).toLowerCase().includes(q)) return true;
        } catch (inner) {
          // ignore problematic transaction and continue
          console.error('searchedTx inner filter error', inner, t);
        }
        return false;
      });
    } catch (err) {
      console.error('searchedTx error', err);
      return filteredTx;
    }
  }, [filteredTx, searchQuery]);

  const txTotal = searchedTx.length;
  const txTotalPages = Math.max(1, Math.ceil(txTotal / txPageSize));
  const txPageItems = searchedTx.slice((txPage-1)*txPageSize, txPage*txPageSize);
  const [expandedRefunds, setExpandedRefunds] = useState<Record<string, boolean>>({});
  const [expandedUsers, setExpandedUsers] = useState<Record<string, boolean>>({});
  const [expandedCodUsers, setExpandedCodUsers] = useState<Record<string, boolean>>({});

  // Column resize state for Card & COD transaction tables (Excel-style)
  const [cardColumnWidths, setCardColumnWidths] = useState<Record<string, number>>({});
  const [codColumnWidths, setCodColumnWidths] = useState<Record<string, number>>({});
  const resizingColumn = useRef<{ table: 'card' | 'cod'; column: string; startX: number; startWidth: number } | null>(null);

  const toggleRefund = (id: string) => {
    setExpandedRefunds(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const toggleUser = (id: string) => {
    setExpandedUsers(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const toggleCodUser = (id: string) => {
    setExpandedCodUsers(prev => ({ ...prev, [id]: !prev[id] }));
  };

  // Flex-based column resize handlers (native support for independent resizing)
  const startColumnResize = (table: 'card' | 'cod', column: string, startX: number, startWidth: number) => {
    resizingColumn.current = { table, column, startX, startWidth };
    document.body.style.cursor = 'col-resize';
    document.body.style.userSelect = 'none';
  };

  const onMouseMoveResize = (e: MouseEvent) => {
    if (!resizingColumn.current) return;
    const { table, column, startX, startWidth } = resizingColumn.current;
    const delta = e.clientX - startX;
    const newWidth = Math.max(100, startWidth + delta); // minimum 100px
    if (table === 'card') {
      setCardColumnWidths(prev => ({ ...prev, [column]: newWidth }));
    } else {
      setCodColumnWidths(prev => ({ ...prev, [column]: newWidth }));
    }
  };

  const onMouseUpResize = () => {
    resizingColumn.current = null;
    document.body.style.cursor = '';
    document.body.style.userSelect = '';
  };

  useEffect(() => {
    document.addEventListener('mousemove', onMouseMoveResize);
    document.addEventListener('mouseup', onMouseUpResize);
    return () => {
      document.removeEventListener('mousemove', onMouseMoveResize);
      document.removeEventListener('mouseup', onMouseUpResize);
    };
  }, []);

  // Build COD list memo (respect date filters like CSV generation does)
  const codListMemo = useMemo(() => {
    const pickOrderDateFull = (o:any) => o.deliveryDate || o.updatedAt || o.lastUpdate || o.updated_at || o.createdAt || '';
    return orders.filter(o => (o.paymentMethod || '').toLowerCase().includes('cash'))
      .filter(o => {
        const d = new Date(pickOrderDateFull(o) || o.createdAt || o.updatedAt || 0);
        const sd = new Date(startDate);
        const ed = new Date(endDate);
        return d >= sd && d <= new Date(ed.getFullYear(), ed.getMonth(), ed.getDate(), 23,59,59);
      })
      .map(o => ({
        id: o._id,
        date: pickOrderDateFull(o) || o.createdAt,
        amount: Number(o.totalAmount) || 0,
        shippingFee: Number(o.shippingFee) || 0,
        net: (Number(o.totalAmount) || 0) - (Number(o.shippingFee) || 0),
        status: o.status,
        customer: o.user?._id || o._id,
        customerEmail: o.user?.email || '',
        method: o.paymentMethod,
        tracking: o.shippingTrackingNumber || '',
        courier: o.slug || ''
      }));
  }, [orders, startDate, endDate]);

  // apply search to COD list when searchQuery present and scope includes cod/both
  const searchedCod = useMemo(() => {
    try {
      const q = String(searchQuery || '').trim().toLowerCase();
      if (!q || (txSearchScope !== 'cod' && txSearchScope !== 'both')) return codListMemo;
      return (codListMemo || []).filter((c:any) => {
        try {
          if ((String((c && c.id) || '')).toLowerCase().includes(q)) return true;
          if ((String((c && c.tracking) || '')).toLowerCase().includes(q)) return true;
          if ((String((c && c.customer) || '')).toLowerCase().includes(q)) return true;
        } catch (inner) {
          console.error('searchedCod inner filter error', inner, c);
        }
        return false;
      });
    } catch (err) {
      console.error('searchedCod error', err);
      return codListMemo;
    }
  }, [codListMemo, searchQuery, txSearchScope]);

  const codTotalItems = searchedCod.length;
  const codPageSize = txPageSize;
  const codPageItems = searchedCod.slice((codPage-1)*codPageSize, codPage*codPageSize);

  const renderMetadata = (m: any) => {
    if (!m) return '\u2014';
    // clickable links to admin pages
    if (m.orderId) return <button className="linkish" onClick={() => setModalOrderId(String(m.orderId))}>{`Order ID: ${m.orderId}`}</button>;
    if (m.productId) return <button className="linkish" onClick={() => navigate(`/admin/products/${m.productId}`)}>{`Product ID: ${m.productId}`}</button>;
    const keys = Object.keys(m || {});
    if (keys.length === 0) return '\u2014';
    return keys.slice(0,2).map(k => `${k}: ${String(m[k])}`).join(' | ');
  };

  const metadataText = (m: any) => {
    if (!m) return '';
    if (m.orderId) return `Order ID: ${m.orderId}`;
    if (m.productId) return `Product ID: ${m.productId}`;
    const keys = Object.keys(m || {});
    if (keys.length === 0) return '';
    return keys.slice(0,2).map(k => `${k}: ${String(m[k])}`).join(' | ');
  };

  const resolveCustomerId = (t: any) => {
    // Prefer local order.user._id when available. Intentionally ignore Stripe-provided customer/email values.
    const orderId = t?.metadata?.orderId;
    if (orderId) {
      const ord = orders.find(o => String(o._id) === String(orderId) || String(o.slug) === String(orderId));
      if (ord) return ord.user?._id || ord._id || 'Guest';
    }
    return 'Guest';
  };

  // Date stacked as two lines: date on top, time below
  const renderDateTwoLine = (input: any) => (
    <div className="date-two-line">
      <div>{formatDatePHShort(input)}</div>
      <div className="muted" style={{ fontSize: 12 }}>{formatTimePH(input)}</div>
    </div>
  );

  const statusBadge = (s: string) => {
    const base: React.CSSProperties = { padding: '4px 8px', borderRadius: 6, color: '#fff', display: 'inline-block', fontSize: 12 };
    switch ((s||'').toLowerCase()) {
      case 'succeeded': return <span style={{ ...base, background: '#16a34a' }}>{s}</span>;
      case 'refunded': return <span style={{ ...base, background: '#7c3aed' }}>{s}</span>;
      case 'partially_refunded': return <span style={{ ...base, background: '#a78bfa' }}>{s}</span>;
      case 'requires_payment_method': return <span style={{ ...base, background: '#f59e0b', whiteSpace: 'pre-line', textAlign: 'center', lineHeight: 1.15 }}>{'requires\npayment\nmethod'}</span>;
      case 'canceled': return <span style={{ ...base, background: '#dc2626' }}>{s}</span>;
      default: return <span style={{ ...base, background: '#6b7280' }}>{s}</span>;
    }
  };

  // Mobile Transaction Card Renderer
  const renderMobileTransactionCard = (t: any) => {
    const netAmount = (typeof t.netAmount !== 'undefined' && t.netAmount !== null) 
      ? Number(t.netAmount) 
      : ((Number(t.amount) || 0) - (Number(t.refundedAmount) || 0) - (Number(t.shippingFee) || 0));
    
    const statusClass = (t.status || '').toLowerCase().replace('_', '-');
    const isExpanded = expandedUsers[t.id];
    const hasRefund = t.status === 'refunded' || t.status === 'partially_refunded';
    const isRefundExpanded = expandedRefunds[t.id];

    const orderId = t.metadata?.orderId;
    const ord = orderId ? orders.find(o => String(o._id) === String(orderId) || String(o.slug) === String(orderId)) : null;
    const user = ord?.user;

    return (
      <div key={t.id} className="mobile-transaction-card">
        <div className="transaction-card-header">
          <span className="transaction-id-badge overflow-tooltip" title={t.id}>{t.id}</span>
          <span className={`transaction-status-mobile ${statusClass}`}>
            {t.status}
          </span>
        </div>

        <div className="transaction-card-body">
          <div className="transaction-field">
            <span className="field-label-mobile">
              <FiClock />
              Date & Time
            </span>
            <span className="field-value-mobile">
              {formatDatePHShort(t.createdAt)}
              <br />
              <small style={{ fontSize: '0.75rem', color: '#999' }}>
                {formatTimePH(t.createdAt)}
              </small>
            </span>
          </div>

          <div className="transaction-field">
            <span className="field-label-mobile">
              <FiDollarSign />
              Amount
            </span>
            <span className="field-value-mobile amount-highlight overflow-tooltip" title={formatPrice(t.amount)}>
              {formatPrice(t.amount)}
            </span>
          </div>

          <div className="transaction-field">
            <span className="field-label-mobile">
              <FiTruck />
              Shipping
            </span>
            <span className="field-value-mobile overflow-tooltip" title={formatPrice(t.shippingFee ?? 0)}>
              {formatPrice(t.shippingFee ?? 0)}
            </span>
          </div>

          <div className="transaction-field">
            <span className="field-label-mobile">
              <FiDollarSign />
              Net Amount
            </span>
            <span className="field-value-mobile overflow-tooltip" style={{ color: '#11998e', fontWeight: 700 }} title={formatPrice(netAmount)}>
              {formatPrice(netAmount)}
            </span>
          </div>

          <div className="transaction-field">
            <span className="field-label-mobile">
              <FiUser />
              Customer
            </span>
            <span className="field-value-mobile overflow-tooltip" style={{ fontSize: '0.75rem' }} title={String(resolveCustomerId(t) || '—')}>
              {String(resolveCustomerId(t) || '—')}
            </span>
          </div>

          <div className="transaction-field">
            <span className="field-label-mobile">
              <FiCreditCard />
              Method
            </span>
            <span className="field-value-mobile overflow-tooltip" title={t.paymentMethod || '—'}>
              {t.paymentMethod || '—'}
            </span>
          </div>

          {t.metadata && (
            <div className="transaction-field">
              <span className="field-label-mobile">
                <FiFileText />
                Metadata
              </span>
              <span className="field-value-mobile overflow-tooltip" style={{ fontSize: '0.75rem' }} title={metadataText(t.metadata) || '—'}>
                {metadataText(t.metadata) || '—'}
              </span>
            </div>
          )}
        </div>

        <div className="transaction-card-footer">
          {t.receiptUrl && (
            <a 
              href={t.receiptUrl} 
              target="_blank" 
              rel="noreferrer" 
              className="card-action-button primary"
            >
              <FiDownload />
              Receipt
            </a>
          )}
          {user && (
            <button 
              className="card-action-button" 
              onClick={() => toggleUser(t.id)}
            >
              {isExpanded ? <FiEyeOff /> : <FiEye />}
              {isExpanded ? 'Hide' : 'Details'}
            </button>
          )}
          {hasRefund && (
            <button 
              className="card-action-button" 
              onClick={() => toggleRefund(t.id)}
            >
              <FiDollarSign />
              {isRefundExpanded ? 'Hide' : 'Refund'}
            </button>
          )}
        </div>

        {hasRefund && isRefundExpanded && (
          <div className="expandable-details">
            <div className="details-grid-mobile">
              <div className="detail-item-mobile">
                <span className="detail-label-mobile">Refunded Amount</span>
                <span className="detail-value-mobile">{formatPrice(t.refundedAmount)}</span>
              </div>
              <div className="detail-item-mobile">
                <span className="detail-label-mobile">Net After Refund</span>
                <span className="detail-value-mobile">{formatPrice(netAmount)}</span>
              </div>
            </div>
          </div>
        )}

        {isExpanded && user && (
          <div className="expandable-details">
            <div className="details-grid-mobile">
              <div className="detail-item-mobile">
                <span className="detail-label-mobile">First Name</span>
                <span className="detail-value-mobile">{user.firstname || '—'}</span>
              </div>
              <div className="detail-item-mobile">
                <span className="detail-label-mobile">Middle Name</span>
                <span className="detail-value-mobile">{user.middlename || '—'}</span>
              </div>
              <div className="detail-item-mobile">
                <span className="detail-label-mobile">Last Name</span>
                <span className="detail-value-mobile">{user.lastname || '—'}</span>
              </div>
              <div className="detail-item-mobile">
                <span className="detail-label-mobile">Contact</span>
                <span className="detail-value-mobile">{user.contact || '—'}</span>
              </div>
              <div className="detail-item-mobile">
                <span className="detail-label-mobile">Customer ID</span>
                <span className="detail-value-mobile" style={{ fontSize: '0.75rem', wordBreak: 'break-all' }}>
                  {resolveCustomerId(t) || '—'}
                </span>
              </div>
              <div className="detail-item-mobile">
                <span className="detail-label-mobile">Age</span>
                <span className="detail-value-mobile">{user.age ?? '—'}</span>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  };

  // Mobile COD Transaction Card Renderer
  const renderMobileCODCard = (c: any) => {
    const isExpanded = expandedCodUsers[c.id];
    const ord = orders.find(o => String(o._id) === String(c.id));
    const user = ord?.user;
    const statusClass = (c.status || '').toLowerCase();

    return (
      <div key={c.id} className="mobile-transaction-card">
        <div className="transaction-card-header">
          <span className="transaction-id-badge overflow-tooltip" title={c.id}>{c.id}</span>
          <span className={`transaction-status-mobile ${statusClass}`}>
            {c.status}
          </span>
        </div>

        <div className="transaction-card-body">
          <div className="transaction-field">
            <span className="field-label-mobile">
              <FiClock />
              Date & Time
            </span>
            <span className="field-value-mobile">
              {formatDatePHShort(c.date)}
              <br />
              <small style={{ fontSize: '0.75rem', color: '#999' }}>
                {formatTimePH(c.date)}
              </small>
            </span>
          </div>

          <div className="transaction-field">
            <span className="field-label-mobile">
              <FiDollarSign />
              Amount
            </span>
            <span className="field-value-mobile amount-highlight overflow-tooltip" title={formatPrice(c.amount)}>
              {formatPrice(c.amount)}
            </span>
          </div>

          <div className="transaction-field">
            <span className="field-label-mobile">
              <FiTruck />
              Shipping
            </span>
            <span className="field-value-mobile overflow-tooltip" title={formatPrice(c.shippingFee)}>
              {formatPrice(c.shippingFee)}
            </span>
          </div>

          <div className="transaction-field">
            <span className="field-label-mobile">
              <FiDollarSign />
              Net Amount
            </span>
            <span className="field-value-mobile overflow-tooltip" style={{ color: '#11998e', fontWeight: 700 }} title={formatPrice(c.net)}>
              {formatPrice(c.net)}
            </span>
          </div>

          <div className="transaction-field">
            <span className="field-label-mobile">
              <FiUser />
              Customer
            </span>
            <span className="field-value-mobile overflow-tooltip" style={{ fontSize: '0.75rem' }} title={String(c.customer || '—')}>
              {String(c.customer || '—')}
            </span>
          </div>

          <div className="transaction-field">
            <span className="field-label-mobile">
              <FiCreditCard />
              Method
            </span>
            <span className="field-value-mobile overflow-tooltip" title={c.method || '—'}>
              {c.method || '—'}
            </span>
          </div>

          {c.tracking && (
            <div className="transaction-field">
              <span className="field-label-mobile">
                <FiTruck />
                Tracking
              </span>
              <span className="field-value-mobile overflow-tooltip" style={{ fontSize: '0.75rem' }} title={c.tracking}>
                {c.tracking}
              </span>
            </div>
          )}

          {c.courier && (
            <div className="transaction-field">
              <span className="field-label-mobile">
                <FiTruck />
                Courier
              </span>
              <span className="field-value-mobile overflow-tooltip" title={c.courier}>
                {c.courier}
              </span>
            </div>
          )}
        </div>

        <div className="transaction-card-footer">
          {user && (
            <button 
              className="card-action-button" 
              onClick={() => toggleCodUser(c.id)}
            >
              {isExpanded ? <FiEyeOff /> : <FiEye />}
              {isExpanded ? 'Hide' : 'Details'}
            </button>
          )}
        </div>

        {isExpanded && user && (
          <div className="expandable-details">
            <div className="details-grid-mobile">
              <div className="detail-item-mobile">
                <span className="detail-label-mobile">First Name</span>
                <span className="detail-value-mobile">{user.firstname || '—'}</span>
              </div>
              <div className="detail-item-mobile">
                <span className="detail-label-mobile">Middle Name</span>
                <span className="detail-value-mobile">{user.middlename || '—'}</span>
              </div>
              <div className="detail-item-mobile">
                <span className="detail-label-mobile">Last Name</span>
                <span className="detail-value-mobile">{user.lastname || '—'}</span>
              </div>
              <div className="detail-item-mobile">
                <span className="detail-label-mobile">Contact</span>
                <span className="detail-value-mobile">{user.contact || '—'}</span>
              </div>
              <div className="detail-item-mobile">
                <span className="detail-label-mobile">Customer ID</span>
                <span className="detail-value-mobile" style={{ fontSize: '0.75rem', wordBreak: 'break-all' }}>
                  {c.customer || '—'}
                </span>
              </div>
              <div className="detail-item-mobile">
                <span className="detail-label-mobile">Age</span>
                <span className="detail-value-mobile">{user.age ?? '—'}</span>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  };

  // InfoModal component
  interface InfoModalProps {
    title: string;
    content: string;
    onClose: () => void;
  }

  const InfoModal: React.FC<InfoModalProps> = ({ title, content, onClose }) => {
    return (
      <div className="adash-info-modal-overlay" onClick={onClose}>
        <div className="adash-info-modal-card" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
          <div className="adash-info-modal-header">
            <div className="adash-info-modal-icon">
              <FiInfo size={24} />
            </div>
            <h3 className="adash-info-modal-title">{title}</h3>
          </div>
          <div className="adash-info-modal-body">
            <p className="adash-info-modal-content">{content}</p>
          </div>
          <div className="adash-info-modal-footer">
            <button className="adash-info-modal-btn" onClick={onClose}>
              Got it
            </button>
          </div>
        </div>
      </div>
    );
  };

  // Flex table renderer for Card transactions
  const renderFlexCardTable = () => {
    // Define column configurations with default widths
    const columns = [
      { key: 'transaction-id', label: 'Transaction ID', defaultWidth: 230 },
      { key: 'date-time', label: 'Date & Time', defaultWidth: 200 },
      { key: 'amount', label: 'Amount Details', defaultWidth: 260 },
      { key: 'status', label: 'Status', defaultWidth: 150 },
      { key: 'customer', label: 'Customer', defaultWidth: 250 },
      { key: 'method', label: 'Payment Method', defaultWidth: 230 },
      { key: 'metadata', label: 'Metadata', defaultWidth: 400 },
      { key: 'receipt', label: 'Receipt', defaultWidth: 120 },
    ];

    return (
      <div className="flex-table">
        {/* Header Row */}
        <div className="flex-table-header">
          {columns.map((col) => {
            const width = cardColumnWidths[col.key] || col.defaultWidth;
            return (
              <div
                key={col.key}
                className="flex-table-header-cell"
                style={{ width: `${width}px` }}
              >
                <span>{col.label}</span>
                <div
                  className="column-resize-handle"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    startColumnResize('card', col.key, e.clientX, width);
                  }}
                />
              </div>
            );
          })}
        </div>

        {/* Body Rows */}
        <div className="flex-table-body">
          {txPageItems.map((t: any) => (
            <React.Fragment key={t.id}>
              <div className="flex-table-row">
                {/* Transaction ID */}
                <div className="flex-table-cell transaction-id" style={{ width: `${cardColumnWidths['transaction-id'] || columns[0].defaultWidth}px` }}>
                  {t.id}
                </div>

                {/* Date & Time */}
                <div className="flex-table-cell date-time" style={{ width: `${cardColumnWidths['date-time'] || columns[1].defaultWidth}px` }}>
                  {renderDateTwoLine(t.createdAt)}
                </div>

                {/* Amount Details */}
                <div className="flex-table-cell amount-details" style={{ width: `${cardColumnWidths['amount'] || columns[2].defaultWidth}px` }}>
                  <div>
                    <div className="amount-main">{formatPrice(t.amount)}</div>
                    <div className="amount-breakdown">
                      <span>Shipping: {formatPrice(t.shippingFee ?? 0)}</span>
                      <span>Net: {formatPrice(typeof t.netAmount !== 'undefined' ? t.netAmount : ((t.amount || 0) - (t.refundedAmount || 0) - (t.shippingFee || 0)))}</span>
                    </div>
                  </div>
                </div>

                {/* Status */}
                <div className="flex-table-cell status-cell" style={{ width: `${cardColumnWidths['status'] || columns[3].defaultWidth}px` }}>
                  {(t.status === 'refunded' || t.status === 'partially_refunded') ? (
                    <button className="status-button" onClick={() => toggleRefund(t.id)}>
                      {statusBadge(t.status)}
                    </button>
                  ) : (
                    statusBadge(t.status)
                  )}
                </div>

                {/* Customer */}
                <div className="flex-table-cell customer-cell" style={{ width: `${cardColumnWidths['customer'] || columns[4].defaultWidth}px` }}>
                  <div className="customer-info">
                    <div className="customer-id">{String(resolveCustomerId(t) || '—')}</div>
                    {t.metadata?.orderId && (orders.find(o => String(o._id) === String(t.metadata.orderId) || String(o.slug) === String(t.metadata.orderId))) && (
                      <button className="details-button" onClick={() => toggleUser(t.id)}>
                        {expandedUsers[t.id] ? (
                          <>
                            <FiEyeOff className="button-icon" />
                            Hide
                          </>
                        ) : (
                          <>
                            <FiEye className="button-icon" />
                            Details
                          </>
                        )}
                      </button>
                    )}
                  </div>
                </div>

                {/* Payment Method */}
                <div className="flex-table-cell method-cell" style={{ width: `${cardColumnWidths['method'] || columns[5].defaultWidth}px` }}>
                  {t.paymentMethod}
                </div>

                {/* Metadata */}
                <div className="flex-table-cell metadata-cell" style={{ width: `${cardColumnWidths['metadata'] || columns[6].defaultWidth}px` }}>
                  {renderMetadata(t.metadata)}
                </div>

                {/* Receipt */}
                <div className="flex-table-cell receipt-cell" style={{ width: `${cardColumnWidths['receipt'] || columns[7].defaultWidth}px` }}>
                  {t.receiptUrl ? (
                    <a href={t.receiptUrl} target="_blank" rel="noreferrer" className="receipt-link">
                      <FiDownload className="button-icon" />
                      View
                    </a>
                  ) : (
                    <span className="no-receipt">—</span>
                  )}
                </div>
              </div>

              {/* Expandable Refund Details */}
              {(t.status === 'refunded' || t.status === 'partially_refunded') && expandedRefunds[t.id] && (
                <div className="flex-table-row" style={{ background: 'var(--gray-50)' }}>
                  <div className="flex-table-cell" style={{ width: '100%', padding: '1rem 1.5rem' }}>
                    <div className="refund-details">
                      <div className="refund-info">
                        <span className="refund-label">Refunded Amount:</span>
                        <span className="refund-value">{formatPrice(t.refundedAmount)}</span>
                      </div>
                      <div className="refund-info">
                        <span className="refund-label">Net Amount:</span>
                        <span className="refund-value">{formatPrice(t.netAmount ?? (t.amount - (t.refundedAmount || 0)))}</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Expandable User Details */}
              {expandedUsers[t.id] && (() => {
                const orderId = t.metadata?.orderId;
                const ord = orderId ? orders.find(o => String(o._id) === String(orderId) || String(o.slug) === String(orderId)) : null;
                const user = ord?.user;
                return (
                  <div className="flex-table-row" style={{ background: 'var(--gray-50)' }}>
                    <div className="flex-table-cell" style={{ width: '100%', padding: '1rem 1.5rem' }}>
                      <div className="user-details">
                        {user ? (
                          <div className="user-info-grid">
                            <div className="user-field">
                              <span className="field-label">First Name:</span>
                              <span className="field-value">{user.firstname || '—'}</span>
                            </div>
                            <div className="user-field">
                              <span className="field-label">Middle Name:</span>
                              <span className="field-value">{user.middlename || '—'}</span>
                            </div>
                            <div className="user-field">
                              <span className="field-label">Last Name:</span>
                              <span className="field-value">{user.lastname || '—'}</span>
                            </div>
                            <div className="user-field">
                              <span className="field-label">Contact:</span>
                              <span className="field-value">{user.contact || '—'}</span>
                            </div>
                            <div className="user-field">
                              <span className="field-label">Customer ID:</span>
                              <span className="field-value">{resolveCustomerId(t) || '—'}</span>
                            </div>
                            <div className="user-field">
                              <span className="field-label">Age:</span>
                              <span className="field-value">{user.age ?? '—'}</span>
                            </div>
                          </div>
                        ) : (
                          <div className="no-user-info">No user details available</div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })()}
            </React.Fragment>
          ))}
        </div>
      </div>
    );
  };

  // Flex table renderer for COD transactions
  const renderFlexCODTable = () => {
    // Define column configurations with default widths
    const columns = [
      { key: 'order-id', label: 'Order ID', defaultWidth: 250 },
      { key: 'date-time', label: 'Date & Time', defaultWidth: 165 },
      { key: 'amount', label: 'Amount Details', defaultWidth: 310 },
      { key: 'status', label: 'Status', defaultWidth: 225 },
      { key: 'customer', label: 'Customer', defaultWidth: 275 },
      { key: 'method', label: 'Payment Method', defaultWidth: 200 },
      { key: 'tracking', label: 'Tracking', defaultWidth: 255 },
      { key: 'courier', label: 'Courier', defaultWidth: 160 },
    ];

    return (
      <div className="flex-table">
        {/* Header Row */}
        <div className="flex-table-header">
          {columns.map((col) => {
            const width = codColumnWidths[col.key] || col.defaultWidth;
            return (
              <div
                key={col.key}
                className="flex-table-header-cell"
                style={{ width: `${width}px` }}
              >
                <span>{col.label}</span>
                <div
                  className="column-resize-handle"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    startColumnResize('cod', col.key, e.clientX, width);
                  }}
                />
              </div>
            );
          })}
        </div>

        {/* Body Rows */}
        <div className="flex-table-body">
          {codPageItems.map((c: any) => (
            <React.Fragment key={c.id}>
              <div className="flex-table-row">
                {/* Order ID */}
                <div className="flex-table-cell order-id" style={{ width: `${codColumnWidths['order-id'] || columns[0].defaultWidth}px` }}>
                  <button className="order-link" onClick={() => setModalOrderId(String(c.id))}>
                    {c.id}
                  </button>
                </div>

                {/* Date & Time */}
                <div className="flex-table-cell date-time" style={{ width: `${codColumnWidths['date-time'] || columns[1].defaultWidth}px` }}>
                  {renderDateTwoLine(c.date)}
                </div>

                {/* Amount Details */}
                <div className="flex-table-cell amount-details" style={{ width: `${codColumnWidths['amount'] || columns[2].defaultWidth}px` }}>
                  <div>
                    <div className="amount-main">{formatPrice(c.amount)}</div>
                    <div className="amount-breakdown">
                      <span>Shipping: {formatPrice(c.shippingFee)}</span>
                      <span>Net: {formatPrice(c.net)}</span>
                    </div>
                  </div>
                </div>

                {/* Status */}
                <div className="flex-table-cell status-cell" style={{ width: `${codColumnWidths['status'] || columns[3].defaultWidth}px` }}>
                  <span className={`status-badge cod ${c.status?.toLowerCase()}`}>
                    {c.status}
                  </span>
                </div>

                {/* Customer */}
                <div className="flex-table-cell customer-cell" style={{ width: `${codColumnWidths['customer'] || columns[4].defaultWidth}px` }}>
                  <div className="customer-info">
                    <div className="customer-id">{String(c.customer || '—')}</div>
                    {orders.find(o => String(o._id) === String(c.id)) && (
                      <button className="details-button" onClick={() => toggleCodUser(c.id)}>
                        {expandedCodUsers[c.id] ? (
                          <>
                            <FiEyeOff className="button-icon" />
                            Hide
                          </>
                        ) : (
                          <>
                            <FiEye className="button-icon" />
                            Details
                          </>
                        )}
                      </button>
                    )}
                  </div>
                </div>

                {/* Payment Method */}
                <div className="flex-table-cell method-cell" style={{ width: `${codColumnWidths['method'] || columns[5].defaultWidth}px` }}>
                  {c.method}
                </div>

                {/* Tracking */}
                <div className="flex-table-cell tracking-cell" style={{ width: `${codColumnWidths['tracking'] || columns[6].defaultWidth}px` }}>
                  {c.tracking ? (
                    <span className="tracking-number">{c.tracking}</span>
                  ) : (
                    <span className="no-tracking">—</span>
                  )}
                </div>

                {/* Courier */}
                <div className="flex-table-cell courier-cell" style={{ width: `${codColumnWidths['courier'] || columns[7].defaultWidth}px` }}>
                  {c.courier ? (
                    <span className="courier-name">{c.courier}</span>
                  ) : (
                    <span className="no-courier">—</span>
                  )}
                </div>
              </div>

              {/* Expandable User Details */}
              {expandedCodUsers[c.id] && (() => {
                const ord = orders.find(o => String(o._id) === String(c.id));
                const user = ord?.user;
                return (
                  <div className="flex-table-row" style={{ background: 'var(--gray-50)' }}>
                    <div className="flex-table-cell" style={{ width: '100%', padding: '1rem 1.5rem' }}>
                      <div className="user-details">
                        {user ? (
                          <div className="user-info-grid">
                            <div className="user-field">
                              <span className="field-label">First Name:</span>
                              <span className="field-value">{user.firstname || '—'}</span>
                            </div>
                            <div className="user-field">
                              <span className="field-label">Middle Name:</span>
                              <span className="field-value">{user.middlename || '—'}</span>
                            </div>
                            <div className="user-field">
                              <span className="field-label">Last Name:</span>
                              <span className="field-value">{user.lastname || '—'}</span>
                            </div>
                            <div className="user-field">
                              <span className="field-label">Contact:</span>
                              <span className="field-value">{user.contact || '—'}</span>
                            </div>
                            <div className="user-field">
                              <span className="field-label">Customer ID:</span>
                              <span className="field-value">{c.customer || '—'}</span>
                            </div>
                            <div className="user-field">
                              <span className="field-label">Age:</span>
                              <span className="field-value">{user.age ?? '—'}</span>
                            </div>
                          </div>
                        ) : (
                          <div className="no-user-info">No user details available</div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })()}
            </React.Fragment>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className="admin-dashboard">
      {/* Header Section */}
      <div className="dashboard-header">
        <div className="header-content">
          <div className="header-title">
            <div className="title-icon">
              <MdDashboard />
            </div>
            <div>
              <h1>Admin Dashboard</h1>
              <p className="subtitle">Comprehensive overview of sales, orders, and business metrics</p>
            </div>
          </div>
          <div className="header-actions">
            <div className="search-container">
              <FiSearch className="search-icon" />
              <input 
                type="text" 
                placeholder="Search transactions, orders, products..." 
                value={searchQuery} 
                onChange={(e) => setSearchQuery(e.target.value)}
                className="search-input"
              />
            </div>
            <div className="filter-group">
              <select 
                value={txSearchScope} 
                onChange={(e) => setTxSearchScope(e.target.value as any)}
                className="filter-select"
              >
                <option value="card">Card Payments</option>
                <option value="cod">Cash on Delivery</option>
                <option value="both">All Transactions</option>
              </select>
              <button className="refresh-button" onClick={load}>
                <FiRefreshCw className="refresh-icon" />
                Refresh
              </button>
            </div>
          </div>
        </div>
      </div>

      {loading && (
        <div className="admin-loading-skeleton">
          <div className="kpi-row">
            <div className="skeleton kpi kpi-skel" />
            <div className="skeleton kpi kpi-skel" />
            <div className="skeleton kpi kpi-skel" />
          </div>

          <div style={{ display: 'flex', gap: 12 }}>
            <div style={{ flex: 2 }}>
              <div className="skeleton chart" />
            </div>
            <div style={{ flex: 1 }}>
              <div className="side-skel">
                <div className="skeleton list-item" />
                <div className="skeleton list-item" />
                <div className="skeleton list-item" />
              </div>
            </div>
          </div>

          <div className="transactions-skel">
            <div className="skeleton table-skel" style={{ height: 36, marginBottom: 8 }} />
            <div style={{ display: 'grid', gap: 8 }}>
              <div className="skeleton row" style={{ height: 14 }} />
              <div className="skeleton row" style={{ height: 14 }} />
              <div className="skeleton row" style={{ height: 14 }} />
            </div>
          </div>
        </div>
      )}
      {error && <div className="error">{error}</div>}

      {stats && (
        <>
          {/* KPI Cards Section */}

          {/* KPI Cards Section */}
          <div className="kpi-section">
              <div className="kpi-grid">
              <div className="kpi-card primary">
                <div className="kpi-icon">
                  <MdAttachMoney />
                </div>
                <div className="kpi-content">
                  <div className="kpi-title">Total Sales</div>
                  <div 
                    className="kpi-value adash-clickable"
                    title={formatPrice((stats?.totalSales || 0) + (codTotal || 0))}
                    onClick={() => setInfoModal({
                      title: 'Total Sales',
                      content: formatPrice((stats?.totalSales || 0) + (codTotal || 0))
                    })}
                  >
                    {formatPrice((stats?.totalSales || 0) + (codTotal || 0))}
                  </div>
                  <div className="kpi-subtitle">
                    <span className="kpi-count">{(stats?.totalOrders || 0) + (codOrdersCount || 0)}</span>
                    <span className="kpi-label">Total Orders</span>
                  </div>
                  <div className="kpi-note">Includes COD Delivered</div>
                </div>
              </div>
              
              <div className="kpi-card info">
                <div className="kpi-icon">
                  <MdTrendingUp />
                </div>
                <div className="kpi-content">
                  <div className="kpi-title">Card Net Total</div>
                  <div 
                    className="kpi-value adash-clickable"
                    title={formatPrice(((stats?.transactions || []).reduce((s:any, t:any) => {
                      const net = (typeof t.netAmount !== 'undefined' && t.netAmount !== null) ? Number(t.netAmount) : (Number(t.amount) || 0) - (Number(t.refundedAmount) || 0) - (Number(t.shippingFee) || 0);
                      return s + (Number(net) || 0);
                    }, 0)) || 0)}
                    onClick={() => setInfoModal({
                      title: 'Card Net Total',
                      content: formatPrice(((stats?.transactions || []).reduce((s:any, t:any) => {
                        const net = (typeof t.netAmount !== 'undefined' && t.netAmount !== null) ? Number(t.netAmount) : (Number(t.amount) || 0) - (Number(t.refundedAmount) || 0) - (Number(t.shippingFee) || 0);
                        return s + (Number(net) || 0);
                      }, 0)) || 0)
                    })}
                  >
                    {formatPrice(((stats?.transactions || []).reduce((s:any, t:any) => {
                      const net = (typeof t.netAmount !== 'undefined' && t.netAmount !== null) ? Number(t.netAmount) : (Number(t.amount) || 0) - (Number(t.refundedAmount) || 0) - (Number(t.shippingFee) || 0);
                      return s + (Number(net) || 0);
                    }, 0)) || 0)}
                  </div>
                  <div className="kpi-subtitle">
                    <span className="kpi-label">Stripe Net Revenue</span>
                  </div>
                  <div className="kpi-note">For selected period</div>
                </div>
              </div>
              
              <div className="kpi-card warning">
                <div className="kpi-icon">
                  <MdLocalShipping />
                </div>
                <div className="kpi-content">
                  <div className="kpi-title">COD Net Total</div>
                  <div 
                    className="kpi-value adash-clickable"
                    title={formatPrice(codTotal || 0)}
                    onClick={() => setInfoModal({
                      title: 'COD Net Total',
                      content: formatPrice(codTotal || 0)
                    })}
                  >
                    {formatPrice(codTotal || 0)}
                  </div>
                  <div className="kpi-subtitle">
                    <span className="kpi-count">{codOrdersCount || 0}</span>
                    <span className="kpi-label">COD Orders</span>
                  </div>
                  <div className="kpi-note">Delivered orders only</div>
                </div>
              </div>
              
            </div>
          </div>


          {/* Main Content Grid */}
          <div className="main-content-grid">
            {/* Sales Chart Section */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <div className="chart-section">
              <div className="section-header">
                <div className="section-title">
                  <div className="title-icon">
                    <MdBarChart />
                  </div>
                  <div>
                    <h3>Sales Analytics</h3>
                    <p>Revenue trends and performance metrics</p>
                  </div>
                </div>
                <div className="chart-controls">
                  <label className="control-label">View:</label>
                  <select 
                    value={chartGranularity} 
                    onChange={(e) => setChartGranularity(e.target.value as any)}
                    className="granularity-select"
                  >
                    <option value="day">Daily</option>
                    <option value="month">Monthly</option>
                    <option value="year">Yearly</option>
                  </select>
                </div>
              </div>
              <div className="chart-container">
                {(aggregatedChartData && aggregatedChartData.length > 0) ? (
                  <SalesChart data={aggregatedChartData} />
                ) : (
                  <div className="empty-state">
                    <MdBarChart className="empty-icon" />
                    <p>No chart data available</p>
                  </div>
                )}
              </div>
            </div>
                          {/* Top Customers */}
              <div className="panel-card">
                <div className="panel-header">
                  <div className="panel-title">
                    <FiUser className="panel-icon" />
                    <h4>Top Customers</h4>
                  </div>
                </div>
                <div className="panel-content">
                  {topCustomers.length === 0 ? (
                    <div className="empty-state small">
                      <FiUser className="empty-icon" />
                      <p>No data</p>
                    </div>
                  ) : (
                    <div className="customer-list">
                      {topCustomers.map((c, idx) => (
                        <div key={idx} className="customer-item">
                          <div className="customer-main">
                            <div className="customer-name">{c.name || 'Guest'}</div>
                            <div className="customer-email muted">{c.email}</div>
                          </div>
                          <div className="customer-meta">
                            <div className="customer-total">{formatPrice(c.total)}</div>
                            <div className="customer-count muted">{c.count} orders</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
                            {/* Recent Orders */}
              <div className="panel-card">
                <div className="panel-header">
                  <div className="panel-title">
                    <FiClock className="panel-icon" />
                    <h4>Recent Orders</h4>
                  </div>
                </div>
                <div className="panel-content">
                  {recentOrders.length === 0 ? (
                    <div className="empty-state small">
                      <FiPackage className="empty-icon" />
                      <p>No orders yet</p>
                    </div>
                  ) : (
                    <div className="recent-orders-list">
                      {recentOrders.map((o:any) => (
                          <div key={o._id} className="recent-order-item">
                            <div className="recent-order-main">
                              <div className="recent-order-title">{`#${String(o._id).slice(-8).toUpperCase()} — ${o.user?.firstname ? `${o.user.firstname} ${o.user.lastname || ''}` : (o.user?.email || 'Guest')}`}</div>
                              <div className="recent-order-sub muted">{formatPrice(o.totalAmount || o.netAmount || 0)}</div>
                            </div>
                            <div className="recent-order-meta">
                              <div className="recent-order-status muted">{o.status}</div>
                              <button className="linkish details-btn" onClick={() => setModalOrderId(String(o._id))}>Details</button>
                            </div>
                          </div>
                        ))}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Side Panel */}
            <div className="side-panel">
              {/* Orders Summary */}
              <div className="panel-card orders-summary">
                <div className="panel-header">
                  <div className="panel-title">
                    <MdReceipt className="panel-icon" />
                    <h4>Orders Summary</h4>
                  </div>
                </div>
                <div className="panel-content">
                  <div className="orders-summary-list">
                    {[ 'All', 'Pending', 'Paid', 'Processing', 'Payment Failed', 'Shipped', 'Out For Delivery', 'In Transit', 'Delivered', 'Cancelled' ].map((s) => (
                      <div key={s} className="orders-summary-item">
                        <div className="summary-item-left">
                          <span className="summary-label">{s}</span>
                        </div>
                        <div className="summary-item-right">
                          <button className="linkish small" onClick={() => navigate(`/admin/orders${s !== 'All' ? `?status=${encodeURIComponent(s)}` : ''}`)} title={`View ${s} orders`}>
                            {orderStatusCounts[s] || 0}
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              {/* Top Products */}
              <div className="panel-card">
                <div className="panel-header">
                  <div className="panel-title">
                    <MdShoppingCart className="panel-icon" />
                    <h4>Top Products</h4>
                  </div>
                </div>
                <div className="panel-content">
                  {filteredTopProducts.length === 0 ? (
                    <div className="empty-state small">
                      <FiPackage className="empty-icon" />
                      <p>No product data</p>
                    </div>
                  ) : (
                    <div className="product-list">
                      {filteredTopProducts.map((t, i) => (
                        <div key={i} className="product-item">
                          <div className="product-info">
                            <div className="product-name">{t.product?.name || 'Unnamed'}</div>
                            <div className="product-sales">{t.qty} sold</div>
                          </div>
                          <div className="product-rank">#{i + 1}</div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Stock Alerts */}
              <div className="panel-card">
                <div className="panel-header">
                  <div className="panel-title">
                    <MdWarning className="panel-icon" />
                    <h4>Stock Alerts</h4>
                  </div>
                  <div className="panel-header-controls">
                    {stockAlerts.length > 0 && (
                      <span className="alert-badge">{stockAlerts.length}</span>
                    )}
                    <div className="inline-control-group compact">
                      <label className="inline-control-label" title="Stock Alert Threshold">
                        <MdWarning className="label-icon" />
                        <span className="label-text">Threshold</span>
                      </label>
                      <input 
                        type="text" 
                        inputMode="numeric"
                        pattern="[0-9]*"
                        min="0" 
                        max="100"
                        value={stockThreshold} 
                        onChange={(e) => { 
                          const input = e.target.value;
                          // Allow empty string or valid numbers only
                          if (input === '' || /^\d+$/.test(input)) {
                            const v = input === '' ? 0 : Math.min(100, Math.max(0, parseInt(input, 10) || 0));
                            setStockThreshold(v); 
                            try { localStorage.setItem('admin_stock_threshold', String(v)); } catch {} 
                          }
                        }}
                        onBlur={(e) => {
                          // Ensure we have a valid number on blur
                          const v = Math.min(100, Math.max(0, parseInt(e.target.value, 10) || 0));
                          setStockThreshold(v);
                          try { localStorage.setItem('admin_stock_threshold', String(v)); } catch {}
                        }}
                        className="inline-threshold-input"
                      />
                    </div>
                  </div>
                </div>
                <div className="panel-content">
                  {stockAlerts.length === 0 ? (
                    <div className="empty-state small">
                      <MdInventory className="empty-icon" />
                      <p>No stock alerts</p>
                    </div>
                  ) : (
                    <>
                      <div className="stock-list">
                        {stockAlerts.slice(0, showStockExpanded ? undefined : 3).map((s, idx) => (
                          <div key={idx} className="stock-item">
                            <button 
                              className="stock-link" 
                              onClick={() => setRestockFor(s)}
                            >
                              {s.name}
                            </button>
                            <span className={`stock-level ${s.stock === 0 ? 'critical' : 'low'}`}>
                              {s.stock} left
                            </span>
                          </div>
                        ))}
                      </div>
                      {stockAlerts.length > 3 && (
                        <button 
                          className="expand-button" 
                          onClick={() => setShowStockExpanded(v => !v)}
                        >
                          {showStockExpanded ? (
                            <>
                              <FiChevronUp className="expand-icon" />
                              Show Less
                            </>
                          ) : (
                            <>
                              <FiChevronDown className="expand-icon" />
                              Show {stockAlerts.length - 3} More
                            </>
                          )}
                        </button>
                      )}
                    </>
                  )}
                </div>
              </div>

            </div>
          </div>
                    {/* <div className="kpi-section">
              <div className="kpi-grid">
              
              
              <div className="kpi-card secondary">
                <div className="kpi-icon">
                  <FiDollarSign />
                </div>
                <div className="kpi-content">
                  <div className="kpi-title">Avg Order Value</div>
                  <div className="kpi-value" title={formatPrice(avgOrderValue)}>{formatPrice(avgOrderValue)}</div>
                  <div className="kpi-subtitle">
                    <span className="kpi-label">Average order for selected period</span>
                  </div>
                </div>
              </div>

              <div className="kpi-card neutral">
                <div className="kpi-icon">
                  <MdShoppingCart />
                </div>
                <div className="kpi-content">
                  <div className="kpi-title">Pending Orders</div>
                  <div className="kpi-value adash-clickable" onClick={() => navigate('/admin/orders?status=Pending')} title="View pending orders">{pendingOrdersCount}</div>
                  <div className="kpi-subtitle">
                    <span className="kpi-label">Orders awaiting action</span>
                  </div>
                </div>
              </div>

              <div className="kpi-card people">
                <div className="kpi-icon">
                  <MdPeople />
                </div>
                <div className="kpi-content">
                  <div className="kpi-title">New Customers</div>
                  <div className="kpi-value">{newCustomersCount}</div>
                  <div className="kpi-subtitle">
                    <span className="kpi-label">First orders in selected period</span>
                  </div>
                </div>
              </div>
            </div>
          </div> */}

          {/* Controls Section (moved above transactions) */}
          <div className="dashboard-controls">
            <div className="controls-section">
              <div className="date-range-controls">
                <div className="control-group">
                  <label className="control-label">
                    <FiCalendar className="label-icon" />
                    Start Date
                  </label>
                  <input 
                    type="date" 
                    value={startDate} 
                    onChange={(e) => setStartDate(e.target.value)}
                    className="date-input"
                  />
                </div>
                <div className="control-group">
                  <label className="control-label">
                    <FiCalendar className="label-icon" />
                    End Date
                  </label>
                  <input 
                    type="date" 
                    value={endDate} 
                    onChange={(e) => setEndDate(e.target.value)}
                    className="date-input"
                  />
                </div>
                <button className="apply-button" onClick={load}>
                  <FiFilter className="button-icon" />
                  Apply Filters
                </button>
              </div>
              
              <div className="filter-controls">
                <button className="export-button primary" onClick={() => {
                  const cardRows = (filteredTx || []).map((t:any) => ({
                    type: 'card',
                    id: t.id,
                    date: t.createdAt,
                    amount: Number(t.amount) || 0,
                    shippingFee: Number(t.shippingFee) || 0,
                    netAmount: (typeof t.netAmount !== 'undefined' && t.netAmount !== null) ? Number(t.netAmount) : ((Number(t.amount) || 0) - (Number(t.refundedAmount) || 0) - (Number(t.shippingFee) || 0)),
                    refundedAmount: Number(t.refundedAmount) || 0,
                    status: t.status,
                    customerId: resolveCustomerId(t) || 'Guest',
                    method: t.paymentMethod,
                    metadata: metadataText(t.metadata),
                    receipt: t.receiptUrl || ''
                  }));

                  const pickOrderDateFull = (o:any) => o.deliveryDate || o.updatedAt || o.lastUpdate || o.updated_at || o.createdAt || '';
                  const codList = orders.filter(o => (o.paymentMethod || '').toLowerCase().includes('cash'))
                    .filter(o => {
                      const d = new Date(pickOrderDateFull(o) || o.createdAt || o.updatedAt || 0);
                      const sd = new Date(startDate);
                      const ed = new Date(endDate);
                      return d >= sd && d <= new Date(ed.getFullYear(), ed.getMonth(), ed.getDate(), 23,59,59);
                    })
                    .filter(o => { const s = String(o.status || '').toLowerCase(); return s === 'delivered'; })
                    .map(o => ({
                      type: 'cod',
                      id: o._id,
                      date: pickOrderDateFull(o) || o.createdAt,
                      amount: Number(o.totalAmount) || 0,
                      shippingFee: Number(o.shippingFee) || 0,
                      netAmount: (Number(o.totalAmount) || 0) - (Number(o.shippingFee) || 0),
                      refundedAmount: 0,
                      status: o.status,
                      customerId: o.user?._id || o._id,
                      method: o.paymentMethod,
                      metadata: `order:${o._id}`,
                      receipt: ''
                    }));

                  const rows = cardRows.concat(codList);
                  if (!rows || rows.length === 0) return alert('No transactions to export');
                  const header = ['type','id','date','amount','shippingFee','netAmount','refundedAmount','status','customerId','method','metadata','receipt'];
                  const rowStrings = rows.map(r => header.map(h => `"${String((r as any)[h] ?? '').replace(/"/g,'""') }"`).join(','));
                  const totalAmount = rows.reduce((s:number, r:any) => s + (Number(r.amount) || 0), 0);
                  const totalShipping = rows.reduce((s:number, r:any) => s + (Number(r.shippingFee) || 0), 0);
                  const totalNet = rows.reduce((s:number, r:any) => s + (Number(r.netAmount) || 0), 0);
                  const totalRow = ['TOTAL', '', '', totalAmount.toFixed(2), totalShipping.toFixed(2), totalNet.toFixed(2), '', '', '', '', '', ''].map(s => `"${String(s).replace(/"/g,'""') }"`).join(',');
                  const csv = [header.join(',')].concat(rowStrings).concat([totalRow]).join('\n');
                  const blob = new Blob([csv], { type: 'text/csv' }); const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = `transactions_combined_${startDate}_${endDate}.csv`; document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
                }}>
                  <FiDownload className="button-icon" />
                  Export Combined CSV
                </button>
              </div>
            </div>
            
            <div className="export-controls">
              <button className="export-button primary" onClick={() => {
              // Combined CSV export: include card (filteredTx) + COD delivered orders within date range
              const cardRows = (filteredTx || []).map((t:any) => ({
                type: 'card',
                id: t.id,
                date: t.createdAt,
                amount: Number(t.amount) || 0,
                shippingFee: Number(t.shippingFee) || 0,
                netAmount: (typeof t.netAmount !== 'undefined' && t.netAmount !== null) ? Number(t.netAmount) : ((Number(t.amount) || 0) - (Number(t.refundedAmount) || 0) - (Number(t.shippingFee) || 0)),
                refundedAmount: Number(t.refundedAmount) || 0,
                status: t.status,
                customerId: resolveCustomerId(t) || 'Guest',
                method: t.paymentMethod,
                metadata: metadataText(t.metadata),
                receipt: t.receiptUrl || ''
              }));

              // COD: only include delivered COD orders for export (privacy: no email)
              const pickOrderDateFull = (o:any) => {
                return o.deliveryDate || o.updatedAt || o.lastUpdate || o.updated_at || o.createdAt || '';
              };
              const codList = orders.filter(o => (o.paymentMethod || '').toLowerCase().includes('cash'))
                .filter(o => {
                  const d = new Date(pickOrderDateFull(o) || o.createdAt || o.updatedAt || 0);
                  const sd = new Date(startDate);
                  const ed = new Date(endDate);
                  return d >= sd && d <= new Date(ed.getFullYear(), ed.getMonth(), ed.getDate(), 23,59,59);
                })
                .filter(o => { const s = String(o.status || '').toLowerCase(); return s === 'delivered'; })
                .map(o => ({
                  type: 'cod',
                  id: o._id,
                  date: pickOrderDateFull(o) || o.createdAt,
                  amount: Number(o.totalAmount) || 0,
                  shippingFee: Number(o.shippingFee) || 0,
                  netAmount: (Number(o.totalAmount) || 0) - (Number(o.shippingFee) || 0),
                  refundedAmount: 0,
                  status: o.status,
                  customerId: o.user?._id || o._id,
                  method: o.paymentMethod,
                  metadata: `order:${o._id}`,
                  receipt: ''
                }));

              const rows = cardRows.concat(codList);
              if (!rows || rows.length === 0) return alert('No transactions to export');
              const header = ['type','id','date','amount','shippingFee','netAmount','refundedAmount','status','customerId','method','metadata','receipt'];
              const rowStrings = rows.map(r => header.map(h => `"${String((r as any)[h] ?? '').replace(/"/g,'""') }"`).join(','));
              const totalAmount = rows.reduce((s:number, r:any) => s + (Number(r.amount) || 0), 0);
              const totalShipping = rows.reduce((s:number, r:any) => s + (Number(r.shippingFee) || 0), 0);
              const totalNet = rows.reduce((s:number, r:any) => s + (Number(r.netAmount) || 0), 0);
              const totalRow = ['TOTAL', '', '', totalAmount.toFixed(2), totalShipping.toFixed(2), totalNet.toFixed(2), '', '', '', '', '', ''].map(s => `"${String(s).replace(/"/g,'""') }"`).join(',');
              const csv = [header.join(',')].concat(rowStrings).concat([totalRow]).join('\n');
              const blob = new Blob([csv], { type: 'text/csv' }); const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = `transactions_combined_${startDate}_${endDate}.csv`; document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
              }}>
                <FiDownload className="button-icon" />
                Export Combined CSV
              </button>
            </div>
          </div>

          {/* Transactions Section */}
          <div className="transactions-section">
            <div className="section-header">
              <div className="section-title">
                <div className="title-icon">
                  <MdReceipt />
                </div>
                <div className="title-text">
                  <h3>Card Transactions</h3>
                  <p>Stripe payment processing details</p>
                </div>
              </div>
              <div className="section-actions">
                <div className="inline-control-group">
                  <label className="inline-control-label">
                    <MdFilterList className="label-icon" />
                    Status
                  </label>
                  <select 
                    value={txFilterStatus} 
                    onChange={(e) => { setTxFilterStatus(e.target.value); setTxPage(1); }}
                    className="inline-status-select"
                  >
                    <option value="all">All</option>
                    <option value="succeeded">Succeeded</option>
                    <option value="refunded">Refunded</option>
                    <option value="canceled">Canceled</option>
                    <option value="requires_payment_method">Requires Payment Method</option>
                  </select>
                </div>
                <button className="export-button secondary" onClick={() => {
                  // Card-only CSV (respecting filteredTx and privacy rules)
                  const rows = (filteredTx || []).map((t:any) => ({ id: t.id, date: t.createdAt, amount: Number(t.amount) || 0, shippingFee: Number(t.shippingFee) || 0, netAmount: (typeof t.netAmount !== 'undefined' && t.netAmount !== null) ? Number(t.netAmount) : ((Number(t.amount) || 0) - (Number(t.refundedAmount) || 0) - (Number(t.shippingFee) || 0)), refundedAmount: Number(t.refundedAmount) || 0, status: t.status, customerId: resolveCustomerId(t) || 'Guest', method: t.paymentMethod, metadata: metadataText(t.metadata), receipt: t.receiptUrl || '' }));
                  if (!rows || rows.length === 0) return alert('No card transactions to export');
                  const header = Object.keys(rows[0] || {});
                  const rowStrings = rows.map(r => header.map(h => `"${String((r as any)[h] ?? '').replace(/"/g,'""') }"`).join(','));
                  const totalAmount = rows.reduce((s:number, r:any) => s + (Number(r.amount) || 0), 0);
                  const totalShipping = rows.reduce((s:number, r:any) => s + (Number(r.shippingFee) || 0), 0);
                  const totalNet = rows.reduce((s:number, r:any) => s + (Number(r.netAmount) || 0), 0);
                  const totalRow = header.map(h => {
                    if (h === 'id') return 'TOTAL';
                    if (h === 'amount') return totalAmount.toFixed(2);
                    if (h === 'shippingFee') return totalShipping.toFixed(2);
                    if (h === 'netAmount') return totalNet.toFixed(2);
                    return '';
                  }).map(s => `"${String(s).replace(/"/g,'""') }"`).join(',');
                  const csv = [header.join(',')].concat(rowStrings).concat([totalRow]).join('\n');
                  const blob = new Blob([csv], { type: 'text/csv' }); const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = `card_transactions_${txFilterStatus}_${startDate}_${endDate}.csv`; document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
                }}>
                  <FiDownload className="button-icon" />
                  Export Card CSV
                </button>
              </div>
            </div>
            <div className="table-container">
              {(stats.transactions || []).length === 0 ? (
                <div className="empty-state">
                  <MdReceipt className="empty-icon" />
                  <p>No card transactions found</p>
                </div>
              ) : (
                <>
                  {/* Desktop Table View */}
                  <div className="table-wrapper desktop-only resizable-table-wrapper">
                    {renderFlexCardTable()}
                  </div>
                  
                  {/* Mobile Card View */}
                  <div className="mobile-transaction-list mobile-only">
                    {txPageItems.map((t: any) => renderMobileTransactionCard(t))}
                  </div>
                  
                  <div className="table-footer">
                    <div className="pagination-info">
                      Showing {(txPage-1)*txPageSize + 1} - {Math.min(txPage*txPageSize, txTotal)} of {txTotal} transactions
                    </div>
                    <div className="pagination">
                      <button 
                        className="pagination-button" 
                        onClick={() => setTxPage(p => Math.max(1, p-1))} 
                        disabled={txPage<=1}
                      >
                        Previous
                      </button>
                      <div className="pagination-info">
                        Page {txPage} of {txTotalPages}
                      </div>
                      <button 
                        className="pagination-button" 
                        onClick={() => setTxPage(p => Math.min(txTotalPages, p+1))} 
                        disabled={txPage>=txTotalPages}
                      >
                        Next
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* COD Transactions Section */}
          <div className="transactions-section">
            <div className="section-header">
              <div className="section-title">
                <div className="title-icon">
                  <MdLocalShipping />
                </div>
                <div>
                  <h3>COD Transactions</h3>
                  <p>Cash on Delivery order details</p>
                </div>
              </div>
              <div className="section-actions">
                <button className="export-button secondary" onClick={() => {
                // build COD list respecting date range
                const codList = orders.filter(o => (o.paymentMethod || '').toLowerCase().includes('cash'))
                  .filter(o => {
                    const d = new Date(o.createdAt || o.updatedAt || 0);
                    const sd = new Date(startDate);
                    const ed = new Date(endDate);
                    return d >= sd && d <= new Date(ed.getFullYear(), ed.getMonth(), ed.getDate(), 23,59,59);
                  })
                  // only include delivered COD orders for CSV export
                  .filter(o => { const s = String(o.status || '').toLowerCase(); return s === 'delivered' || s === 'delivered'; })
                  .map(o => ({ id: o._id, date: o.createdAt, amount: Number(o.totalAmount) || 0, shippingFee: Number(o.shippingFee) || 0, net: (Number(o.totalAmount) || 0) - (Number(o.shippingFee) || 0), status: o.status, customerId: o.user?._id || o._id, customerEmail: o.user?.email || '', method: o.paymentMethod, tracking: o.shippingTrackingNumber || '', courier: o.slug || '' }));
                if (codList.length === 0) return alert('No COD transactions to export');
                // use a fixed header to avoid exporting customerEmail
                const header = ['id','date','amount','shippingFee','net','status','customerId','method','tracking','courier'];
                const rows = codList.map(r => header.map(h => `"${String((r as any)[h] ?? '').replace(/"/g,'""') }"`).join(','));
                // totals for COD
                const totalAmountCOD = codList.reduce((s:number, r:any) => s + (Number(r.amount) || 0), 0);
                const totalShippingCOD = codList.reduce((s:number, r:any) => s + (Number(r.shippingFee) || 0), 0);
                const totalNetCOD = codList.reduce((s:number, r:any) => s + (Number(r.net) || 0), 0);
                const totalRow = ['TOTAL', '', totalAmountCOD.toFixed(2), totalShippingCOD.toFixed(2), totalNetCOD.toFixed(2), '', '', '', '', ''].map(s => `"${String(s).replace(/"/g,'""') }"`).join(',');
                const csv = [header.join(',')].concat(rows).concat([totalRow]).join('\n');
                const blob = new Blob([csv], { type: 'text/csv' }); const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = `cod_transactions_${startDate}_${endDate}.csv`; document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
                }}>
                  <FiDownload className="button-icon" />
                  Export COD CSV
                </button>
              </div>
            </div>
            
            <div className="table-container">
              {orders.filter(o => (o.paymentMethod || '').toLowerCase().includes('cash')).length === 0 ? (
                <div className="empty-state">
                  <MdLocalShipping className="empty-icon" />
                  <p>No COD transactions found</p>
                </div>
              ) : (
                <>
                  {/* Desktop Table View */}
                  <div className="table-wrapper desktop-only resizable-table-wrapper">
                    {renderFlexCODTable()}
                  </div>
                  
                  {/* Mobile Card View */}
                  <div className="mobile-transaction-list mobile-only">
                    {codPageItems.map((c: any) => renderMobileCODCard(c))}
                  </div>
                  
                  <div className="table-footer">
                    <div className="pagination-info">
                      Showing {(codPage-1)*codPageSize + 1} - {Math.min(codPage*codPageSize, codTotalItems)} of {codTotalItems} orders
                    </div>
                    <div className="pagination">
                      <button 
                        className="pagination-button" 
                        onClick={() => setCodPage(p => Math.max(1, p-1))} 
                        disabled={codPage<=1}
                      >
                        Previous
                      </button>
                      <div className="pagination-info">
                        Page {codPage} of {Math.max(1, Math.ceil(codTotalItems / codPageSize))}
                      </div>
                      <button 
                        className="pagination-button" 
                        onClick={() => setCodPage(p => Math.min(Math.max(1, Math.ceil(codTotalItems / codPageSize)), p+1))} 
                        disabled={codPage >= Math.max(1, Math.ceil(codTotalItems / codPageSize))}
                      >
                        Next
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </>
      )}
      
      {infoModal && (
        <InfoModal
          title={infoModal.title}
          content={infoModal.content}
          onClose={() => setInfoModal(null)}
        />
      )}

      {/* Admin Order Modal - opens instead of navigating to /admin/orders/:id */}
      {modalOrderId && (
        <AdminOrderModal
          orderId={modalOrderId}
          onClose={() => setModalOrderId(null)}
          onUpdated={async () => { setModalOrderId(null); await load(); }}
        />
      )}
      {restockFor && (
        <RestockModal
          product={restockFor}
          onClose={() => setRestockFor(null)}
          onRestocked={async () => { setRestockFor(null); await load(); }}
        />
      )}
    </div>
  );
};

export default AdminDashboard;
