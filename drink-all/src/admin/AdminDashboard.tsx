import React, { useEffect, useMemo, useRef, useState } from 'react';
import fetchWithRefresh, { API_BASE_URL } from '../utils/apiService';
import '../styles/admin-dashboard.css';
import { useNavigate } from 'react-router-dom';
import SalesChart from './SalesChart';
import { formatDatePH } from '../utils/formatDatePH';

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
  const [progress, setProgress] = useState(0);
  const progressRef = useRef<number | null>(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    // if UI was rendered before, show a determinate progress bar instead of skeleton
    if (hasLoadedOnce) startProgress();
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
  if (rp.ok && Array.isArray(dp?.data)) setProducts(dp.data);
    } catch (err) {
      setError((err as Error).message || 'Failed to load dashboard');
    } finally { setLoading(false); stopProgress(); }
  };

  const startProgress = () => {
    // start at 10% and increment toward 90% until stopped
    setProgress(10);
    if (progressRef.current) window.clearInterval(progressRef.current);
    progressRef.current = window.setInterval(() => {
      setProgress(p => {
        const inc = Math.random() * 6 + 1; // 1-7%
        return Math.min(90, Math.round((p + inc) * 10) / 10);
      });
    }, 350) as unknown as number;
  };

  const stopProgress = () => {
    if (progressRef.current) { window.clearInterval(progressRef.current); progressRef.current = null; }
    setProgress(100);
    // show completed state briefly then hide
    setTimeout(() => setProgress(0), 450);
  };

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

  const toggleRefund = (id: string) => {
    setExpandedRefunds(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const toggleUser = (id: string) => {
    setExpandedUsers(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const toggleCodUser = (id: string) => {
    setExpandedCodUsers(prev => ({ ...prev, [id]: !prev[id] }));
  };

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
    if (m.orderId) return <button className="linkish" onClick={() => navigate(`/admin/orders/${m.orderId}`)}>{`Order ID: ${m.orderId}`}</button>;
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

  const renderShort = (val: any, max = 32) => {
    const s = String(val ?? '');
    if (s.length <= max) return s;
    return <span title={s}>{s.slice(0, max-1)}…</span>;
  };

  const statusBadge = (s: string) => {
    const base: React.CSSProperties = { padding: '4px 8px', borderRadius: 6, color: '#fff', display: 'inline-block', fontSize: 12 };
    switch ((s||'').toLowerCase()) {
      case 'succeeded': return <span style={{ ...base, background: '#16a34a' }}>{s}</span>;
      case 'refunded': return <span style={{ ...base, background: '#7c3aed' }}>{s}</span>;
      case 'partially_refunded': return <span style={{ ...base, background: '#a78bfa' }}>{s}</span>;
      case 'requires_payment_method': return <span style={{ ...base, background: '#f59e0b' }}>{s}</span>;
      case 'canceled': return <span style={{ ...base, background: '#dc2626' }}>{s}</span>;
      default: return <span style={{ ...base, background: '#6b7280' }}>{s}</span>;
    }
  };

  return (
    <div className="admin-panel container dashboard-root">
      <div className="dashboard-header">
        <div>
          <h2>Admin Dashboard</h2>
          <div className="admin-sub">Overview of sales, orders and activity</div>
        </div>
        <div className="dashboard-actions">
          <input placeholder="Search dashboard..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} style={{ padding: '6px 8px', borderRadius: 8, border: '1px solid #e6eef8', minWidth: 220, marginRight: 8 }} />
          <select value={txSearchScope} onChange={(e) => setTxSearchScope(e.target.value as any)} style={{ marginRight: 8, padding: '6px 8px', borderRadius: 8, border: '1px solid #e6eef8' }}>
            <option value="card">Card</option>
            <option value="cod">COD</option>
            <option value="both">Both</option>
          </select>
          <button className="btn-small" onClick={load}>Refresh</button>
        </div>
      </div>

      {loading && (
        hasLoadedOnce ? (
          <div className="progress-wrap">
            <div className="progress-bar" style={{ width: `${progress}%` }} />
          </div>
        ) : (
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
        )
      )}
      {error && <div className="error">{error}</div>}

      {stats && (
        <>
          <div className="kpis">
            <div className="kpi-card">
              <div className="kpi-title">Total Sales</div>
              <div className="kpi-value">{formatPrice((stats?.totalSales || 0) + (codTotal || 0))}</div>
              <div className="kpi-sub">{(stats?.totalOrders || 0) + (codOrdersCount || 0)} orders (includes COD Delivered)</div>
            </div>
            <div className="kpi-card">
              <div className="kpi-title">Card Net Total</div>
              <div className="kpi-value">{formatPrice(((stats?.transactions || []).reduce((s:any, t:any) => {
                const net = (typeof t.netAmount !== 'undefined' && t.netAmount !== null) ? Number(t.netAmount) : (Number(t.amount) || 0) - (Number(t.refundedAmount) || 0) - (Number(t.shippingFee) || 0);
                return s + (Number(net) || 0);
              }, 0)) || 0)}</div>
              <div className="kpi-sub">Stripe net for period</div>
            </div>
            <div className="kpi-card">
              <div className="kpi-title">COD Net Total</div>
              <div className="kpi-value">{formatPrice(codTotal || 0)}</div>
              <div className="kpi-sub">Delivered COD net</div>
            </div>
          </div>

          <div className="date-controls" style={{ marginBottom: 12 }}>
            <label>Start: <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} /></label>
            <label style={{ marginLeft: 12 }}>End: <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} /></label>
            <button className="btn-small" style={{ marginLeft: 8 }} onClick={load}>Apply</button>
            <label style={{ marginLeft: 12 }} title="Filter transactions by Stripe status">Status:
              <select value={txFilterStatus} onChange={(e) => { setTxFilterStatus(e.target.value); setTxPage(1); }} style={{ marginLeft: 8 }}>
                <option value="succeeded">succeeded</option>
                <option value="refunded">refunded</option>
                <option value="requires_payment_method">requires_payment_method</option>
                <option value="canceled">canceled</option>
                <option value="all">all</option>
              </select>
            </label>
            <button className="btn-small" style={{ marginLeft: 8 }} onClick={() => {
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
            }}>Export Combined CSV</button>
            <label style={{ marginLeft: 12 }} title="Products at or below this stock are shown in alerts">Stock alert threshold: <input type="number" min={0} value={stockThreshold} onChange={(e) => { const v = Number(e.target.value || 0); setStockThreshold(v); try { localStorage.setItem('admin_stock_threshold', String(v)); } catch {} }} style={{ width: 72, marginLeft: 8 }} /></label>
          </div>

          <div className="dashboard-grid">
            <div className="card chart-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <h3>Sales</h3>
                  <div>
                    <label style={{ marginRight: 8 }} title="Chart granularity">View:</label>
                    <select value={chartGranularity} onChange={(e) => setChartGranularity(e.target.value as any)}>
                      <option value="day">By Day</option>
                      <option value="month">By Month</option>
                      <option value="year">By Year</option>
                    </select>
                  </div>
                </div>
                <div className="chart-area">
                  {(aggregatedChartData && aggregatedChartData.length > 0) ? (
                    <SalesChart data={aggregatedChartData} />
                  ) : <div className="muted">No chart data</div>}
                </div>
              </div>

            <div className="card side-card">
              <h3>Top Products</h3>
              {filteredTopProducts.length === 0 ? <div className="muted">No product data</div> : (
                <ul className="top-products">
                  {filteredTopProducts.map((t, i) => (
                    <li key={i} className="top-product">
                      <div className="tp-name">{t.product?.name || 'Unnamed'}</div>
                      <div className="tp-qty">{t.qty} sold</div>
                    </li>
                  ))}
                </ul>
              )}

              <h3 style={{ marginTop: 18 }}>Stock Alerts</h3>
              {stockAlerts.length === 0 ? <div className="muted">No stock alerts</div> : (
                <>
                  <ul className="stock-alerts">
                    {stockAlerts.slice(0, showStockExpanded ? undefined : 2).map((s, idx) => (
                      <li key={idx}><button className="linkish" onClick={() => navigate(`/admin/products`, { state: { openProductId: s._id } })} style={{ fontWeight:600 }}>{s.name}</button><span className="muted">{s.stock}</span></li>
                    ))}
                  </ul>
                  {stockAlerts.length > 2 && (
                    <button className="btn-small" style={{ marginTop:8 }} onClick={() => setShowStockExpanded(v => !v)}>{showStockExpanded ? 'Show less ▲' : `Show ${stockAlerts.length - 2} more ▼`}</button>
                  )}
                </>
              )}
            </div>
          </div>

          <div className="card transactions-card">
            <h3>Card Transactions (Stripe)</h3>
            <div style={{ marginBottom: 8 }}>
              <button className="btn-small" onClick={() => {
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
              }}>Export Card CSV</button>
            </div>
            {(stats.transactions || []).length === 0 ? <div className="muted">No card transactions</div> : (
              <>
                <table className="transactions-table">
                  <thead>
                    <tr><th>ID</th><th>Date</th><th>Amount</th><th>Status</th><th>Customer (id)</th><th>Method</th><th>Metadata</th><th>Receipt</th></tr>
                  </thead>
                  <tbody>
                    {txPageItems.map((t: any) => (
                      <React.Fragment key={t.id}>
                        <tr>
                          <td className="mono">{t.id}</td>
                          <td>{formatDatePH(t.createdAt)}</td>
                          <td>
                            <div>{formatPrice(t.amount)}</div>
                            <div className="muted" style={{ fontSize: 12 }}>{`Shipping: ${formatPrice(t.shippingFee ?? 0)} — Net: ${formatPrice(typeof t.netAmount !== 'undefined' ? t.netAmount : ((t.amount || 0) - (t.refundedAmount || 0) - (t.shippingFee || 0)))}`}</div>
                          </td>
                          <td>{(t.status === 'refunded' || t.status === 'partially_refunded') ? <button className="linkish" onClick={() => toggleRefund(t.id)} style={{ padding:0, border:'none', background:'transparent' }}>{statusBadge(t.status)}</button> : statusBadge(t.status)}</td>
                          <td>
                            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                              {renderShort(resolveCustomerId(t))}
                              {/* only show toggle if there is an order for this transaction */}
                              {t.metadata?.orderId && (orders.find(o => String(o._id) === String(t.metadata.orderId) || String(o.slug) === String(t.metadata.orderId))) && (
                                <button className="linkish" onClick={() => toggleUser(t.id)} style={{ padding: 0, border: 'none', background: 'transparent' }}>{expandedUsers[t.id] ? 'Hide' : 'Details'}</button>
                              )}
                            </div>
                          </td>
                          <td>{t.paymentMethod}</td>
                          <td style={{ maxWidth: 220 }}>{renderMetadata(t.metadata)}</td>
                          <td>{t.receiptUrl ? <a href={t.receiptUrl} target="_blank" rel="noreferrer">View</a> : '—'}</td>
                        </tr>
                        {(t.status === 'refunded' || t.status === 'partially_refunded') && expandedRefunds[t.id] && (
                          <tr className="muted"><td colSpan={8} style={{ padding: '8px 12px' }}>Refunded: {formatPrice(t.refundedAmount)} — Net: {formatPrice(t.netAmount ?? (t.amount - (t.refundedAmount || 0)))}</td></tr>
                        )}

                        {expandedUsers[t.id] && (() => {
                          const orderId = t.metadata?.orderId;
                          const ord = orderId ? orders.find(o => String(o._id) === String(orderId) || String(o.slug) === String(orderId)) : null;
                          const user = ord?.user;
                          return (
                            <tr className="muted"><td colSpan={8} style={{ padding: '8px 12px' }}>
                              {user ? (
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                                  <div><strong>First name:</strong> {user.firstname || '—'}</div>
                                  <div><strong>Middle name:</strong> {user.middlename || '—'}</div>
                                  <div><strong>Last name:</strong> {user.lastname || '—'}</div>
                                  <div><strong>Contact:</strong> {user.contact || '—'}</div>
                                  <div style={{ gridColumn: '1 / -1' }}><strong>Address:</strong> {user.address || '—'}</div>
                                  <div><strong>Age:</strong> {user.age ?? '—'}</div>
                                </div>
                              ) : 'No user details available'}
                            </td></tr>
                          );
                        })()}
                      </React.Fragment>
                    ))}
                  </tbody>
                </table>
                <div className="transactions-footer">
                  <div className="muted">Showing {(txPage-1)*txPageSize + 1} - {Math.min(txPage*txPageSize, txTotal)} of {txTotal}</div>
                  <div className="pagination">
                    <button onClick={() => setTxPage(p => Math.max(1, p-1))} disabled={txPage<=1}>Prev</button>
                    <div style={{ padding: '6px 8px' }}>Page {txPage} / {txTotalPages}</div>
                    <button onClick={() => setTxPage(p => Math.min(txTotalPages, p+1))} disabled={txPage>=txTotalPages}>Next</button>
                  </div>
                </div>
              </>
            )}
          </div>

          <div className="card transactions-card" style={{ marginTop: 16 }}>
            <h3>COD Transactions</h3>
            <div style={{ marginBottom: 8 }}>
              <button className="btn-small" onClick={() => {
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
              }}>Export COD CSV</button>
            </div>
            {orders.filter(o => (o.paymentMethod || '').toLowerCase().includes('cash')).length === 0 ? <div className="muted">No COD transactions</div> : (
              <>
                <table className="transactions-table">
                  <thead>
                    <tr><th>Order ID</th><th>Date</th><th>Amount</th><th>Status</th><th>Customer</th><th>Method</th><th>Tracking</th><th>Courier</th></tr>
                  </thead>
                  <tbody>
                    {codPageItems.map((c:any) => (
                      <React.Fragment key={c.id}>
                        <tr>
                          <td className="mono"><button className="linkish" onClick={() => navigate(`/admin/orders/${c.id}`)}>{c.id}</button></td>
                          <td>{formatDatePH(c.date)}</td>
                          <td>
                            <div>{formatPrice(c.amount)}</div>
                            <div className="muted" style={{ fontSize: 12 }}>{`Shipping: ${formatPrice(c.shippingFee)} — Net: ${formatPrice(c.net)}`}</div>
                          </td>
                          <td>{c.status}</td>
                          <td>
                            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                              <div>{renderShort(c.customer, 24)}</div>
                              {orders.find(o => String(o._id) === String(c.id)) && (
                                <button className="linkish" onClick={() => toggleCodUser(c.id)} style={{ padding: 0, border: 'none', background: 'transparent' }}>{expandedCodUsers[c.id] ? 'Hide' : 'Details'}</button>
                              )}
                            </div>
                          </td>
                          <td>{c.method}</td>
                          <td className="mono">{c.tracking || '—'}</td>
                          <td>{c.courier || '—'}</td>
                        </tr>
                        {expandedCodUsers[c.id] && (() => {
                          const ord = orders.find(o => String(o._id) === String(c.id));
                          const user = ord?.user;
                          return (
                            <tr className="muted"><td colSpan={8} style={{ padding: '8px 12px' }}>
                              {user ? (
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                                  <div><strong>First name:</strong> {user.firstname || '—'}</div>
                                  <div><strong>Middle name:</strong> {user.middlename || '—'}</div>
                                  <div><strong>Last name:</strong> {user.lastname || '—'}</div>
                                  <div><strong>Contact:</strong> {user.contact || '—'}</div>
                                  <div style={{ gridColumn: '1 / -1' }}><strong>Address:</strong> {user.address || '—'}</div>
                                  <div><strong>Age:</strong> {user.age ?? '—'}</div>
                                </div>
                              ) : 'No user details available'}
                            </td></tr>
                          );
                        })()}
                      </React.Fragment>
                    ))}
                  </tbody>
                </table>
                <div className="transactions-footer">
                  <div className="muted">Showing {(codPage-1)*codPageSize + 1} - {Math.min(codPage*codPageSize, codTotalItems)} of {codTotalItems}</div>
                  <div className="pagination">
                    <button onClick={() => setCodPage(p => Math.max(1, p-1))} disabled={codPage<=1}>Prev</button>
                    <div style={{ padding: '6px 8px' }}>Page {codPage} / {Math.max(1, Math.ceil(codTotalItems / codPageSize))}</div>
                    <button onClick={() => setCodPage(p => Math.min(Math.max(1, Math.ceil(codTotalItems / codPageSize)), p+1))} disabled={codPage >= Math.max(1, Math.ceil(codTotalItems / codPageSize))}>Next</button>
                  </div>
                </div>
              </>
            )}
          </div>
        </>
      )}
    </div>
  );
};

export default AdminDashboard;
