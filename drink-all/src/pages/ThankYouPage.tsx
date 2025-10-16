import React, { useEffect, useState } from 'react';
import GlobalHeader from '../components/GlobalHeader';
import GlobalFooter from '../components/GlobalFooter';
import '../styles/thankyou.css';
import { Link } from 'react-router-dom';

const ThankYouPage: React.FC = () => {
  const [payload, setPayload] = useState<{ orderId?: string; amount?: number; message?: string } | null>(null);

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

  return (
    <div className="thankyou-page">
      <GlobalHeader />
      <main className="thankyou-content">
        <div className="thankyou-card">
          <h1>Thank you for your purchase</h1>
          {payload ? (
            <div className="thankyou-body">
              <p className="ty-message">{payload.message || 'Payment successful.'}</p>
              {payload.orderId && <p>Order ID: <strong>{payload.orderId}</strong></p>}
              {typeof payload.amount === 'number' && <p>Total paid: <strong>₱{payload.amount.toFixed(2)}</strong></p>}
              <div className="ty-actions">
                <Link to="/purchases" className="btn">View my orders</Link>
                <Link to="/shop" className="btn ghost">Continue shopping</Link>
              </div>
            </div>
          ) : (
            <div className="thankyou-body">
              <p className="ty-message">Your order was placed. You can view it on the Purchases page.</p>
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
