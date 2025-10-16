import React, { useEffect, useMemo, useState } from 'react';
import GlobalHeader from '../components/GlobalHeader';
import GlobalFooter from '../components/GlobalFooter';
import fetchWithRefresh, { API_BASE_URL } from '../utils/apiService';
import { BiPurchaseTagAlt } from 'react-icons/bi';
import { FiSearch } from 'react-icons/fi';
import '../styles/purchases.css';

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
    return () => { mounted = false; };
  }, [isAuthenticated]);

  const counts = useMemo(() => {
    const c: Record<TabKey, number> = { All: orders.length, 'To Pay': 0, 'To Ship': 0, 'To Receive': 0, Completed: 0, Cancelled: 0, 'Return Refund': 0 };
    orders.forEach(o => { const t = mapToTab(o.status); c[t] += 1; });
    return c;
  }, [orders]);

  const filtered = useMemo(() => {
    const byTab = activeTab === 'All' ? orders : orders.filter(o => mapToTab(o.status) === activeTab);
    if (!search.trim()) return byTab;
    const q = search.trim().toLowerCase();
    return byTab.filter(o => o._id.toLowerCase().includes(q) || o.items.some(it => {
      const p = typeof it.productId === 'object' ? it.productId : null;
      const name = p?.name?.toLowerCase() || '';
      return name.includes(q);
    }));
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
                      className={`purchase-card ${mapToTab(order.status) === 'To Pay' && order.paymentMethod === 'Card' ? 'clickable' : ''}`}
                      key={order._id}
                      onClick={() => { if (mapToTab(order.status) === 'To Pay' && order.paymentMethod === 'Card') onPayExisting(order); }}
                      onKeyDown={(e) => { if ((e.key === 'Enter' || e.key === ' ') && mapToTab(order.status) === 'To Pay' && order.paymentMethod === 'Card') { e.preventDefault(); onPayExisting(order); } }}
                      role={mapToTab(order.status) === 'To Pay' && order.paymentMethod === 'Card' ? 'button' : undefined}
                      aria-label={mapToTab(order.status) === 'To Pay' && order.paymentMethod === 'Card' ? `Pay order ${order._id}` : undefined}
                      tabIndex={mapToTab(order.status) === 'To Pay' && order.paymentMethod === 'Card' ? 0 : -1}
                    >
                      <div className="purchase-header">
                        <div className="purchase-id">Order ID: {order._id}</div>
                        <div className={`purchase-status status-${order.status.replace(/\s+/g, '-')}`}>{order.status}</div>
                      </div>
                      <div className="purchase-items">
                        {order.items.map((it, idx) => {
                          const p = typeof it.productId === 'object' ? it.productId : undefined;
                          const name = p?.name || 'Product';
                          const img = p?.image;
                          const lineTotal = (it.price || 0) * (it.quantity || 0);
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
                      </div>
                      {/* Inline payment modal removed; we now redirect to Checkout */}
                    </div>
                  ))
                )}
              </section>
            </>
          )}
        </div>
      </main>
      <GlobalFooter />
    </div>
  );
};

export default PurchasesPage;