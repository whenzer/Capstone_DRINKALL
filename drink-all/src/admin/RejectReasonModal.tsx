import React, { useEffect, useRef } from 'react';
import { FiXCircle } from 'react-icons/fi';
import '../styles/admin-modals.css';

interface RejectReasonModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (reason: string, clearId: boolean) => void;
  busy?: boolean;
  idPreviewUrl?: string | null; // optional image preview for the uploaded ID
}

const RejectReasonModal: React.FC<RejectReasonModalProps> = ({ open, onClose, onSubmit, busy, idPreviewUrl }) => {
  const [reason, setReason] = React.useState('');
  const [clearId, setClearId] = React.useState(true);

  useEffect(() => {
    if (open) {
      setReason('');
      setClearId(true);
      // focus textarea when opened
      setTimeout(() => { try { txtRef.current?.focus(); } catch {} }, 60);
    }

    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const txtRef = useRef<HTMLTextAreaElement | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(reason, clearId);
  };
  if (!open) return null;

  const handleOverlayClick = (e: React.MouseEvent<HTMLDivElement>) => { if (e.target === e.currentTarget) onClose(); };

  return (
    <div className="confirm-modal-overlay" onClick={handleOverlayClick}>
      <div className="confirm-modal-card" role="dialog" aria-modal="true" aria-label="Reject ID Verification">
        <div className="confirm-modal-header">
          <div className="confirm-modal-icon"><FiXCircle size={36} /></div>
          <h3 className="confirm-modal-title">Reject ID Verification</h3>
          <p className="confirm-modal-message">Add an optional short reason and decide whether to clear the uploaded ID from the user account for privacy.</p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="ship-modal-body">
            <div className="reject-modal-grid">
              <div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <label style={{ fontWeight: 600, color: 'var(--gray-700)' }}>Rejection reason (optional)</label>
              <textarea
                ref={txtRef}
                value={reason}
                onChange={e => setReason(e.target.value)}
                rows={4}
                className="ship-field-input"
                placeholder="Enter a short reason for the user (e.g. document unreadable, photo mismatch, expired ID)"
                disabled={busy}
              />

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
                <div className={`confirm-switch ${clearId ? 'on' : ''}`} role="group" aria-label="Clear uploaded ID option">
                  <div
                    className={`switch-control`}
                    role="switch"
                    aria-checked={!!clearId}
                    tabIndex={0}
                    onClick={() => !busy && setClearId((v) => !v)}
                    onKeyDown={(e) => { if (!busy && (e.key === 'Enter' || e.key === ' ')) { setClearId(v => !v); e.preventDefault(); } }}
                  >
                    <div className="knob" />
                  </div>
                  <div className="confirm-switch-label">
                    <div className="title">Clear uploaded ID from user account</div>
                    <div className="help">Recommended for privacy — removes the image from their account</div>
                  </div>
                </div>
              </div>
              </div>
            </div>
              <div className="reject-modal-right">
                <div className="hint">Review & privacy</div>
                <div className="rules">When rejecting an ID, consider leaving a clear, actionable reason so the user can re-upload with the correct document. Clearing the uploaded ID helps protect customer privacy in case of sensitive data.</div>
                {/** optional preview if provided */}
                {typeof (idPreviewUrl) !== 'undefined' && idPreviewUrl ? (
                  <div className="id-preview">
                    <img src={idPreviewUrl} alt="ID preview" />
                  </div>
                ) : null}
              </div>
            </div>
          </div>

          <div className="confirm-modal-footer">
            <button type="button" className="confirm-btn confirm-btn-cancel" onClick={onClose} disabled={busy}>Cancel</button>
            <button type="submit" className="confirm-btn confirm-btn-confirm" disabled={busy}>
              {busy ? <span className="apm-spinner" style={{ marginRight: 8 }} /> : null}
              {busy ? 'Rejecting…' : 'Reject & Notify'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default RejectReasonModal;
