import React, { useEffect, useState } from 'react';
import GlobalHeader from '../components/GlobalHeader';
import GlobalFooter from '../components/GlobalFooter';
import '../styles/thankyou.css';
import { Link } from 'react-router-dom';
import { API_BASE_URL } from '../utils/apiService';
import { formatDatePH } from '../utils/formatDatePH';

const ThankYouPage: React.FC = () => {
  const [payload, setPayload] = useState<{ orderId?: string; amount?: number; message?: string } | null>(null);
  const issuedAt = formatDatePH(new Date());
  const [loadingReceipt, setLoadingReceipt] = useState(false);
  const [receiptError, setReceiptError] = useState<string | null>(null);
  const [orderDetails, setOrderDetails] = useState<{ paymentMethod?: string; items?: any[]; shippingFee?: number; totalAmount?: number } | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem('recentPayment');
      if (raw) {
        const p = JSON.parse(raw);
        setPayload(p);
        localStorage.removeItem('recentPayment');
      } else {
        // fallback: try sessionStorage
        const raw2 = sessionStorage.getItem('recentPayment');
        if (raw2) {
          setPayload(JSON.parse(raw2));
          sessionStorage.removeItem('recentPayment');
        }
      }
    } catch {}
  }, []);

  // Fetch order details to check payment method and get full order summary
  useEffect(() => {
    const fetchOrderDetails = async () => {
      if (!payload?.orderId) return;
      
      try {
        const token = localStorage.getItem('accessToken');
        const res = await fetch(`${API_BASE_URL}/protected/orders`, { 
          headers: { Authorization: token ? `Bearer ${token}` : '' } 
        });
        const data = await res.json().catch(() => ({}));
        if (res.ok && data.success && Array.isArray(data.orders)) {
          const order = data.orders.find((o: any) => o._id === payload.orderId);
          if (order) {
            setOrderDetails({ 
              paymentMethod: order.paymentMethod,
              items: order.items || [],
              shippingFee: order.shippingFee || 0,
              totalAmount: order.totalAmount || 0
            });
          }
        }
      } catch (err) {
        console.warn('Failed to fetch order details:', err);
      }
    };

    fetchOrderDetails();
  }, [payload?.orderId]);

  return (
    <div className="thankyou-page">
      <GlobalHeader />
      <main className="thankyou-content">
        <div className="thankyou-panel">
          <div className="ty-success-icon" aria-hidden="true">
            <svg
              className="ty-success-svg"
              viewBox="0 0 52 52"
              role="img"
              aria-label="Payment success"
            >
              <circle className="ty-success-circle" cx="26" cy="26" r="25" fill="none" />
              <path
                className="ty-success-check"
                fill="none"
                d="M14 27 L22 35 L38 19"
              />
            </svg>
          </div>
          <h1 className="ty-title">Thank you for your purchase</h1>
          {payload ? (
            <div className="thankyou-body receipt">
              <p className="ty-message" aria-live="polite">{payload.message || 'Payment successful.'}</p>
              <div className="receipt-meta">
                {payload.orderId && (
                  <div className="receipt-row">
                    <span className="receipt-label">Order ID</span>
                    <span className="receipt-value"><strong>{payload.orderId}</strong></span>
                  </div>
                )}
                <div className="receipt-row">
                  <span className="receipt-label">Issued</span>
                  <span className="receipt-value">{issuedAt}</span>
                </div>
              </div>

              {/* Order Summary */}
              {orderDetails?.items && orderDetails.items.length > 0 && (
                <div className="order-summary">
                  <h3 className="summary-title">Order Summary</h3>
                  <div className="summary-items">
                    {orderDetails.items.map((item: any, index: number) => (
                      <div key={index} className="summary-item">
                        <div className="item-details">
                          <span className="item-name">{item.productId?.name || 'Product'}</span>
                          <span className="item-quantity">×{item.quantity}</span>
                        </div>
                        <span className="item-price">₱{(item.price * item.quantity).toFixed(2)}</span>
                      </div>
                    ))}
                  </div>
                  <div className="summary-breakdown">
                    <div className="summary-row">
                      <span className="summary-label">Subtotal</span>
                      <span className="summary-value">₱{((orderDetails.totalAmount || 0) - (orderDetails.shippingFee || 0)).toFixed(2)}</span>
                    </div>
                    <div className="summary-row">
                      <span className="summary-label">Shipping Fee</span>
                      <span className="summary-value">₱{(orderDetails.shippingFee || 0).toFixed(2)}</span>
                    </div>
                  </div>
                </div>
              )}

              <div className="receipt-line" aria-hidden="true" />
              {typeof payload.amount === 'number' && (
                <div className="receipt-total">
                  <span className="receipt-label">Total Paid</span>
                  <span className="receipt-value amount">₱{payload.amount.toFixed(2)}</span>
                </div>
              )}
              <p className="receipt-note">This receipt confirms your order and payment.</p>
              <div className="ty-actions">
                <Link to="/purchases" className="btn">View my orders</Link>
                <Link to="/shop" className="btn ghost">Continue shopping</Link>
                {payload.orderId && orderDetails?.paymentMethod === 'Card' && (
                  <button
                    className="btn"
                    disabled={loadingReceipt}
                    onClick={async () => {
                      setReceiptError(null);
                      setLoadingReceipt(true);
                      try {
                        const token = localStorage.getItem('accessToken');
                        const res = await fetch(`${API_BASE_URL}/protected/order-receipt/${payload.orderId}`, { headers: { Authorization: token ? `Bearer ${token}` : '' } });
                        const body = await res.json().catch(() => ({}));
                        if (!res.ok) throw new Error(body?.message || 'Receipt not available');
                        const url = body.receiptUrl;
                        if (url) window.open(url, '_blank');
                        else setReceiptError('Receipt not available');
                      } catch (err) {
                        setReceiptError((err as Error)?.message || 'Failed to fetch receipt');
                      } finally { setLoadingReceipt(false); }
                    }}
                  >
                    {loadingReceipt ? 'Loading…' : 'View receipt'}
                  </button>
                )}
                {receiptError && <div className="receipt-error" style={{ color: '#b91c1c', marginTop: 8 }}>{receiptError}</div>}
              </div>
            </div>
          ) : (
            <div className="thankyou-body receipt">
              <p className="ty-message" aria-live="polite">Your order was placed. You can view it on the Purchases page.</p>
              <div className="receipt-meta">
                <div className="receipt-row">
                  <span className="receipt-label">Issued</span>
                  <span className="receipt-value">{issuedAt}</span>
                </div>
              </div>
              <div className="receipt-line" aria-hidden="true" />
              <p className="receipt-note">Keep this receipt for your records.</p>
              <div className="ty-actions">
                <Link to="/purchases" className="btn">View my orders</Link>
                <Link to="/shop" className="btn ghost">Continue shopping</Link>
              </div>
            </div>
          )}
        </div>
      </main>
      <GlobalFooter />
    </div>
  );
};

export default ThankYouPage;
