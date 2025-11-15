import React, { useEffect, useState } from 'react';
import { FiX, FiImage, FiUploadCloud, FiPackage, FiInfo, FiChevronUp, FiChevronDown } from 'react-icons/fi';
import fetchWithRefresh, { API_BASE_URL } from '../utils/apiService';
import '../styles/admin-product-modal.css';

interface Props {
  raffle?: any | null;
  onClose: () => void;
  onSaved: (r: any) => void;
  onError?: (msg: string) => void;
}

const RaffleEditModal: React.FC<Props> = ({ raffle, onClose, onSaved, onError }) => {
  const [title, setTitle] = useState('');
  const [prizeDescription, setPrizeDescription] = useState('');
  const [participantLimit, setParticipantLimit] = useState<string>('10');
  const [minimumPurchase, setMinimumPurchase] = useState<string>('0');
  const [maxwinners, setMaxwinners] = useState<string>('1');
  const [deadline, setDeadline] = useState<string>('');
  const [prizePreview, setPrizePreview] = useState<string | null>(null);
  const [prizeFile, setPrizeFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);
  const [expanded, setExpanded] = useState({ basic: true, details: true, image: true });
  const [validationErrors, setValidationErrors] = useState<Record<string,string>>({});
  const [characterCounts, setCharacterCounts] = useState<Record<string,number>>({});

  useEffect(() => {
    if (raffle) {
      setTitle(raffle.title || '');
      setPrizeDescription(raffle.prize?.description || '');
      setParticipantLimit(String(raffle.limit || 10));
      setMinimumPurchase(String(raffle.minimumPurchase != null ? raffle.minimumPurchase : 0));
      setMaxwinners(String(raffle.maxwinners || 1));
      setDeadline(raffle.deadline ? new Date(raffle.deadline).toISOString().slice(0,16) : '');
      setPrizePreview(raffle.prize?.Image || null);
      setCharacterCounts({ title: (raffle.title || '').length, prizeDescription: (raffle.prize?.description || '').length });
    }
  }, [raffle]);

  const onFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    setPrizeFile(f);
    const reader = new FileReader();
    reader.onload = () => setPrizePreview(String(reader.result));
    reader.readAsDataURL(f);
  };

  const fileToBase64 = (file: File): Promise<string> => new Promise((res, rej) => {
    const reader = new FileReader();
    reader.onload = () => res(String(reader.result));
    reader.onerror = rej;
    reader.readAsDataURL(file);
  });

  const validate = () => {
    const err: Record<string,string> = {};
    if (!title || !title.trim()) err.title = 'Title required';
    if (!prizeDescription || !prizeDescription.trim()) err.prizeDescription = 'Prize is required';
    const pLimit = Number(participantLimit || '0');
    const minp = Number((minimumPurchase || '').replace(',', '.'));
    const mw = Number(maxwinners || '0');
    if (!Number.isInteger(pLimit) || pLimit < 10) err.participantLimit = 'Participant limit must be an integer ≥ 10';
    // Do not allow lowering below current participants
    if (raffle && Array.isArray(raffle.participants) && pLimit < raffle.participants.length) err.participantLimit = 'Participant limit cannot be lower than current participants';
    if (isNaN(minp) || minp < 0) err.minimumPurchase = 'Minimum purchase must be 0 or greater';
    if (!Number.isInteger(mw) || mw < 1) err.maxwinners = 'Max winners must be an integer ≥ 1';
    if (Number.isInteger(pLimit) && Number.isInteger(mw) && mw > pLimit) err.maxwinners = 'Max winners cannot exceed participant limit';
    // ensure not to reduce below existing winners
    if (raffle && Array.isArray(raffle.winners) && raffle.winners.length > mw) err.maxwinners = 'Max winners cannot be reduced below already selected winners';
    // deadline: must be in future if set
    if (deadline) { const d = new Date(deadline); if (d <= new Date()) err.deadline = 'Deadline must be a future date'; }
    setValidationErrors(err);
    return Object.keys(err).length === 0;
  };

  const submit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!raffle?._id) return;
    if (!validate()) return;
    setSaving(true);
    try {
      const payload: any = {};
      if (String(title || '') !== String(raffle.title || '')) payload.title = title.trim();
      if (String(prizeDescription || '') !== String(raffle.prize?.description || '')) payload.prizeDescription = prizeDescription.trim();
      const pLimit = Number(participantLimit || '0');
      if (Number.isInteger(pLimit) && pLimit !== raffle.limit) payload.participantLimit = pLimit;
      const minp = Number((minimumPurchase || '').replace(',', '.'));
      if (!isNaN(minp) && (raffle.minimumPurchase == null || Number(raffle.minimumPurchase) !== minp)) payload.minimumPurchase = minp;
      const mw = Number(maxwinners || '0');
      if (Number.isInteger(mw) && mw !== raffle.maxwinners) payload.maxwinners = mw;

      // Date handling — send ISO string or null
      const newDeadline = deadline ? new Date(deadline).toISOString() : null;
      const oldDeadline = raffle.deadline ? new Date(raffle.deadline).toISOString() : null;
      if (newDeadline !== oldDeadline) payload.deadline = newDeadline;

      if (prizeFile) {
        payload.prizeImage = await fileToBase64(prizeFile);
      }

      // If nothing changed, close
      if (Object.keys(payload).length === 0) { onClose(); return; }

      const res = await fetchWithRefresh(`${API_BASE_URL}/api/admin/raffle/${raffle._id}/edit`, {
        method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload)
      });
      if (!res.ok) {
        const { message } = await res.json().catch(() => ({ message: 'Update failed' }));
        throw new Error(message || 'Update failed');
      }
      const data = await res.json();
      onSaved(data || {});
      onClose();
    } catch (err: any) {
      const msg = (err && err.message) ? err.message : 'Update failed';
      setValidationErrors(prev => ({ ...prev, form: msg }));
      if (typeof onError === 'function') onError(msg);
    } finally {
      setSaving(false);
    }
  };

  if (!raffle) return null;

  return (
    <div className="apm-overlay" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="apm-container" role="dialog" aria-modal="true">
        <div className="apm-header">
          <div className="apm-header-content">
            <div className="apm-header-left">
              <div className="apm-header-icon"><FiPackage size={24} /></div>
              <div className="apm-header-text">
                <h2 className="apm-title">Edit Raffle</h2>
                <div className="apm-order-id-container"><span className="apm-order-id" title={raffle._id}>{raffle._id}</span></div>
              </div>
            </div>
            <button className="apm-close-btn" onClick={onClose} aria-label="Close modal"><FiX size={28} /></button>
          </div>
        </div>

        <div className="apm-content">
          {validationErrors.form && (<div className="apm-error"><p>{validationErrors.form}</p></div>)}
          <form id="raffle-edit-form" onSubmit={submit}>
            <div className="apm-section">
              <div className="apm-section-header" onClick={() => setExpanded(s => ({ ...s, basic: !s.basic }))}>
                <div className="apm-section-title"><FiPackage size={20} /><h3>Basic Information</h3></div>
                <button type="button" className="apm-expand-btn">{expanded.basic ? <FiChevronUp size={20} /> : <FiChevronDown size={20} />}</button>
              </div>
              {expanded.basic && (
                <div className="apm-section-content">
                  <div className="apm-info-grid">
                    <div className="apm-info-item apm-info-item-full">
                      <label className="apm-info-label">Title *</label>
                      <div className="apm-info-value-container">
                        <input className="apm-info-input" value={title} onChange={(e) => { setTitle(e.target.value); setCharacterCounts(c => ({ ...c, title: e.target.value.length })); if (!e.target.value.trim()) setValidationErrors(v => ({ ...v, title: 'Title required' })); else setValidationErrors(v => ({ ...v, title: '' })); }} required />
                        <div className="apm-field-meta">
                          <div className={`apm-character-counter ${(characterCounts.title || 0) > 80 ? 'warning' : ''}`}>{characterCounts.title || 0}/100</div>
                          {validationErrors.title && (<div className="apm-validation-error">{validationErrors.title}</div>)}
                        </div>
                      </div>
                    </div>

                    <div className="apm-info-item apm-info-item-full">
                      <label className="apm-info-label">Prize Description *</label>
                      <div className="apm-info-value-container">
                        <textarea className="apm-info-textarea" rows={3} value={prizeDescription} onChange={(e) => { setPrizeDescription(e.target.value); setCharacterCounts(c => ({ ...c, prizeDescription: e.target.value.length })); if (!e.target.value.trim()) setValidationErrors(v => ({ ...v, prizeDescription: 'Prize is required' })); else setValidationErrors(v => ({ ...v, prizeDescription: '' })); }} />
                        {validationErrors.prizeDescription && (<div className="apm-validation-error">{validationErrors.prizeDescription}</div>)}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="apm-section">
              <div className="apm-section-header" onClick={() => setExpanded(s => ({ ...s, details: !s.details }))}>
                <div className="apm-section-title"><FiInfo size={20} /><h3>Raffle Details</h3></div>
                <button type="button" className="apm-expand-btn">{expanded.details ? <FiChevronUp size={20} /> : <FiChevronDown size={20} />}</button>
              </div>

              {expanded.details && (
                <div className="apm-section-content">
                  <div className="apm-info-grid">
                    <div className="apm-info-item">
                      <label className="apm-info-label">Participant Limit</label>
                      <div className="apm-info-value-container">
                        <input className="apm-info-input" value={participantLimit} onChange={(e) => { const v = e.target.value; if (v === '' || /^\d+$/.test(v)) { setParticipantLimit(v); if (validationErrors.participantLimit) setValidationErrors(prev => ({ ...prev, participantLimit: '' })); } }} onFocus={() => { if (participantLimit === '0') setParticipantLimit(''); }} onBlur={() => { if (!participantLimit) setParticipantLimit('10'); }} onWheel={(e) => (e.currentTarget as HTMLInputElement).blur()} />
                        {validationErrors.participantLimit && (<div className="apm-validation-error">{validationErrors.participantLimit}</div>)}
                      </div>
                    </div>

                    <div className="apm-info-item">
                      <label className="apm-info-label">Minimum Purchase (₱)</label>
                      <div className="apm-info-value-container">
                        <input className="apm-info-input" type="text" inputMode="decimal" value={minimumPurchase} onChange={(e) => { const input = e.target.value.replace(',', '.'); if (input === '' || /^\d*(?:\.\d{0,2})?$/.test(input)) setMinimumPurchase(input); if (validationErrors.minimumPurchase) setValidationErrors(prev => ({ ...prev, minimumPurchase: '' })); }} onFocus={() => { if (minimumPurchase === '0') setMinimumPurchase(''); }} onBlur={() => { if (!minimumPurchase) setMinimumPurchase('0'); else { const n = Number((minimumPurchase || '').replace(',', '.')); setMinimumPurchase(isNaN(n) ? '0' : String(Math.floor(n * 100) / 100)); } }} onWheel={(e) => (e.currentTarget as HTMLInputElement).blur()} />
                        {validationErrors.minimumPurchase && (<div className="apm-validation-error">{validationErrors.minimumPurchase}</div>)}
                      </div>
                    </div>

                    <div className="apm-info-item">
                      <label className="apm-info-label">Max Winners</label>
                      <div className="apm-info-value-container">
                        <input className="apm-info-input" value={maxwinners} onChange={(e) => { const v = e.target.value; if (v === '' || /^\d+$/.test(v)) { setMaxwinners(v); if (validationErrors.maxwinners) setValidationErrors(prev => ({ ...prev, maxwinners: '' })); } }} onFocus={() => { if (maxwinners === '0') setMaxwinners(''); }} onBlur={() => { if (!maxwinners) setMaxwinners('1'); }} onWheel={(e) => (e.currentTarget as HTMLInputElement).blur()} />
                        {validationErrors.maxwinners && (<div className="apm-validation-error">{validationErrors.maxwinners}</div>)}
                      </div>
                    </div>

                    <div className="apm-info-item">
                      <label className="apm-info-label">Deadline</label>
                      <div className="apm-info-value-container">
                        <input className="apm-info-input" type="datetime-local" value={deadline} onChange={(e) => setDeadline(e.target.value)} />
                        {validationErrors.deadline && (<div className="apm-validation-error">{validationErrors.deadline}</div>)}
                      </div>
                    </div>

                  </div>
                </div>
              )}
            </div>

            <div className="apm-section">
              <div className="apm-section-header" onClick={() => setExpanded(s => ({ ...s, image: !s.image }))}>
                <div className="apm-section-title"><FiImage size={20} /><h3>Prize Image</h3></div>
                <button type="button" className="apm-expand-btn">{expanded.image ? <FiChevronUp size={20} /> : <FiChevronDown size={20} />}</button>
              </div>
              {expanded.image && (
                <div className="apm-section-content">
                  <div className="apm-image-upload-container">
                    <input type="file" accept="image/*" onChange={onFile} className="apm-file-input" id="raffle-image-upload-edit" />
                    <label htmlFor="raffle-image-upload-edit" className="apm-file-label">
                      <FiUploadCloud size={32} />
                      <span className="apm-file-label-text">Click to upload prize image</span>
                      <span className="apm-file-label-hint">PNG, JPG up to 10MB</span>
                    </label>
                    {prizePreview && (<div className="apm-image-preview apm-clickable" onClick={() => window.open(prizePreview, '_blank')} title="Click to open in new tab"><img src={prizePreview} alt="Prize preview" className="apm-preview-image" /></div>)}
                  </div>
                </div>
              )}
            </div>
          </form>
        </div>

        <div className="apm-footer">
          <button className="apm-btn apm-btn-ghost" onClick={onClose} disabled={saving}>Close</button>
          <button className="apm-btn apm-btn-primary" onClick={submit} disabled={saving}>{saving ? 'Saving...' : 'Update Raffle'}</button>
        </div>

      </div>
    </div>
  );
};

export default RaffleEditModal;