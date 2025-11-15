import React from 'react';
import { motion } from 'framer-motion';
import { FiCalendar, FiUsers, FiDollarSign, FiClock, FiGift, FiX } from 'react-icons/fi';
import '../styles/miniGame.css';

interface RaffleDetailsModalProps {
  open: boolean;
  raffle: any | null;
  onClose: () => void;
  onJoin: (raffle: any) => void;
}

const RaffleDetailsModal: React.FC<RaffleDetailsModalProps> = ({ open, raffle, onClose, onJoin }) => {
  if (!open || !raffle) return null;

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getTimeRemaining = (deadline: string) => {
    const now = new Date();
    const end = new Date(deadline);
    const diff = end.getTime() - now.getTime();

    if (diff <= 0) return 'Ended';

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));

    if (days > 0) return `${days}d ${hours}h remaining`;
    if (hours > 0) return `${hours}h ${minutes}m remaining`;
    return `${minutes}m remaining`;
  };

  return (
    <div className="mg-modal-overlay" onClick={onClose}>
      <motion.div
        className="mg-raffle-details-modal"
        initial={{ scale: 0.9, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.9, opacity: 0, y: 20 }}
        transition={{ duration: 0.3 }}
        onClick={(e) => e.stopPropagation()}
      >
        <button className="mg-modal-close" onClick={onClose}>
          <FiX size={24} />
        </button>

        <div className="mg-raffle-details-header">
          <div className="mg-raffle-details-title-section">
            <h2 className="mg-raffle-details-title">{raffle.title}</h2>
            <div className="mg-raffle-details-status">
              <span className={`mg-status-badge ${raffle.status.toLowerCase()}`}>
                {raffle.status}
              </span>
            </div>
          </div>
        </div>

        <div className="mg-raffle-details-content">
          <div className="mg-raffle-details-section">
            <div className="mg-raffle-details-prize">
              {raffle.prize?.Image && (
                <div className="mg-raffle-details-prize-image">
                  <img src={raffle.prize.Image} alt={raffle.title} />
                </div>
              )}
              <div className="mg-raffle-details-prize-content">
                <FiGift className="mg-section-icon" />
                <div>
                  <h3>Prize</h3>
                  <p>{raffle.prize?.description}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="mg-raffle-details-grid">
            <div className="mg-raffle-details-stat">
              <FiUsers className="mg-stat-icon" />
              <div>
                <span className="mg-stat-value">{raffle.participants?.length || 0}</span>
                <span className="mg-stat-label">Entries</span>
              </div>
            </div>

            <div className="mg-raffle-details-stat">
              <FiUsers className="mg-stat-icon" />
              <div>
                <span className="mg-stat-value">{raffle.limit}</span>
                <span className="mg-stat-label">Max Entries</span>
              </div>
            </div>

            <div className="mg-raffle-details-stat">
              <FiDollarSign className="mg-stat-icon" />
              <div>
                <span className="mg-stat-value">₱{raffle.minimumPurchase || 0}</span>
                <span className="mg-stat-label">Min. Order</span>
              </div>
            </div>

            <div className="mg-raffle-details-stat">
              <FiClock className="mg-stat-icon" />
              <div>
                <span className="mg-stat-value">{raffle.maxwinners || 1}</span>
                <span className="mg-stat-label">Winners</span>
              </div>
            </div>
          </div>

          {raffle.deadline && (
            <div className="mg-raffle-details-section">
              <div className="mg-raffle-details-deadline">
                <FiCalendar className="mg-section-icon" />
                <div>
                  <h3>Deadline</h3>
                  <p>{formatDate(raffle.deadline)}</p>
                  <span className="mg-time-remaining">{getTimeRemaining(raffle.deadline)}</span>
                </div>
              </div>
            </div>
          )}

          <div className="mg-raffle-details-section">
            <div className="mg-raffle-details-rules">
              <h3>How to Enter</h3>
              <ul>
                <li>Play the mini-game to earn entries (1-6 entries based on your score)</li>
                <li>Each entry requires a qualifying order of at least ₱{raffle.minimumPurchase || 0}</li>
                <li>You can earn multiple entries from a single order</li>
                <li>Winners will be selected randomly after the deadline</li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mg-raffle-details-actions">
          <button className="mg-raffle-details-join-btn" onClick={() => onJoin(raffle)}>
            Join & Play Game
          </button>
        </div>
      </motion.div>
    </div>
  );
};

export default RaffleDetailsModal;