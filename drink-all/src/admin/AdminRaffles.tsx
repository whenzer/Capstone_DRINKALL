import React, { useEffect, useState } from 'react';
import fetchWithRefresh, { API_BASE_URL } from '../utils/apiService';
import ConfirmModal from './ConfirmModal';
import AdminOrderModal from './AdminOrderModal';
import '../styles/admin.css';
import '../styles/admin-orders.css';
import '../styles/admin-orders-redesign.css';
import { FaTicketAlt } from 'react-icons/fa';
import { FiPlus, FiEye, FiX, FiUser, FiCopy, FiCheck, FiChevronDown, FiChevronUp, FiImage, FiUploadCloud, FiPackage, FiInfo, FiPhone } from 'react-icons/fi';
import '../styles/admin-product-modal.css';
import '../styles/admin-order-modal.css';
import RaffleEditModal from './RaffleEditModal';

interface RaffleItem {
  _id: string;
  createdAt?: string;
  title: string;
  prize: {
    Image?: string;
    description: string;
  };
  status: 'Active' | 'Completed' | 'Cancelled';
  participants: any[];
  winners: any[];
  limit: number;
  maxwinners: number;
  minimumPurchase: number;
  deadline?: string | null;
}

const AdminRaffles: React.FC = () => {
  const [raffles, setRaffles] = useState<RaffleItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showCreate, setShowCreate] = useState(false);
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [startDate, setStartDate] = useState<string>(() => new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().slice(0,10));
  const [endDate, setEndDate] = useState<string>(() => new Date().toISOString().slice(0,10));
  const [confirm, setConfirm] = useState<{ isOpen: boolean; title?: string; message?: string; action?: () => void }>({ isOpen: false });
  // activeId not required yet
  const [detailRaffle, setDetailRaffle] = useState<RaffleItem | null>(null);
    const [editingRaffle, setEditingRaffle] = useState<RaffleItem | null>(null);
  // Modal helper states
  const [infoModal, setInfoModal] = useState<{ title: string; content: string } | null>(null);
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [expandedSections, setExpandedSections] = useState<{ participants: boolean }>(() => ({ participants: true }));

  // Create form
  const [title, setTitle] = useState('');
  const [prizeDescription, setPrizeDescription] = useState('');
  const [participantLimit, setParticipantLimit] = useState<string>('10');
  const [minimumPurchase, setMinimumPurchase] = useState<string>('0');
  const [maxwinners, setMaxwinners] = useState<string>('1');
  const [deadline, setDeadline] = useState('');
  const [prizeFile, setPrizeFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [viewOrderId, setViewOrderId] = useState<string | null>(null);
  // Create modal state (apm-style)
  const [createExpanded, setCreateExpanded] = useState({ basic: true, details: true, image: true });
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});
  const [characterCounts, setCharacterCounts] = useState<Record<string, number>>({});
  const [prizePreview, setPrizePreview] = useState<string | null>(null);

  const getStatusStyle = (status: string) => {
    switch (status.toLowerCase()) {
      case 'active':
        return { backgroundColor: '#e8f5e8', color: '#2e7d32', borderColor: '#4caf50' };
      case 'completed':
        return { backgroundColor: '#e3f2fd', color: '#1565c0', borderColor: '#2196f3' };
      case 'cancelled':
        return { backgroundColor: '#ffebee', color: '#c62828', borderColor: '#f44336' };
      default:
        return { backgroundColor: '#f5f5f5', color: '#616161', borderColor: '#9e9e9e' };
    }
  };

  async function load() {
    try {
      setLoading(true);
      setError(null);
      const res = await fetchWithRefresh(`${API_BASE_URL}/api/admin/raffles`, { method: 'GET' });
      if (!res.ok) throw new Error(`Failed to load raffles: ${res.status}`);
      const data = await res.json();
      const list = Array.isArray(data) ? data : data.raffles || data.data || [];
      list.sort((a: RaffleItem, b: RaffleItem) => new Date(b.createdAt || b.deadline || 0).getTime() - new Date(a.createdAt || a.deadline || 0).getTime());
      setRaffles(list);
    } catch (err: any) {
      console.error('load raffles err', err);
      setError(err.message || 'Failed to load raffles');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  // Derived filters like AdminOrders
  const statuses = React.useMemo(() => {
    const s = new Set<string>();
    raffles.forEach(r => { if (r.status) s.add(r.status); });
    return ['All', ...Array.from(s)];
  }, [raffles]);

  const filtered = React.useMemo(() => {
    const q = String(query || '').trim().toLowerCase();
    const sd = new Date(startDate);
    const ed = new Date(endDate);
    ed.setHours(23,59,59,999);

    return raffles.filter((r) => {
      const created = new Date(r.createdAt || r.deadline || 0);
      if (created < sd || created > ed) return false;
      if (statusFilter !== 'All' && r.status !== statusFilter) return false;
      if (!q) return true;
      return (
        String(r.title || '').toLowerCase().includes(q) ||
        String(r.prize?.description || '').toLowerCase().includes(q) ||
        String(r._id || '').toLowerCase().includes(q)
      );
    });
  }, [raffles, query, statusFilter, startDate, endDate]);

  // helpers
  function clearForm() {
    setTitle(''); setPrizeDescription(''); setParticipantLimit('10'); setMinimumPurchase('0'); setMaxwinners('1'); setDeadline(''); setPrizeFile(null); setPrizePreview(null);
  }

  function fileToBase64(file: File): Promise<string> {
    return new Promise((res, rej) => {
      const reader = new FileReader();
      reader.onload = () => res(String(reader.result));
      reader.onerror = rej;
      reader.readAsDataURL(file);
    });
  }

  async function createRaffle() {
    if (!title || !prizeDescription) return alert('Title & prize are required');
    // Validate numeric fields
    setValidationErrors({});
    const pLimit = Number(participantLimit || '0');
    const minPurchase = Number((minimumPurchase || '').replace(',', '.'));
    const mw = Number(maxwinners || '0');
    let isValid = true;
    if (!Number.isInteger(pLimit) || pLimit < 10) {
      setValidationErrors(prev => ({ ...prev, participantLimit: 'Participant limit must be an integer ≥ 10' }));
      isValid = false;
    }
    if (isNaN(minPurchase) || minPurchase < 0) {
      setValidationErrors(prev => ({ ...prev, minimumPurchase: 'Minimum purchase must be 0 or greater' }));
      isValid = false;
    }
    // Deadline must be a future date if set
    if (deadline) {
      const d = new Date(deadline);
      if (d <= new Date()) {
        setValidationErrors(prev => ({ ...prev, deadline: 'Deadline must be a future date' }));
        isValid = false;
      }
    }
    if (!Number.isInteger(mw) || mw < 1) {
      setValidationErrors(prev => ({ ...prev, maxwinners: 'Max winners must be an integer ≥ 1' }));
      isValid = false;
    }
    if (Number.isInteger(pLimit) && Number.isInteger(mw) && mw > pLimit) {
      setValidationErrors(prev => ({ ...prev, maxwinners: 'Max winners cannot exceed participant limit' }));
      isValid = false;
    }
    if (!isValid) { setSubmitting(false); return; }
    setSubmitting(true);
    try {
      const payload: any = {
        title,
        prizeDescription,
        participantLimit: pLimit,
        minimumPurchase: minPurchase || 0,
        maxwinners: mw,
        deadline: deadline || null
      };
      if (prizeFile) payload.prizeImage = await fileToBase64(prizeFile);
      const res = await fetchWithRefresh(`${API_BASE_URL}/api/admin/raffle/create`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({ message: 'Failed' }));
        throw new Error(err.message || 'Failed to create raffle');
      }
      await load();
      setShowCreate(false);
      clearForm();
    } catch (err: any) {
      console.error('create raffle error', err);
      alert(err.message || 'Failed to create raffle');
    } finally { setSubmitting(false); }
  }

  async function cancelRaffle(id: string) {
    setConfirm({ isOpen: false });
    try {
      const res = await fetchWithRefresh(`${API_BASE_URL}/api/admin/raffle/${id}/cancel`, { method: 'POST' });
      if (!res.ok) throw new Error('Failed to cancel raffle');
      await load();
    } catch (err: any) {
      alert(err.message || 'Failed to cancel');
    }
  }

  async function drawWinners(id: string) {
    setConfirm({ isOpen: false });
    try {
      const res = await fetchWithRefresh(`${API_BASE_URL}/api/admin/raffle/${id}/draw-winners`, { method: 'POST' });
      if (!res.ok) throw new Error('Failed to draw winners');
      await load();
    } catch (err: any) {
      alert(err.message || 'Failed to draw winners');
    }
  }

  async function viewDetails(id: string) {
    try {
      const res = await fetchWithRefresh(`${API_BASE_URL}/api/admin/raffle/${id}`, { method: 'GET' });
      if (!res.ok) throw new Error('Failed to load raffle');
      const data = await res.json();
      setDetailRaffle(data);
    } catch (err: any) {
      alert(err.message || 'Failed to get details');
    }
  }

  // KPI derived values removed — KPIs are not required for raffles page

  return (
    <div className="ador-panel">
      <div className="ador-header">
        <div>
          <h2 style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <FaTicketAlt />
            Raffles
          </h2>
          <div className="ador-sub">Manage raffles — create, cancel and draw winners</div>
        </div>
        <div className="ador-actions">
          <button className="adpr-btn-create" onClick={() => setShowCreate(true)}>
            <FiPlus />
            Create Raffle
          </button>
        </div>
      </div>

      {loading && <div className="ador-loading">Loading raffles...</div>}
      {error && <div className="ador-error">{error}</div>}

      <div className="ador-table-container">
        {/* Search and filters (match AdminOrders) */}
        <div className="ador-controls-row" style={{ marginBottom: 12 }}>
          <div className="ador-search">
            <FiPlus style={{ opacity: 0, width: 16 }} />
            <input placeholder="Search by raffle title, prize or ID..." value={query} onChange={(e) => setQuery(e.target.value)} />
          </div>
          <div className="ador-filters">
            <div className="control-group">
              <label className="control-label">Status</label>
              <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="status-select">
                {statuses.map(s => (<option key={s} value={s}>{s}</option>))}
              </select>
            </div>
          </div>
        </div>
        {/* Date range */}
        <div className="ador-controls-row" style={{ marginBottom: 12 }}>
          <div className="ador-date-range">
            <div className="control-group">
              <label className="control-label">Start Date</label>
              <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="date-input" />
            </div>
            <div className="control-group">
              <label className="control-label">End Date</label>
              <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} className="date-input" />
            </div>
          </div>
        </div>
        {/* We'll render cards like Orders — grid */}
        <div className="ador-orders-grid">
          {filtered.map(r => (
            <div key={r._id} className="ador-order-card-new raffle-card" onClick={() => viewDetails(r._id)}>
              <div className="ador-card-header">
                <div className="ador-card-header-left">
                  <div className="ador-card-icon">
                    <FaTicketAlt size={24} />
                  </div>
                  <div className="ador-card-header-info">
                    <div className="ador-card-order-id ador-clickable" title={r._id} onClick={(e) => { e.stopPropagation(); viewDetails(r._id); }}>
                      #{String(r._id).slice(-8).toUpperCase()}
                    </div>
                    <div className="ador-card-title" style={{ fontWeight: 600, marginTop: 4, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{r.title}</div>
                    <div className="ador-card-date">{r.deadline ? new Date(r.deadline).toLocaleString() : 'No deadline'}</div>
                  </div>
                </div>
                <div className="ador-card-badges">
                  <div className={`ador-card-status-badge status-${(r.status || 'unknown').toLowerCase()}`} style={getStatusStyle(r.status)}>
                    <div className="ador-status-dot" style={{ backgroundColor: getStatusStyle(r.status).color }}></div>
                    {r.status}
                  </div>
                </div>
              </div>

              <div className="ador-card-body">
                <div className="ador-card-section">
                  <div className="ador-card-section-title">Prize</div>
                  <div style={{ display: 'flex', gap: 12 }}> 
                    {r.prize?.Image ? (
                      <img src={r.prize.Image} alt={r.title} style={{ width: 84, height: 84, borderRadius: 8, objectFit: 'cover', flexShrink: 0 }} />
                    ) : (
                      <div style={{ width: 84, height: 84, borderRadius: 8, backgroundColor: '#f0f0f0', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#999', fontSize: 12, flexShrink: 0 }}>No Image</div>
                    )}
                    <div style={{ maxWidth: 320, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{r.prize?.description}</div>
                  </div>
                </div>

                <div className="ador-card-summary">
                  <div className="ador-card-summary-item">
                    <span className="ador-card-summary-label">Participants</span>
                    <span className="ador-card-summary-value">{r.participants?.length || 0}</span>
                  </div>
                  <div className="ador-card-summary-divider"></div>
                  <div className="ador-card-summary-item">
                    <span className="ador-card-summary-label">Max Winners</span>
                    <span className="ador-card-summary-value">{r.maxwinners || 1}</span>
                  </div>
                </div>

                <div style={{ marginTop: 12, display: 'flex', gap: 16, padding: '16px 20px' }}>
                  <div className="ador-card-summary-item">
                    <span className="ador-card-summary-label">Limit</span>
                    <span className="ador-card-summary-value">{r.limit}</span>
                  </div>
                  <div className="ador-card-summary-item">
                    <span className="ador-card-summary-label">Min Purchase</span>
                    <span className="ador-card-summary-value">₱{Number(r.minimumPurchase || 0).toFixed(2)}</span>
                  </div>
                </div>
              </div>

              <div className="ador-card-footer">
                {r.status === 'Active' && (
                  <>
                    <button className="ador-card-btn ador-card-btn-secondary" onClick={(e) => { e.stopPropagation(); setEditingRaffle(r); }}>
                      Edit
                    </button>
                    <button className="ador-card-btn ador-card-btn-danger" onClick={(e) => { e.stopPropagation(); setConfirm({ isOpen: true, title: 'Cancel raffle', message: 'Are you sure? This will mark the raffle as cancelled and you cannot undo this.', action: () => cancelRaffle(r._id) }); }}>
                      Cancel
                    </button>
                    <button className="ador-card-btn ador-card-btn-secondary" onClick={(e) => { e.stopPropagation(); setConfirm({ isOpen: true, title: 'Draw Winners', message: 'Draw winners now for this raffle?', action: () => drawWinners(r._id) }); }}>
                      Draw Winners
                    </button>
                  </>
                )}
              </div>
              <div className="ador-card-footer raffle-card-footer">
              <button className="ador-card-btn ador-card-btn-ghost" onClick={(e) => { e.stopPropagation(); viewDetails(r._id); }}>
                  <FiEye size={16} />
                  View
            </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* KPI removed — not required */}

      {/* Create Modal — revamped to match Product modal design */}
      {showCreate && (
        <div className="apm-overlay" onClick={(e) => { if (e.target === e.currentTarget) setShowCreate(false); }}>
          <div className="apm-container" role="dialog" aria-modal="true">
            <div className="apm-header">
              <div className="apm-header-content">
                <div className="apm-header-left">
                  <div className="apm-header-icon">
                    <FaTicketAlt size={24} />
                  </div>
                  <div className="apm-header-text">
                    <h2 className="apm-title">Create Raffle</h2>
                    <div className="apm-order-id-container">
                      <span className="apm-order-id" title="Create a new raffle">New raffle</span>
                    </div>
                  </div>
                </div>
                <button className="apm-close-btn" onClick={() => setShowCreate(false)} aria-label="Close modal">
                  <FiX size={28} />
                </button>
              </div>
            </div>

            <div className="apm-content">
              <form id="raffle-form" onSubmit={async (e) => { e.preventDefault(); await createRaffle(); }}>
                {/* Basic */}
                <div className="apm-section">
                  <div className="apm-section-header" onClick={() => setCreateExpanded(s => ({ ...s, basic: !s.basic }))}>
                    <div className="apm-section-title">
                      <FiPackage size={20} />
                      <h3>Basic Information</h3>
                    </div>
                    <button type="button" className="apm-expand-btn">{createExpanded.basic ? <FiChevronUp size={20} /> : <FiChevronDown size={20} />}</button>
                  </div>
                  {createExpanded.basic && (
                    <div className="apm-section-content">
                      <div className="apm-info-grid">
                        <div className="apm-info-item apm-info-item-full">
                          <label className="apm-info-label">Title *</label>
                          <div className="apm-info-value-container">
                            <input value={title} onChange={(e) => { setTitle(e.target.value); setCharacterCounts(c => ({ ...c, title: e.target.value.length })); if (!e.target.value.trim()) setValidationErrors(v => ({ ...v, title: 'Title required' })); else setValidationErrors(v => ({ ...v, title: '' })); }} className="apm-info-input" required />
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

                {/* Details */}
                <div className="apm-section">
                  <div className="apm-section-header" onClick={() => setCreateExpanded(s => ({ ...s, details: !s.details }))}>
                    <div className="apm-section-title">
                      <FiInfo size={20} />
                      <h3>Raffle Details</h3>
                    </div>
                    <button type="button" className="apm-expand-btn">{createExpanded.details ? <FiChevronUp size={20} /> : <FiChevronDown size={20} />}</button>
                  </div>
                  {createExpanded.details && (
                    <div className="apm-section-content">
                      <div className="apm-info-grid">
                        <div className="apm-info-item">
                          <label className="apm-info-label">Participant Limit</label>
                          <div className="apm-info-value-container">
                                      <input
                                        className="apm-info-input"
                                        type="text"
                                        inputMode="numeric"
                                        pattern="\d*"
                                        value={participantLimit}
                                        onFocus={() => { if (participantLimit === '0') setParticipantLimit(''); }}
                                        onChange={(e) => { const v = e.target.value; if (v === '' || /^\d+$/.test(v)) { setParticipantLimit(v); if (validationErrors.participantLimit) setValidationErrors(prev => ({ ...prev, participantLimit: '' })); } }}
                                        onBlur={() => { if (!participantLimit) setParticipantLimit('10'); }}
                                        onWheel={(e) => (e.currentTarget as HTMLInputElement).blur()}
                                        min={10}
                                      />
                            {validationErrors.participantLimit && (
                              <div className="apm-validation-error">{validationErrors.participantLimit}</div>
                            )}
                          </div>
                        </div>
                        <div className="apm-info-item">
                          <label className="apm-info-label">Minimum Purchase (₱)</label>
                          <div className="apm-info-value-container">
                            <input
                              className="apm-info-input"
                              type="text"
                              inputMode="decimal"
                              value={minimumPurchase}
                              placeholder="0"
                              onFocus={() => { if (minimumPurchase === '0') setMinimumPurchase(''); }}
                              onChange={(e) => {
                                const input = e.target.value.replace(',', '.');
                                if (input === '' || /^\d*(?:\.\d{0,2})?$/.test(input)) setMinimumPurchase(input);
                                if (validationErrors.minimumPurchase) setValidationErrors(prev => ({ ...prev, minimumPurchase: '' }));
                              }}
                              onBlur={() => { if (!minimumPurchase) setMinimumPurchase('0'); else setMinimumPurchase((v) => { const n = Number((v || '').replace(',', '.')); return isNaN(n) ? '0' : String(Math.floor(n * 100) / 100); }); }}
                              onWheel={(e) => (e.currentTarget as HTMLInputElement).blur()}
                              min={0}
                            />
                            {validationErrors.minimumPurchase && (
                              <div className="apm-validation-error">{validationErrors.minimumPurchase}</div>
                            )}
                          </div>
                        </div>
                        <div className="apm-info-item">
                          <label className="apm-info-label">Max Winners</label>
                          <div className="apm-info-value-container">
                            <input
                              className="apm-info-input"
                              type="text"
                              inputMode="numeric"
                              pattern="\d*"
                              value={maxwinners}
                              onFocus={() => { if (maxwinners === '0') setMaxwinners(''); }}
                              onChange={(e) => { const v = e.target.value; if (v === '' || /^\d+$/.test(v)) { setMaxwinners(v); if (validationErrors.maxwinners) setValidationErrors(prev => ({ ...prev, maxwinners: '' })); } }}
                              onBlur={() => { if (!maxwinners) setMaxwinners('1'); }}
                              onWheel={(e) => (e.currentTarget as HTMLInputElement).blur()}
                              min={1}
                            />
                            {validationErrors.maxwinners && (
                              <div className="apm-validation-error">{validationErrors.maxwinners}</div>
                            )}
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

                {/* Image */}
                <div className="apm-section">
                  <div className="apm-section-header" onClick={() => setCreateExpanded(s => ({ ...s, image: !s.image }))}>
                    <div className="apm-section-title">
                      <FiImage size={20} />
                      <h3>Prize Image</h3>
                    </div>
                    <button type="button" className="apm-expand-btn">{createExpanded.image ? <FiChevronUp size={20} /> : <FiChevronDown size={20} />}</button>
                  </div>
                  {createExpanded.image && (
                    <div className="apm-section-content">
                      <div className="apm-image-upload-container">
                        <input type="file" accept="image/*" onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (!f) return;
                          setPrizeFile(f);
                          const reader = new FileReader();
                          reader.onload = () => setPrizePreview(String(reader.result));
                          reader.readAsDataURL(f);
                        }} className="apm-file-input" id="raffle-image-upload" />
                        <label htmlFor="raffle-image-upload" className="apm-file-label">
                          <FiUploadCloud size={32} />
                          <span className="apm-file-label-text">Click to upload prize image</span>
                          <span className="apm-file-label-hint">PNG, JPG up to 10MB</span>
                        </label>
                        {prizePreview && (
                          <div className="apm-image-preview apm-clickable" onClick={() => setInfoModal({ title: 'Prize Image', content: prizePreview })} title="Click to enlarge">
                            <img src={prizePreview} alt="Prize preview" className="apm-preview-image" />
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </form>
            </div>

            <div className="apm-footer">
              <button className="apm-btn apm-btn-ghost" onClick={() => setShowCreate(false)} disabled={submitting}>Close</button>
              <button className="apm-btn apm-btn-primary" onClick={async () => { await createRaffle(); }} disabled={submitting}>{submitting ? 'Creating…' : 'Create Raffle'}</button>
            </div>
          </div>
        </div>
      )}

      {/* Details Modal (redesigned like Admin Order/Product modal) */}
      {detailRaffle && (
        <div className="aom-overlay" onClick={(e) => { if (e.target === e.currentTarget) setDetailRaffle(null); }}>
          <div className="aom-container" role="dialog" aria-modal="true">
            <div className="aom-header">
              <div className="aom-header-content">
                <div className="aom-header-left">
                  <div className="aom-header-icon">
                    <FaTicketAlt size={24} />
                  </div>
                  <div className="aom-header-text">
                    <h2 className="aom-title" style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{detailRaffle.title}</h2>
                    <div className="aom-order-id-container">
                      <span className="aom-order-id" title={detailRaffle._id}>{detailRaffle._id}</span>
                      <button className="aom-copy-btn" onClick={() => { navigator?.clipboard?.writeText(detailRaffle._id); setCopiedField('raffleId'); setTimeout(() => setCopiedField(null), 1600); }} title="Copy raffle ID">
                        {copiedField === 'raffleId' ? <FiCheck size={14} /> : <FiCopy size={14} />}
                      </button>
                    </div>
                  </div>
                </div>
                <button className="aom-close-btn" onClick={() => setDetailRaffle(null)} aria-label="Close modal">
                  <FiX size={28} />
                </button>
              </div>

              {/* Status bar */}
              <div className="aom-status-bar">
                <div className="aom-status-group">
                  <div className={`aom-status-badge status-${detailRaffle.status.toLowerCase()}`} style={getStatusStyle(detailRaffle.status)}>
                    <div className="aom-status-dot" style={{ backgroundColor: getStatusStyle(detailRaffle.status).color }}></div>
                    {detailRaffle.status}
                  </div>
                  <div className="aom-payment-badge">Limit: {detailRaffle.limit}</div>
                </div>
                <div className="aom-total-price">Participants: {detailRaffle.participants?.length || 0}</div>
              </div>
            </div>

            <div className="aom-content">
              <div className="aom-section">
                <div className="aom-section-header" onClick={() => setExpandedSections(s => ({ ...s, participants: !s.participants }))}>
                  <div className="aom-section-title">
                    <FiUser size={20} />
                    <h3>Prize & Details</h3>
                  </div>
                  <button className="aom-expand-btn">{expandedSections.participants ? 'Hide' : 'Show'}</button>
                </div>

                <div className="aom-section-content">
                  <div style={{ display: 'flex', gap: 16, maxWidth: '100%'}}>
                    <div style={{ flex: 1, maxWidth: '100%' }}>
                      <div style={{ fontWeight: 600, marginBottom: 8 }}>Prize</div>
                      <div style={{ wordWrap: 'break-word', overflowWrap: 'break-word', whiteSpace: 'normal' }}>{detailRaffle.prize?.description}</div>
                      <div style={{ marginTop: 8 }}><strong>Min Purchase:</strong> ₱{Number(detailRaffle.minimumPurchase || 0).toFixed(2)}</div>
                      <div style={{ marginTop: 8 }}><strong>Max Winners:</strong> {detailRaffle.maxwinners || 1}</div>
                      <div style={{ marginTop: 8 }}><strong>Deadline:</strong> {detailRaffle.deadline ? new Date(detailRaffle.deadline).toLocaleString() : 'No deadline'}</div>
                    </div>
                    <div style={{ width: 160 }}>
                      {detailRaffle.prize?.Image && <img src={detailRaffle.prize.Image} alt={detailRaffle.title} style={{ width: '100%', borderRadius: 8 }} />}
                    </div>
                  </div>
                </div>
              </div>

              {/* Participants Section */}
              <div className="aom-section">
                <div className="aom-section-header" onClick={() => setExpandedSections(s => ({ ...s, participants: !s.participants }))}>
                  <div className="aom-section-title">
                    <FiUser size={20} />
                    <h3>Participants ({detailRaffle.participants?.length || 0})</h3>
                  </div>
                  <button className="aom-expand-btn">{expandedSections.participants ? <FiChevronUp size={20} /> : <FiChevronDown size={20} />}</button>
                </div>

                {expandedSections.participants && (
                  <div className="aom-section-content">
                    <div className="aom-items-list">
                      {/* Winners Section */}
                      <div className="aom-section" style={{ marginBottom: 12 }}>
                        <div className="aom-section-header">
                          <div className="aom-section-title">
                            <FiUser size={20} />
                            <h3>Winners ({detailRaffle.winners?.length || 0})</h3>
                          </div>
                        </div>
                        <div className="aom-section-content">
                          {Array.isArray(detailRaffle.winners) && detailRaffle.winners.length > 0 ? (
                            detailRaffle.winners.map((w: any, widx: number) => (
                              <div key={w._id || widx} className="aom-item-card">
                                <div className="aom-item-details">
                                  <div className="aom-item-header raffle-winner-header">
                                    <div className="aom-item-name">{`${w.firstname || ''} ${w.middlename ? w.middlename + ' ' : ''}${w.lastname || ''}`.trim()}</div>
                                    <div className="aom-item-line-total" style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                                      <button className="aom-copy-btn" title="Copy email" onClick={() => { navigator?.clipboard?.writeText(w.email || ''); setCopiedField('winner-email-'+widx); setTimeout(() => setCopiedField(null), 1200); }}>
                                        {copiedField === 'winner-email-'+widx ? <FiCheck size={14} /> : <FiCopy size={14} />}
                                      </button>
                                      {w.contact && (
                                        <button className="aom-copy-btn" title="Copy phone" onClick={() => { navigator?.clipboard?.writeText(w.contact || ''); setCopiedField('winner-phone-'+widx); setTimeout(() => setCopiedField(null), 1200); }}>
                                          {copiedField === 'winner-phone-'+widx ? <FiCheck size={14} /> : <FiPhone size={14} />}
                                        </button>
                                      )}
                                    </div>
                                  </div>
                                  <div className="aom-item-meta" style={{ marginTop: 8 }}>
                                    <span className="aom-item-meta-item">{w.email || '—'}</span>
                                    <span className="aom-item-meta-separator">•</span>
                                    <span className="aom-item-meta-item">{w.contact || '—'}</span>
                                    <span className="aom-item-meta-separator">•</span>
                                    <span className="aom-item-meta-item aom-clickable" onClick={() => setInfoModal({ title: 'Winner', content: `${w.firstname || ''} ${w.lastname || ''} — ${w.email || ''}${w.contact ? ' — ' + w.contact : ''}` })}>View</span>
                                  </div>
                                </div>
                              </div>
                            ))
                          ) : (
                            <div className="aom-no-items">No winners yet</div>
                          )}
                        </div>
                      </div>
                      {Array.isArray(detailRaffle.participants) && detailRaffle.participants.length > 0 ? (
                        detailRaffle.participants.map((p: any, idx: number) => (
                          <div key={p._id || `${p.order || ''}-${idx}`} className="aom-item-card">
                            <div className="aom-item-details">
                              <div className="aom-item-header raffle-participant-header" style={{ alignItems: 'center' }}>
                                <div className="aom-item-name" title={p.ticket || 'Ticket'}>
                                  {p.ticket}
                                </div>
                                <div className="aom-item-line-total" style={{ marginLeft: 12 }}>
                                  <button className="aom-copy-btn" onClick={() => { navigator?.clipboard?.writeText(p.ticket || ''); setCopiedField('ticket-'+idx); setTimeout(() => setCopiedField(null), 1200); }}>
                                    {copiedField === 'ticket-'+idx ? <FiCheck size={14} /> : <FiCopy size={14} />}
                                  </button>
                                </div>
                              </div>
                              <div className="aom-item-meta" style={{ marginTop: 8 }}>
                                <span className="aom-item-meta-item aom-clickable" title={p.user ? `${p.user.firstname || ''} ${p.user.lastname || ''}` : 'Guest'} onClick={() => setInfoModal({ title: 'User', content: p.user ? `${p.user.firstname||''} ${p.user.lastname||''} — ${p.user.email || ''}${p.user?.contact ? ' — ' + p.user.contact : ''}` : 'Guest' })}>
                                  {p.user ? `${p.user.firstname || ''} ${p.user.lastname || ''}`.trim() : 'Guest'}
                                </span>
                                <span className="aom-item-meta-separator">•</span>
                                <span className="aom-item-meta-item aom-clickable" title={String(p.order || '')} onClick={() => { setViewOrderId(String(p.order || '')); }}>
                                  Order: #{String(p.order || '').slice(-8).toUpperCase()}
                                </span>
                                {p.user && (
                                  <>
                                    <span className="aom-item-meta-separator">•</span>
                                    <span className="aom-item-meta-item">{p.user.email || '—'}</span>
                                    <span className="aom-item-meta-separator">•</span>
                                    <span className="aom-item-meta-item">{p.user.contact || '—'}</span>
                                    {p.user.contact && (
                                      <span style={{ marginLeft: 8 }}>
                                        <button className="aom-copy-btn" title="Copy phone" onClick={() => { navigator?.clipboard?.writeText(p.user.contact || ''); setCopiedField('participant-phone-'+idx); setTimeout(() => setCopiedField(null), 1200); }}>
                                          {copiedField === 'participant-phone-'+idx ? <FiCheck size={14} /> : <FiPhone size={14} />}
                                        </button>
                                      </span>
                                    )}
                                  </>
                                )}
                              </div>
                            </div>
                          </div>
                        ))
                      ) : (
                        <div className="aom-no-items">No participants yet</div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Footer */}
            <div className="aom-footer">
              <button className="aom-btn aom-btn-ghost" onClick={() => setDetailRaffle(null)}>Close</button>
            </div>
          </div>
        </div>
      )}

      <ConfirmModal
        isOpen={confirm.isOpen}
        title={confirm.title || ''}
        message={confirm.message || ''}
        onConfirm={() => confirm.action?.()}
        onCancel={() => setConfirm({ isOpen: false })}
        icon={<FaTicketAlt />}
        confirmText="Confirm"
        cancelText="Cancel"
      />

      {/* Admin Order Modal for participant orders */}
      {viewOrderId && (
        <AdminOrderModal
          orderId={viewOrderId}
          onClose={() => setViewOrderId(null)}
          onUpdated={async () => { setViewOrderId(null); await load(); }}
        />
      )}
      {/* Info Modal */}
      {infoModal && (
        <div className="aom-info-overlay" onClick={(e) => { if (e.target === e.currentTarget) setInfoModal(null); }}>
          <div className="aom-info-card" role="dialog" aria-modal="true">
            <div className="aom-info-header">
              <div className="aom-info-icon">
                <FiUser size={24} />
              </div>
              <h3 className="aom-info-title">{infoModal.title}</h3>
            </div>
            <div className="aom-info-body">
              <p className="aom-info-content">{infoModal.content}</p>
            </div>
            <div className="aom-info-footer">
              <button className="aom-info-btn" onClick={() => setInfoModal(null)}>Got it</button>
            </div>
          </div>
        </div>
      )}

      {/* Raffle Edit Modal */}
      {editingRaffle && (
        <RaffleEditModal
          raffle={editingRaffle}
          onClose={() => setEditingRaffle(null)}
          onSaved={async () => { setEditingRaffle(null); await load(); }}
          onError={(msg) => alert(msg)}
        />
      )}
    </div>
  );
};

export default AdminRaffles;
