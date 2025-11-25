import React, { useEffect, useMemo, useState, useRef } from 'react';
import GlobalHeader from '../components/GlobalHeader';
import GlobalFooter from '../components/GlobalFooter';
import fetchWithRefresh, { API_BASE_URL } from '../utils/apiService';
import { BiPurchaseTagAlt } from 'react-icons/bi';
import RatingModal from '../components/RatingModal';
import ConfirmModal from '../admin/ConfirmModal';
import { FiSearch, FiChevronLeft, FiChevronRight, FiPackage, FiRefreshCw, FiInfo } from 'react-icons/fi';
import '../styles/purchases-luxury.css';
import '../styles/purchases-luxury-mobile.css';
import '../styles/purchases-modals.css';
import { formatDatePH } from '../utils/formatDatePH';
import canCancelOrderStatus from '../utils/orderHelpers';

// Stripe handled on Checkout page; here we initiate payment intent and redirect

type OrderStatus = 'Pending' | 'Processing' | 'Paid' | 'Payment Failed' | 'Shipped' | 'Out For Delivery' | 'In Transit' | 'Delivered' | 'Cancelled' | 'Refunded' | 'For Pickup' | 'Ready For Pickup' | 'Picked Up';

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
  paymentMethod: 'Card' | 'Cash on Delivery' | 'Pick Up';
  createdAt: string;
}

type TabKey = 'All' | 'To Pay' | 'To Ship' | 'To Receive' | 'For Pickup' | 'Ready For Pickup'  | 'Picked Up' | 'Completed' | 'Cancelled';

// Add To Pickup for orders that are awaiting in-store pickup and Picked Up for orders which were collected
const tabs: TabKey[] = ['All', 'To Pay', 'To Ship', 'To Receive', 'For Pickup', 'Ready For Pickup', 'Picked Up', 'Completed', 'Cancelled'];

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
    case 'For Pickup':
      return 'For Pickup';
    case 'Ready For Pickup':
      return 'Ready For Pickup';
    case 'Picked Up':
      return 'Picked Up';
    case 'Delivered':
      return 'Completed';
    case 'Cancelled':
      return 'Cancelled';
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
  const [cancelConfirmOrderId, setCancelConfirmOrderId] = useState<string | null>(null);
  const [cancelProcessing, setCancelProcessing] = useState(false);
  const [refundSuccessModal, setRefundSuccessModal] = useState<{ isOpen: boolean; orderId: string; amount: number } | null>(null);
  const [expandedOrders, setExpandedOrders] = useState<Record<string, boolean>>({});
  
  // Luxury redesign states
  const [toast, setToast] = useState<string | null>(null);
  const [progress, setProgress] = useState(0);
  const progressRef = useRef<number | null>(null);
  const [hasLoadedOnce, setHasLoadedOnce] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(9); // 3 columns × 3 rows default

  const isAuthenticated = !!localStorage.getItem('accessToken');

  // Helper: ensure orders are sorted by createdAt (newest first)
  const sortOrdersByDate = (list: Order[] | undefined | null) => {
    if (!Array.isArray(list)) return [] as Order[];
    return list.slice().sort((a, b) => {
      const ta = new Date(a.createdAt || 0).getTime();
      const tb = new Date(b.createdAt || 0).getTime();
      return tb - ta; // newest first
    });
  };

  // Toast notification helper
  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3500);
  };

  // Progress bar utilities
  const startProgress = () => {
    setProgress(10);
    if (progressRef.current) clearInterval(progressRef.current);
    progressRef.current = window.setInterval(() => {
      setProgress((prev) => {
        if (prev >= 90) return prev;
        const inc = Math.random() * 7 + 1;
        return Math.min(prev + inc, 90);
      });
    }, 350);
  };

  const stopProgress = () => {
    if (progressRef.current) {
      clearInterval(progressRef.current);
      progressRef.current = null;
    }
    setProgress(100);
    setTimeout(() => setProgress(0), 450);
  };

  // Dynamic page size calculation based on viewport width
  useEffect(() => {
    const calcPageSize = () => {
      const w = window.innerWidth;
      let cols = 1;
      if (w >= 1600) cols = 4;
      else if (w >= 1200) cols = 3;
      else if (w >= 768) cols = 2;
      else cols = 1;
      setPageSize(cols * 3); // 3 rows
    };
    calcPageSize();
    window.addEventListener('resize', calcPageSize);
    return () => window.removeEventListener('resize', calcPageSize);
  }, []);

  useEffect(() => {
    let mounted = true;
    const loadOrders = async () => {
      if (!isAuthenticated) { setLoading(false); return; }
      
      // Use spinner for first load, progress bar for subsequent
      if (!hasLoadedOnce) {
        setLoading(true);
      } else {
        startProgress();
      }
      
      try {
        const response = await fetchWithRefresh(`${API_BASE_URL}/protected/orders`, { method: 'GET' });
        const data = await response.json().catch(() => ({}));
        if (mounted && response.ok && data?.success && Array.isArray(data.orders)) {
          setOrders(sortOrdersByDate(data.orders));
          setHasLoadedOnce(true);
        } else if (mounted) {
          setErrorMessage(data?.message || 'Failed to load orders');
        }
      } catch (err) {
        console.error('Failed to load orders', err);
        if (mounted) showToast('Failed to load orders');
      } finally {
        if (mounted) {
          setLoading(false);
          if (hasLoadedOnce) stopProgress();
        }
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
    const c: Record<TabKey, number> = { All: orders.length, 'To Pay': 0, 'To Ship': 0,  'To Receive': 0, 'For Pickup': 0,'Ready For Pickup': 0, 'Picked Up': 0, Completed: 0, Cancelled: 0 };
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

  // Pagination
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const paginatedOrders = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filtered.slice(start, start + pageSize);
  }, [filtered, currentPage, pageSize]);

  // Reset to page 1 when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [activeTab, search]);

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
      const errMsg = (err as Error)?.message || 'Payment initiation failed';
      showToast(errMsg);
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
    // Open a placeholder tab synchronously to avoid mobile popup blockers
    const placeholder = window.open('', '_blank');
    if (placeholder) {
      try { placeholder.opener = null; } catch {}
      // Optional minimal content to avoid a blank white screen while waiting
      try { placeholder.document.write('<!doctype html><title>Loading receipt…</title><p style="font:14px/1.4 -apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif;padding:16px;">Loading receipt…</p>'); } catch {}
    }

    setReceiptLoadingMap(m => ({ ...m, [orderId]: true }));
    try {
      const token = localStorage.getItem('accessToken');
      const res = await fetch(`${API_BASE_URL}/protected/order-receipt/${orderId}`, { headers: { Authorization: token ? `Bearer ${token}` : '' } });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(body?.message || 'Receipt not available');
      const url = body.receiptUrl;
      if (url) {
        if (placeholder) {
          // Navigate the already-opened tab to the receipt URL
          try { placeholder.location.href = url; }
          catch {
            // Fallback if navigation assignment fails
            try { placeholder.close(); } catch {}
            window.location.assign(url);
          }
        } else {
          // If a new window couldn't be opened (blocked), navigate current tab
          window.location.assign(url);
        }
      } else {
        if (placeholder) { try { placeholder.close(); } catch {} }
        showToast('Receipt not available');
      }
    } catch (err) {
      if (placeholder) { try { placeholder.close(); } catch {} }
      const errMsg = (err as Error)?.message || 'Failed to fetch receipt';
      showToast(errMsg);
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
      
      {/* Progress Bar */}
      {progress > 0 && progress < 100 && (
        <div 
          className="purchases-progress-bar" 
          style={{ transform: `scaleX(${progress / 100})` }}
        />
      )}
      
      <main className="purchases-content">
        <div className="purchases-container">
          <div className="purchases-panel">
            <header className="purchases-header">
              <div className="purchases-title-section">
                <h1 className="purchases-title">
                  <BiPurchaseTagAlt aria-hidden="true" /> 
                  My Purchases
                </h1>
                <p className="purchases-subtitle">Track orders and complete payments</p>
              </div>
              <div className="purchases-actions">
                <button 
                  className="po-button secondary"
                  onClick={() => window.location.reload()}
                  aria-label="Refresh orders"
                >
                  <FiRefreshCw /> Refresh
                </button>
              </div>
            </header>

            {!isAuthenticated && (
              <div className="purchases-banner error" role="alert">
                Please sign in to view your purchases.
              </div>
            )}

            {recentPayment && (
              <div className="purchases-banner success" role="status">
                {recentPayment.message || 'Payment successful.'} 
                {recentPayment.orderId && (
                  <span>Order ID: <strong>{recentPayment.orderId}</strong></span>
                )} 
                {typeof recentPayment.amount === 'number' && (
                  <span> — Paid ₱{recentPayment.amount.toFixed(2)}</span>
                )}
              </div>
            )}

            {loading && !hasLoadedOnce ? (
              <div className="purchases-loading">
                <div className="purchases-spinner"></div>
                <p>Loading your orders…</p>
              </div>
            ) : (
              <>
                {errorMessage && (
                  <div className="purchases-banner error" role="alert">{errorMessage}</div>
                )}
                
                {/* Tabs */}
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

                {/* Search Bar */}
                <div className="purchases-controls-row">
                  <div className="purchases-search-bar">
                    <FiSearch className="purchases-search-icon" aria-hidden="true" />
                    <input
                      type="text"
                      placeholder="Search by Order ID or Product Name"
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      aria-label="Search orders"
                    />
                  </div>
                </div>

                {/* Orders Grid */}
                <section aria-labelledby="orders-title">
                  <h2 id="orders-title" className="visually-hidden">Orders</h2>
                  
                  {filtered.length === 0 ? (
                    <div className="purchases-empty" role="status">
                      <div className="purchases-empty-icon">
                        <FiPackage />
                      </div>
                      <div className="purchases-empty-text">No orders found</div>
                      <div className="purchases-empty-subtext">
                        {activeTab === 'All' 
                          ? 'Start shopping to see your orders here'
                          : `No orders in ${activeTab}`
                        }
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="purchases-grid">
                        {paginatedOrders.map(order => (
                          <div
                            className="purchase-card"
                            key={order._id}
                            onClick={() => openTrackingModal(order)}
                            onKeyDown={(e) => { 
                              if (e.key === 'Enter' || e.key === ' ') { 
                                e.preventDefault(); 
                                openTrackingModal(order); 
                              } 
                            }}
                            role="button"
                            aria-label={`View order ${order._id} details`}
                            tabIndex={0}
                          >
                            <div className="purchase-header">
                              <div className="purchase-id" title={`Order ID: ${order._id}`}>
                                Order ID: {order._id}
                              </div>
                              <div className={`purchase-status status-${String(order.status || 'Unknown').replace(/\s+/g, '-')}`}>
                                {order.status || 'Unknown'}
                              </div>
                            </div>
                            
                            <div className="purchase-items">
                              {(() => {
                                const items = order.items || [];
                                const isExpanded = !!expandedOrders[order._id];
                                const displayedItems = isExpanded ? items : items.slice(0, 2);
                                const hasMore = items.length > 2;
                                return (
                                  <>
                                    {displayedItems.map((it, idx) => {
                                      const p = (it.productId && typeof it.productId === 'object') ? (it.productId as any) : undefined;
                                      const name = p?.name || (typeof it.productId === 'string' ? it.productId : 'Product');
                                      const img = p?.image || undefined;
                                      const priceVal = (typeof it.price !== 'undefined' && it.price !== null) ? Number(it.price) : (p?.price ?? 0);
                                      const lineTotal = (priceVal || 0) * (it.quantity || 0);
                                      return (
                                        <div className="purchase-item" key={`${order._id}-item-${idx}`}>
                                          <div className="purchase-media">
                                            {img ? (
                                              <img src={img} alt={name} />
                                            ) : (
                                              <div className="placeholder" aria-hidden="true">
                                                <FiPackage />
                                              </div>
                                            )}
                                          </div>
                                          <div className="purchase-info">
                                            <div className="purchase-name" title={name}>{name}</div>
                                            <div className="purchase-meta">Qty: {it.quantity}</div>
                                          </div>
                                          <div className="purchase-price">₱{lineTotal.toFixed(2)}</div>
                                          {(['Completed','Picked Up'] as TabKey[]).includes(mapToTab(order.status)) && (
                                            <div className="purchase-rate">
                                              {(() => {
                                                const already = !!(it as any).rated;
                                                const pid = (it.productId && typeof it.productId === 'object') ? (it.productId as any)?._id : String(it.productId || '');
                                                return (
                                                  <button
                                                    className="po-button secondary"
                                                    onClick={(e) => { 
                                                      e.stopPropagation(); 
                                                      if (!already && pid) { 
                                                        setRatingProductId(pid); 
                                                        setRatingOrderId(order._id); 
                                                        setRatingModalOpen(true); 
                                                      } 
                                                    }}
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
                                    {hasMore && (
                                      <div className="purchase-see-more">
                                        <button
                                          className="po-button secondary"
                                          onClick={(e) => {
                                            e.stopPropagation();
                                            setExpandedOrders(prev => ({ ...prev, [order._id]: !prev[order._id] }));
                                          }}
                                          aria-label={isExpanded ? `See fewer items in order ${order._id}` : `See all ${items.length} items in order ${order._id}`}
                                        >
                                          {isExpanded ? 'See less' : `See more (${items.length - 2} more)`}
                                        </button>
                                      </div>
                                    )}
                                  </>
                                );
                              })()}
                            </div>
                            
                            <div className="purchase-footer">
                              <div className="purchase-summary-breakdown">
                                <div className="purchase-summary-row">
                                  <span>Subtotal</span>
                                  <span className="purchase-summary-amount">₱{((order.totalAmount || 0) - (order.shippingFee || 0)).toFixed(2)}</span>
                                </div>
                                <div className="purchase-summary-row">
                                  <span>Shipping</span>
                                  <span className="purchase-summary-amount">₱{(order.shippingFee || 0).toFixed(2)}</span>
                                </div>
                                <div className="purchase-summary-row total">
                                  <span>Total</span>
                                  <span className="purchase-summary-amount">₱{(order.totalAmount || 0).toFixed(2)}</span>
                                </div>
                              </div>
                              <div className="purchase-footer-actions">
                                {/* Payment Method Badge */}
                                <div className="payment-method-badge">
                                  {order.paymentMethod === 'Card' ? '💳 Card' : order.paymentMethod === 'Pick Up' ? '📦 Pick Up' : '💵 COD'}
                                </div>
                                <div style={{ display: 'flex', gap: '8px', flexDirection: 'row' }}>
                                {/* Pay Now button for pending card payments */}
                                {mapToTab(order.status) === 'To Pay' && order.paymentMethod === 'Card' && (
                                  <button
                                    className="po-button primary"
                                    onClick={(e) => { e.stopPropagation(); onPayExisting(order); }}
                                    disabled={redirectingOrderId === order._id}
                                  >
                                    {redirectingOrderId === order._id ? 'Redirecting…' : 'Pay'}
                                  </button>
                                )}
                                
                                {/* View Receipt removed from purchase card — moved into order modal to avoid layout issues */}
                                {/* Cancel button - show when status is Pending, Paid, or For Pickup */}
                                {(() => {
                                  // Use helper so logic is shared and easily testable
                                  return canCancelOrderStatus(order.status) ? (
                                    <button
                                      className="po-button danger"
                                      onClick={(e) => { e.stopPropagation(); setCancelConfirmOrderId(order._id); }}
                                      disabled={cancelProcessing}
                                    >
                                      Cancel
                                    </button>
                                  ) : null;
                                })()}
                                </div>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                      {/* Pagination */}
                      {totalPages > 1 && (
                        <div className="purchases-pagination">
                          <button
                            className="purchases-pagination-btn"
                            onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                            disabled={currentPage === 1}
                            aria-label="Previous page"
                          >
                            <FiChevronLeft /> <span>Previous</span>
                          </button>
                          
                          <div className="purchases-pagination-info">
                            Page <span className="purchases-pagination-current">{currentPage}</span> of <span className="purchases-pagination-total">{totalPages}</span>
                          </div>
                          
                          <button
                            className="purchases-pagination-btn"
                            onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                            disabled={currentPage === totalPages}
                            aria-label="Next page"
                          >
                            <span>Next</span> <FiChevronRight />
                          </button>
                        </div>
                      )}
                    </>
                  )}
                  </section>
              </>
            )}
          </div>
          
          {/* Toast Notifications */}
          <div className="purchases-toast-container">
            {toast && <div className="purchases-toast">{toast}</div>}
          </div>
        </div>
      </main>
      
      {/* Rating Modal */}
      <RatingModal
        open={ratingModalOpen}
        onClose={() => setRatingModalOpen(false)}
        productId={ratingProductId}
        orderId={ratingOrderId}
        onSubmitted={(updatedProduct) => {
          // Notify other parts of the app to refresh product data
          try { 
            window.dispatchEvent(new CustomEvent('product_updated', { detail: updatedProduct })); 
          } catch {}
          showToast('Thanks for your review — it will appear shortly.');
        }}
      />
      
      {/* Tracking Modal */}
      {activeOrder && (
        <div
          className="purchases-modal-overlay"
          role="dialog"
          aria-modal="true"
          aria-label={`Tracking details for order ${activeOrder._id}`}
          onClick={(e) => { if (e.target === e.currentTarget) closeTrackingModal(); }}
        >
          <div className="purchases-modal">
            <button 
              className="purchases-modal-close" 
              aria-label="Close" 
              onClick={closeTrackingModal}
            >
              ×
            </button>
            <div className="purchases-modal-body">
              <h3>Order {activeOrder._id}</h3>
              <div className="purchase-status-line">
                Status: <strong>{activeOrder.status}</strong> 
                <span className="status-tab">({mapToTab(activeOrder.status)})</span>
              </div>

              {/* Modal actions: View Receipt when paid + card */}
              {(activeOrder.paymentMethod === 'Card' && (String(activeOrder.status) !== 'Pending')) && (
                <div className="purchases-modal-actions" style={{ marginTop: '12px', display: 'flex', gap: '8px' }}>
                  <button
                    className="po-button secondary"
                    onClick={(e) => { e.stopPropagation(); openReceipt(activeOrder._id); }}
                    disabled={!!receiptLoadingMap[activeOrder._id]}
                    aria-label="View receipt"
                  >
                    {receiptLoadingMap[activeOrder._id] ? 'Loading…' : 'View Receipt'}
                  </button>
                </div>
              )}

              {activeOrder.paymentMethod === 'Pick Up' ? (
                <div className="pickup-info">
                  {activeOrder.status === 'For Pickup' && (
                    <div className="pickup-message">Your order is queued for in-store pickup. We'll notify you when it's ready to collect.</div>
                  )}
                  {activeOrder.status === 'Ready For Pickup' && (
                    <div className="pickup-message">Your order is ready for pickup — bring your Order ID to the store to collect your items.</div>
                  )}
                  {activeOrder.status === 'Picked Up' && (
                    <div className="pickup-message">This order has been picked up.</div>
                  )}
                  <div style={{ marginTop: 8, fontSize: 13, color: '#6b7280' }}>
                    Pickup location: <strong>DRINKALL Store</strong> — Unit 12 Millennium Commercial Center Emilio Aguinaldo Highway Palico 3, Imus, Philippines
                  </div>
                </div>
              ) : trackingLoading ? (
                <div className="tracking-loading">Loading tracking information…</div>
              ) : trackingError ? (
                <div className="tracking-error" role="alert">{trackingError}</div>
              ) : trackingInfo && Array.isArray(trackingInfo.checkpoints) && trackingInfo.checkpoints.length > 0 ? (
                <div className="tracking-checkpoints">
                  <h4>Tracking checkpoints</h4>
                  <ul>
                    {trackingInfo.checkpoints.slice().reverse().map((cp: any, idx: number) => (
                      <li key={`cp-${idx}`} className="tracking-checkpoint">
                        <div className="cp-time">
                          {formatDatePH(cp.checkpoint_time || cp.time || cp.updated_at || cp.created_at)}
                        </div>
                        <div className="cp-body">
                          <div className="cp-location">
                            {cp.location ? `${cp.location}` : ''}
                          </div>
                          <div className="cp-message">
                            {cp.message || cp.status || cp.tag || ''}
                          </div>
                        </div>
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
      {/* Cancel Confirmation Modal */}
      {cancelConfirmOrderId && (
        <ConfirmModal
          isOpen={!!cancelConfirmOrderId}
          title="Cancel Order"
          message="Are you sure you want to cancel this order? This action cannot be undone."
          icon={<FiInfo size={32} />}
          confirmText="Cancel Order"
          cancelText="Keep Order"
          onConfirm={async () => {
            const oid = cancelConfirmOrderId;
            setCancelConfirmOrderId(null);
            if (!oid) return;
            setCancelProcessing(true);
            try {
              const res = await fetchWithRefresh(`${API_BASE_URL}/protected/cancel-order/${oid}`, { method: 'POST' });
              const body = await res.json().catch(() => ({}));
              if (!res.ok) throw new Error(body?.message || `Cancel failed (${res.status})`);
              
              // Check if this was a refund (paid card order)
              const isRefund = body?.message?.includes('refunded successfully');
              const order = orders.find(o => o._id === oid);
              
              if (isRefund && order?.paymentMethod === 'Card') {
                // Show refund success modal
                setRefundSuccessModal({ 
                  isOpen: true, 
                  orderId: oid, 
                  amount: order.totalAmount 
                });
              } else {
                showToast(body?.message || 'Order cancelled');
              }
              
              // reload orders
              const r = await fetchWithRefresh(`${API_BASE_URL}/protected/orders`, { method: 'GET' });
              const d = await r.json().catch(() => ({}));
              if (r.ok && Array.isArray(d.orders)) setOrders(sortOrdersByDate(d.orders));
            } catch (err) {
              showToast((err as Error).message || 'Failed to cancel order');
            } finally {
              setCancelProcessing(false);
            }
          }}
          onCancel={() => setCancelConfirmOrderId(null)}
        />
      )}
      
      {/* Refund Success Modal */}
      {refundSuccessModal?.isOpen && (
        <div className="purchases-modal-overlay" onClick={() => setRefundSuccessModal(null)}>
          <div className="purchases-modal refund-success-modal">
            <button 
              className="purchases-modal-close" 
              aria-label="Close" 
              onClick={() => setRefundSuccessModal(null)}
            >
              ×
            </button>
            <div className="purchases-modal-body refund-success-body">
              <div className="refund-success-icon">
                <svg viewBox="0 0 52 52" aria-hidden="true">
                  <circle cx="26" cy="26" r="25" fill="none" stroke="#22c55e" strokeWidth="3" strokeDasharray="166" strokeDashoffset="166" style={{animation: 'stroke 0.6s cubic-bezier(.65, .0, .45, 1) forwards'}} />
                  <path fill="none" stroke="#22c55e" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="48" strokeDashoffset="48" d="M14 27l7 7 16-16" style={{animation: 'stroke 0.3s cubic-bezier(.65, .0, .45, 1) 0.6s forwards'}} />
                </svg>
              </div>
              <h2 className="refund-success-title">Refund Successful</h2>
              <p className="refund-success-message">
                Your order has been cancelled and ₱{refundSuccessModal.amount.toFixed(2)} has been refunded to your card.
              </p>
              <div className="refund-success-actions">
                <button 
                  className="po-button secondary"
                  onClick={() => {
                    setRefundSuccessModal(null);
                    openReceipt(refundSuccessModal.orderId);
                  }}
                >
                  View Receipt
                </button>
                <button 
                  className="po-button primary"
                  onClick={() => setRefundSuccessModal(null)}
                >
                  Continue
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
      
      <GlobalFooter />
    </div>
  );
};

export default PurchasesPage;