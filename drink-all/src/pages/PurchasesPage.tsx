import React, { useEffect, useMemo, useState } from 'react';
import GlobalHeader from '../components/GlobalHeader';
import GlobalFooter from '../components/GlobalFooter';
import fetchWithRefresh, { API_BASE_URL } from '../utils/apiService';
import { BiPurchaseTagAlt } from 'react-icons/bi';
import RatingModal from '../components/RatingModal';
import { FiSearch } from 'react-icons/fi';
import '../styles/purchases.css';
import { formatDatePH } from '../utils/formatDatePH';

// Stripe handled on Checkout page; here we initiate payment intent and redirect

type OrderStatus = 'Pending' | 'Processing' | 'Paid' | 'Payment Failed' | 'Shipped' | 'Out For Delivery' | 'In Transit' | 'Delivered' | 'Cancelled' | 'Refunded';

interface OrderItem {
  productId: {
    _id: string;
    name: string;
    price: number;
    measurement?: string;
    image?: string;
  } | string;
  quantity: number;
  price: number;
}

interface Order {
  _id: string;
  items: OrderItem[];
  totalAmount: number;
  shippingFee: number;
  status: OrderStatus;
  paymentMethod: 'Card' | 'Cash on Delivery';
  createdAt: string;
}

type TabKey = 'All' | 'To Pay' | 'To Ship' | 'To Receive' | 'Completed' | 'Cancelled' | 'Return Refund';

const tabs: TabKey[] = ['All', 'To Pay', 'To Ship', 'To Receive', 'Completed', 'Cancelled', 'Return Refund'];

function mapToTab(status: OrderStatus): TabKey {
  switch (status) {
    case 'Pending':
    case 'Payment Failed':
      return 'To Pay';
    case 'Processing':
    case 'Paid':
      return 'To Ship';
    case 'Shipped':
    case 'Out For Delivery':
    case 'In Transit':
      return 'To Receive';
    case 'Delivered':
      return 'Completed';
    case 'Cancelled':
      return 'Cancelled';
    case 'Refunded':
      return 'Return Refund';
    default:
      return 'All';
  }
}

// Inline payment form removed; unpaid order click will redirect to Checkout

const PurchasesPage: React.FC = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [activeTab, setActiveTab] = useState<TabKey>('All');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [redirectingOrderId, setRedirectingOrderId] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [activeOrder, setActiveOrder] = useState<Order | null>(null);
  const [ratingModalOpen, setRatingModalOpen] = useState(false);
  const [ratingProductId, setRatingProductId] = useState<string>('');
  const [ratingOrderId, setRatingOrderId] = useState<string>('');
  const [trackingLoading, setTrackingLoading] = useState(false);
  const [trackingError, setTrackingError] = useState<string | null>(null);
  const [trackingInfo, setTrackingInfo] = useState<any | null>(null);
  const [recentPayment, setRecentPayment] = useState<{ orderId?: string; amount?: number; message?: string } | null>(null);
  const [receiptLoadingMap, setReceiptLoadingMap] = useState<Record<string, boolean>>({});
  const [receiptErrorMap, setReceiptErrorMap] = useState<Record<string, string | null>>({});

  const isAuthenticated = !!localStorage.getItem('accessToken');

  useEffect(() => {
    let mounted = true;
    const loadOrders = async () => {
      if (!isAuthenticated) { setLoading(false); return; }
      try {
        const response = await fetchWithRefresh(`${API_BASE_URL}/protected/orders`, { method: 'GET' });
        const data = await response.json().catch(() => ({}));
        if (mounted && response.ok && data?.success && Array.isArray(data.orders)) {
          setOrders(data.orders);
        } else if (mounted) {
          setErrorMessage(data?.message || 'Failed to load orders');
        }
      } catch (err) {
        console.error('Failed to load orders', err);
      } finally {
        if (mounted) setLoading(false);
      }
    };
    loadOrders();
    // Read one-time recentPayment flash from localStorage (set by Checkout)
    try {
      const raw = localStorage.getItem('recentPayment');
      if (raw) {
        const payload = JSON.parse(raw);
        if (payload && (payload.orderId || payload.amount)) {
          setRecentPayment(payload);
        }
        // remove after reading
        localStorage.removeItem('recentPayment');
      }
    } catch {}
    return () => { mounted = false; };
  }, [isAuthenticated]);

  // Auto-hide recent payment banner after a short time
  useEffect(() => {
    if (!recentPayment) return;
    const t = setTimeout(() => setRecentPayment(null), 6000);
    return () => clearTimeout(t);
  }, [recentPayment]);

  const counts = useMemo(() => {
    const c: Record<TabKey, number> = { All: orders.length, 'To Pay': 0, 'To Ship': 0, 'To Receive': 0, Completed: 0, Cancelled: 0, 'Return Refund': 0 };
    orders.forEach(o => { const t = mapToTab((o.status as OrderStatus) || 'Pending'); c[t] = (c[t] || 0) + 1; });
    return c;
  }, [orders]);

  const filtered = useMemo(() => {
    const byTab = activeTab === 'All' ? orders : orders.filter(o => mapToTab((o.status as OrderStatus) || 'Pending') === activeTab);
    if (!search.trim()) return byTab;
    const q = search.trim().toLowerCase();
    return byTab.filter(o => (String(o._id || '').toLowerCase().includes(q)) || (Array.isArray(o.items) && o.items.some(it => {
      const p = (it.productId && typeof it.productId === 'object') ? it.productId as any : null;
      const name = String(p?.name || (typeof it.productId === 'string' ? it.productId : '')).toLowerCase();
      return name.includes(q);
    })));
  }, [orders, activeTab, search]);

  const onPayExisting = async (order: Order) => {
    try {
      setErrorMessage(null);
      setRedirectingOrderId(order._id);
      // Persist items so Checkout can render the same order contents
      const items = order.items.map((it) => {
        const p = typeof it.productId === 'object' ? it.productId : null;
        return { name: p?.name || 'Product', quantity: it.quantity, price: it.price || (p?.price ?? 0), image: p?.image };
      });
      localStorage.setItem('existingOrderPayment', JSON.stringify({
        orderId: order._id,
        items,
        shippingFee: order.shippingFee,
        totalAmount: order.totalAmount,
      }));
      // Redirect to checkout where clientSecret will be created
      const params = new URLSearchParams({ orderId: order._id, mode: 'existing' });
      window.location.assign(`/checkout?${params.toString()}`);
    } catch (err) {
      setErrorMessage((err as Error)?.message || 'Payment initiation failed');
      setRedirectingOrderId(null);
    }
  };

  const openTrackingModal = async (order: Order) => {
    setActiveOrder(order);
    setTrackingLoading(true);
    setTrackingError(null);
    setTrackingInfo(null);
    try {
      const res = await fetchWithRefresh(`${API_BASE_URL}/protected/track-shipment/${order._id}`, { method: 'GET' });
      const body = await res.json().catch(() => ({}));
      // AfterShip wrapper: try several common shapes
      const info = body?.trackingInfo ?? body?.data ?? body?.tracking ?? body;
      if (!res.ok) {
        const msg = body?.message || 'Failed to fetch tracking information';
        setTrackingError(msg);
      } else if (!info) {
        setTrackingError('No tracking information returned');
      } else {
        setTrackingInfo(info);
      }
    } catch (err) {
      setTrackingError((err as Error)?.message || 'Failed to fetch tracking');
    } finally {
      setTrackingLoading(false);
    }
  };

  const openReceipt = async (orderId: string) => {
    setReceiptErrorMap(m => ({ ...m, [orderId]: null }));
    setReceiptLoadingMap(m => ({ ...m, [orderId]: true }));
    try {
      const token = localStorage.getItem('accessToken');
      const res = await fetch(`${API_BASE_URL}/protected/order-receipt/${orderId}`, { headers: { Authorization: token ? `Bearer ${token}` : '' } });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(body?.message || 'Receipt not available');
      const url = body.receiptUrl;
      if (url) window.open(url, '_blank');
      else setReceiptErrorMap(m => ({ ...m, [orderId]: 'Receipt not available' }));
    } catch (err) {
      setReceiptErrorMap(m => ({ ...m, [orderId]: (err as Error)?.message || 'Failed to fetch receipt' }));
    } finally {
      setReceiptLoadingMap(m => ({ ...m, [orderId]: false }));
    }
  };

  const closeTrackingModal = () => {
    setActiveOrder(null);
    setTrackingInfo(null);
    setTrackingError(null);
    setTrackingLoading(false);
  };

  // Close modal on Escape
  useEffect(() => {
    if (!activeOrder) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') closeTrackingModal(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeOrder]);

  // const onPaymentSuccessRefresh = async () => {
  //   // Refresh orders when returning from checkout (noop here but kept for parity)
  //   try {
  //     const res = await fetchWithRefresh(`${API_BASE_URL}/protected/orders`, { method: 'GET' });
  //     if (res?.success && Array.isArray(res.orders)) setOrders(res.orders);
  //   } catch {}
  // };

  return (
    <div className="purchases-page">
      <GlobalHeader />
      <main className="purchases-content">
        <div className="purchases-container">
          <header className="purchases-header">
            <h1 className="purchases-title"><BiPurchaseTagAlt aria-hidden="true" /> My Purchases</h1>
            <p className="purchases-subtitle">Track orders and complete payments</p>
          </header>

          {!isAuthenticated && (
            <div className="purchases-banner purchases-error" role="alert">Please sign in to view your purchases.</div>
          )}

          {recentPayment && (
            <div className="purchases-banner purchases-success" role="status">
              {recentPayment.message || 'Payment successful.'} {recentPayment.orderId && (<span>Order ID: <strong>{recentPayment.orderId}</strong></span>)} {typeof recentPayment.amount === 'number' && (<span> — Paid ₱{recentPayment.amount.toFixed(2)}</span>)}
            </div>
          )}

          {loading ? (
            <div className="purchases-loading">Loading your orders…</div>
          ) : (
            <>
              {errorMessage && (
                <div className="purchases-banner purchases-error" role="alert">{errorMessage}</div>
              )}
              <div className="purchases-toolbar">
                <div className="purchases-tabs" role="tablist" aria-label="Order status categories">
                  {tabs.map(t => (
                    <button
                      key={`tab-${t}`}
                      role="tab"
                      aria-selected={activeTab === t}
                      className={`purchases-tab ${activeTab === t ? 'active' : ''}`}
                      onClick={() => setActiveTab(t)}
                    >
                      {t}
                      {counts[t] > 0 && <span className="tab-badge" aria-hidden="true">{counts[t]}</span>}
                    </button>
                  ))}
                </div>

                <div className="purchases-search purchases-search-bar">
                  <FiSearch className="purchases-search-icon" aria-hidden="true" />
                  <input
                    type="text"
                    placeholder="Search by Order ID / Name"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    aria-label="Search orders"
                  />
                </div>
              </div>

              <section className="purchases-list" aria-labelledby="orders-title">
                <h2 id="orders-title" className="visually-hidden">Orders</h2>
                {filtered.length === 0 ? (
                  <div className="purchases-empty" role="status">No orders in {activeTab}.</div>
                ) : (
                  filtered.map(order => (
                    <div
                      className={`purchase-card clickable`}
                      key={order._id}
                      onClick={() => openTrackingModal(order)}
                      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openTrackingModal(order); } }}
                      role="button"
                      aria-label={`View order ${order._id} details`}
                      tabIndex={0}
                    >
                                      <div className="purchase-header">
                                        <div className="purchase-id">Order ID: {order._id}</div>
                                        <div className={`purchase-status status-${String(order.status || 'Unknown').replace(/\s+/g, '-')}`}>{order.status || 'Unknown'}</div>
                                      </div>
                      <div className="purchase-items">
                        {(order.items || []).map((it, idx) => {
                          const p = (it.productId && typeof it.productId === 'object') ? (it.productId as any) : undefined;
                          const name = p?.name || (typeof it.productId === 'string' ? it.productId : 'Product');
                          const img = p?.image || undefined;
                          const priceVal = (typeof it.price !== 'undefined' && it.price !== null) ? Number(it.price) : (p?.price ?? 0);
                          const lineTotal = (priceVal || 0) * (it.quantity || 0);
                          return (
                            <div className="purchase-item" key={`${order._id}-item-${idx}`}>
                              <div className="purchase-media">
                                {img ? <img src={img} alt={name} /> : <div className="placeholder" aria-hidden="true" />}
                              </div>
                              <div className="purchase-info">
                                <div className="purchase-name">{name}</div>
                                <div className="purchase-meta">Qty: {it.quantity}</div>
                              </div>
                              <div className="purchase-price">₱{lineTotal.toFixed(2)}</div>
                              {mapToTab(order.status) === 'Completed' && (
                                <div className="purchase-rate">
                                  {(() => {
                                    const already = !!(it as any).rated;
                                    const pid = (it.productId && typeof it.productId === 'object') ? (it.productId as any)?._id : String(it.productId || '');
                                    return (
                                      <button
                                        className="po-button"
                                        onClick={(e) => { e.stopPropagation(); if (!already && pid) { setRatingProductId(pid); setRatingOrderId(order._id); setRatingModalOpen(true); } }}
                                        disabled={already || !pid}
                                        aria-disabled={already || !pid}
                                      >
                                        {already ? 'Rated' : 'Rate'}
                                      </button>
                                    );
                                  })()}
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                      <div className="purchase-footer">
                        <div className="purchase-total">Total: ₱{(order.totalAmount || 0).toFixed(2)}</div>
                        {mapToTab(order.status) === 'To Pay' && order.paymentMethod === 'Card' && (
                          <button
                            className="po-button primary"
                            onClick={(e) => { e.stopPropagation(); onPayExisting(order); }}
                            disabled={redirectingOrderId === order._id}
                          >
                            {redirectingOrderId === order._id ? 'Redirecting…' : 'Pay Now'}
                          </button>
                        )}
                        {order.paymentMethod === 'Card' && (
                          <div style={{ marginLeft: 12, display: 'inline-block' }}>
                            <button className="po-button" onClick={(e) => { e.stopPropagation(); openReceipt(order._id); }} disabled={!!receiptLoadingMap[order._id]}> {receiptLoadingMap[order._id] ? 'Loading…' : 'View receipt'}</button>
                            {receiptErrorMap[order._id] && <div className="muted" style={{ color: '#b91c1c', marginTop: 6 }}>{receiptErrorMap[order._id]}</div>}
                          </div>
                        )}
                      </div>
                      {/* Inline payment modal removed; we now redirect to Checkout */}
                    </div>
                  ))
                )}
              </section>
              
              {/* Tracking modal */}
              {/* Rating modal */}
              <RatingModal
                open={ratingModalOpen}
                onClose={() => setRatingModalOpen(false)}
                productId={ratingProductId}
                orderId={ratingOrderId}
                onSubmitted={(updatedProduct) => {
                  // Notify other parts of the app to refresh product data
                  try { window.dispatchEvent(new CustomEvent('product_updated', { detail: updatedProduct })); } catch {}
                  setErrorMessage('Thanks for your review — it will appear shortly.');
                  setTimeout(() => setErrorMessage(null), 3000);
                }}
              />
              {activeOrder && (
                <div
                  className="purchases-modal-overlay"
                  role="dialog"
                  aria-modal="true"
                  aria-label={`Tracking details for order ${activeOrder._id}`}
                  onClick={(e) => { if (e.target === e.currentTarget) closeTrackingModal(); }}
                >
                  <div className="purchases-modal">
                    <button className="purchases-modal-close" aria-label="Close" onClick={closeTrackingModal}>×</button>
                    <div className="purchases-modal-body">
                      <h3>Order {activeOrder._id}</h3>
                      <div className="purchase-status-line">Status: <strong>{activeOrder.status}</strong> <span className="status-tab">({mapToTab(activeOrder.status)})</span></div>

                      {trackingLoading ? (
                        <div className="tracking-loading">Loading tracking information…</div>
                      ) : trackingError ? (
                        <div className="tracking-error" role="alert">{trackingError}</div>
                      ) : trackingInfo && Array.isArray(trackingInfo.checkpoints) && trackingInfo.checkpoints.length > 0 ? (
                        <div className="tracking-checkpoints">
                          <h4>Tracking checkpoints</h4>
                          <ul>
                            {trackingInfo.checkpoints.slice().reverse().map((cp: any, idx: number) => (
                              <li key={`cp-${idx}`} className="tracking-checkpoint">
                                <div className="cp-time">{formatDatePH(cp.checkpoint_time || cp.time || cp.updated_at || cp.created_at)}</div>
                                <div className="cp-location">{cp.location ? `${cp.location.city || ''}${cp.location.city && cp.location.country_name ? ', ' : ''}${cp.location.country_name || ''}` : ''}</div>
                                <div className="cp-message">{cp.message || cp.status || cp.tag || ''}</div>
                              </li>
                            ))}
                          </ul>
                        </div>
                      ) : (
                        <div className="tracking-empty">No tracking information available yet.</div>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </main>
      <GlobalFooter />
    </div>
  );
};

export default PurchasesPage;