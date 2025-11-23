import React from 'react';
import { motion } from 'framer-motion';
import { FiShoppingBag, FiAward, FiStar } from 'react-icons/fi';
import '../styles/miniGame.css';
// No protected API calls inside this presentational component

interface Props {
  open: boolean;
  raffle: any | null;
  orders: any[];
  loading: boolean;
  message?: string | null;
  onClose: () => void;
  onClaim: (orderId: string) => void;
}

const RaffleModal: React.FC<Props> = ({ open, raffle, orders, loading, message, onClose, onClaim }) => {
  if (!open || !raffle) return null;

  const earnedEntries = Math.min(6, 1 + (raffle._score || 0));

  return (
    <div className="mg-modal-overlay" role="dialog" aria-modal="true" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <motion.div
        className="mg-claim-modal"
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        transition={{ duration: 0.3 }}
      >
        <button className="mg-modal-close" onClick={() => onClose()}>×</button>

        {/* Raffle Header */}
        <div className="mg-claim-header">
          <div className="mg-claim-raffle-image">
            {raffle.prize?.Image && (
              <img src={raffle.prize.Image} alt={raffle.title} />
            )}
          </div>
          <div className="mg-claim-raffle-info">
            <h3 className="mg-claim-title">{raffle.title}</h3>
            <div className="mg-claim-entries-badge">
              <FiStar />
              <span>You earned {earnedEntries} entries!</span>
            </div>
          </div>
        </div>

        <div className="mg-claim-subtitle">
          Select an order to claim your raffle entries
        </div>

        <div className="mg-claim-body">
          {orders.length === 0 ? (
            <div className="mg-claim-empty">
              <FiShoppingBag size={48} />
              <h4>No Eligible Orders</h4>
              <p>Make a purchase to join raffles and earn entries!</p>
              <button className="mg-claim-shop-btn" onClick={() => window.location.href = '/shop'}>
                Shop Now
              </button>
            </div>
          ) : (
            <div className="mg-claim-orders-list">
              {orders.filter(order => order.status !== 'Cancelled' && order.status !== 'Pending' && order.status !== 'Paid' && new Date(order.createdAt) >= new Date(raffle.createdAt)).map((order) => (
                <motion.div
                  className="mg-claim-order-card"
                  key={order._id}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <div className="mg-claim-order-info">
                    <div className="mg-claim-order-id">Order #{order._id.slice(-8)}</div>
                    <div className="mg-claim-order-total">₱{Number(order.totalAmount || 0).toFixed(2)}</div>
                    <div className="mg-claim-order-status">{order.status}</div>
                  </div>
                  <div className="mg-claim-order-entries">
                    <div className="mg-claim-entries-count">
                      <FiAward />
                      <span>{earnedEntries} entries</span>
                    </div>
                    <button
                      className="mg-claim-order-btn"
                      onClick={() => onClaim(order._id)}
                      disabled={loading}
                    >
                      {loading ? 'Claiming...' : 'Claim Entries'}
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>
          )}

          {message && (
            <motion.div
              className={`mg-claim-message ${message.includes('Successfully') ? 'success' : 'error'}`}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
            >
              {message}
            </motion.div>
          )}
        </div>
      </motion.div>
    </div>
  );
}

export default RaffleModal;
