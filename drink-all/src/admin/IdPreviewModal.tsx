import React, { useEffect } from 'react';
import { FiX } from 'react-icons/fi';
import '../styles/admin-modals.css';

interface Props {
  open: boolean;
  src?: string | null;
  alt?: string;
  onClose: () => void;
}

const IdPreviewModal: React.FC<Props> = ({ open, src, alt = 'ID preview', onClose }) => {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const handleOverlayClick = (e: React.MouseEvent<HTMLDivElement>) => { if (e.target === e.currentTarget) onClose(); };

  return (
    <div className="confirm-modal-overlay" onClick={handleOverlayClick}>
      <div className="confirm-modal-card" style={{ maxWidth: 980 }} role="dialog" aria-modal="true" aria-label="ID preview">
        <div style={{ display: 'flex', justifyContent: 'flex-end', padding: 16 }}>
          <button className="aom-close-btn" style={{ color: 'black' }} onClick={onClose} aria-label="Close preview"><FiX size={18} /></button>
        </div>
        <div style={{ padding: '0 28px 28px', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
          {src ? (
            <img src={src} alt={alt} style={{ maxWidth: '100%', maxHeight: '72vh', borderRadius: 12, boxShadow: '0 8px 36px rgba(2,6,23,0.2)' }} />
          ) : (
            <div style={{ padding: 40, color: 'var(--muted)' }}>No preview available</div>
          )}
        </div>
      </div>
    </div>
  );
};

export default IdPreviewModal;
