import React, { useEffect } from 'react';
import { IoIosClose } from 'react-icons/io';
import { motion } from 'framer-motion';
import '../styles/landingPage.css';

interface InfoModalProps {
  title: string;
  subtitle?: string;
  content: string;
  icon?: React.ReactNode;
  avatar?: string;
  onClose: () => void;
}

const InfoModal: React.FC<InfoModalProps> = ({ title, subtitle, content, icon, avatar, onClose }) => {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    document.body.classList.add('modal-open');
    return () => { window.removeEventListener('keydown', onKey); document.body.classList.remove('modal-open'); };
  }, [onClose]);

  return (
    <motion.div
      className="lp-modal-overlay"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <motion.div
        className="lp-modal lp-info-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="info-modal-title"
        initial={{ scale: 0.95, y: 10, opacity: 0 }}
        animate={{ scale: 1, y: 0, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 260, damping: 22 }}
      >
        <button className="lp-modal-close" aria-label="Close" onClick={onClose}>
          <IoIosClose />
        </button>
        <div className="lp-modal-body">
          <div className="lp-modal-header">
            {avatar && <img className="lp-modal-avatar" src={avatar} alt={title} />}
            {icon && <span className="lp-modal-icon">{icon}</span>}
            <div>
              <h3 id="info-modal-title" className="lp-modal-title">{title}</h3>
              {subtitle && <div className="lp-modal-subtitle">{subtitle}</div>}
            </div>
          </div>
          <div className="lp-modal-content">{content}</div>
        </div>
      </motion.div>
    </motion.div>
  );
};

export default InfoModal;