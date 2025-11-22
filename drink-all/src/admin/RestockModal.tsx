
import React, { useEffect, useState } from 'react';
import { FiClipboard, FiX, FiPlusCircle, FiMinusCircle, FiClock } from 'react-icons/fi';
import fetchWithRefresh, { API_BASE_URL } from '../utils/apiService';
import '../styles/admin-restock-modal.css';

interface Props { product: any; onClose: () => void; onRestocked?: (product?: any) => void }

const RestockModal: React.FC<Props> = ({ product, onClose, onRestocked }) => {
  const [quantity, setQuantity] = useState<number>(10);
  const [note, setNote] = useState<string>('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useState<any[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [page, setPage] = useState<number>(1);
  const [limit, setLimit] = useState<number>(20);
  const [total, setTotal] = useState<number | null>(null);

  useEffect(() => { 
    // load first page whenever product changes
    setHistory([]);
    setPage(1);
    setTotal(null);
    setLimit(20);
    fetchHistory({ pageToLoad: 1, append: false });
  }, [product?._id, limit]);
  const fetchHistory = async (opts?: { pageToLoad?: number; append?: boolean }) => {
    const pageToLoad = opts?.pageToLoad || 1;
    const append = Boolean(opts?.append);
    try {
      setLoadingHistory(true);
      const res = await fetchWithRefresh(`${API_BASE_URL}/api/admin/product/${product._id}/restock-history?page=${pageToLoad}&limit=${limit}`, { method: 'GET' });
      if (!res.ok) return; const data = await res.json().catch(() => ({}));
      const items = Array.isArray(data.items) ? data.items : [];
      if (append) setHistory(prev => [...prev, ...items]);
      else setHistory(items);
      setPage(Number(data.page || pageToLoad));
      if (typeof data.total === 'number') setTotal(data.total);
    } catch (err) {
      // ignore
    } finally { setLoadingHistory(false); }
  };

  const previewNewStock = () => {
    const prev = typeof product.stock === 'number' ? product.stock : 0;
    return prev + Number(quantity || 0);
  };

  const submit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setSaving(true); setError(null);
    try {
      const payload: any = { quantity: Number(quantity) };
      if (note) payload.note = note;
      const res = await fetchWithRefresh(`${API_BASE_URL}/api/admin/product/${product._id}/restock`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload)
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.message || `Restock failed (${res.status})`);
      // refresh first page after successful restock so newest entries are shown
      await fetchHistory({ pageToLoad: 1, append: false });
      if (typeof onRestocked === 'function') onRestocked(data.product || data);
      onClose();
    } catch (err) {
      setError((err as Error).message || 'Failed to restock');
    } finally { setSaving(false); }
  };

  const prevStock = typeof product.stock === 'number' ? product.stock : 0;

  return (
    <div className="apm-overlay" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="apm-container" role="dialog" aria-modal="true">
        {/* Sticky Header */}
        <div className="apm-header">
          <div className="apm-header-content">
            <div className="apm-header-left">
              <div className="apm-header-icon">
                <FiClipboard size={24} />
              </div>
              <div className="apm-header-text">
                <h2 className="apm-title">Restock Product</h2>
                <div className="apm-order-id-container">
                  <span className="apm-order-id" title={product._id}>{product._id}</span>
                </div>
              </div>
            </div>
            <button className="apm-close-btn" onClick={onClose} aria-label="Close modal" type="button">
              <FiX size={28} />
            </button>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="apm-content">
          {error && (
            <div className="apm-error">
              <p>{error}</p>
            </div>
          )}

          <form onSubmit={submit} id="restock-form">
            <div className="apm-section">
              <div className="apm-section-header-static">
                <div className="apm-section-title">
                  <FiClipboard size={20} />
                  <h3>Restock Details</h3>
                </div>
              </div>
              <div className="apm-section-content">
                <div className="apm-info-grid">
                  <div className="apm-info-item">
                    <label className="apm-info-label">Product</label>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                      <img src={product.image} alt={product.name} style={{ width: 56, height: 56, borderRadius: 12, objectFit: 'cover', boxShadow: '0 2px 8px rgba(0,0,0,0.08)' }} />
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontWeight: 700, fontSize: '1rem', color: '#1a1a1a', lineHeight: 1.2 }}>{product.name}</div>
                        <div style={{ fontSize: '0.875rem', color: '#6b7280' }}>Category: {product.meta?.category || '—'} • Price: ₱{Number(product.price || 0).toFixed(2)}</div>
                      </div>
                    </div>
                  </div>
                  <div className="apm-info-item">
                    <label className="apm-info-label">Quantity</label>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <button type="button" className="apm-btn apm-btn-ghost" style={{ padding: '0.5rem 0.75rem', minWidth: 0 }} onClick={() => setQuantity(q => Math.max(1, (q || 0) - 1))}><FiMinusCircle /></button>
                      <input type="number" min={1} value={quantity} onChange={(e) => setQuantity(Math.max(1, Number(e.target.value || 0)))} className="apm-info-input" style={{ width: 80, textAlign: 'center' }} />
                      <button type="button" className="apm-btn apm-btn-ghost" style={{ padding: '0.5rem 0.75rem', minWidth: 0 }} onClick={() => setQuantity(q => (q || 0) + 1)}><FiPlusCircle /></button>
                    </div>
                  </div>
                  <div className="apm-info-item apm-full-width">
                    <label className="apm-info-label">Note</label>
                    <textarea className="apm-info-textarea" value={note} onChange={(e) => setNote(e.target.value)} placeholder="Optional note for this restock" rows={2} />
                  </div>
                  <div className="apm-info-item">
                    <label className="apm-info-label">Previous Stock</label>
                    <div className="apm-info-value-container"><strong>{prevStock}</strong></div>
                  </div>
                  <div className="apm-info-item">
                    <label className="apm-info-label">New Stock</label>
                    <div className="apm-info-value-container"><strong>{previewNewStock()}</strong></div>
                  </div>
                </div>
              </div>
            </div>

            <div className="apm-section">
              <div className="apm-section-header-static">
                <div className="apm-section-title">
                  <FiClock size={20} />
                  <h3>Recent Restock History</h3>
                </div>
                <div className="apm-subtitle">{total ? `Showing ${history.length} of ${total}` : 'Latest entries'}</div>
              </div>
              <div className="apm-section-content">
                <div className="apm-history-list">
                  {loadingHistory ? (
                    <div className="apm-history-empty">Loading history…</div>
                  ) : history.length === 0 ? (
                    <div className="apm-history-empty">No history yet</div>
                  ) : (
                              history.map((h) => (
                      <div key={h._id} className="apm-history-item">
                        <div className="apm-history-top">
                          <div className="apm-history-qty">{h.quantity > 0 ? `+${h.quantity}` : h.quantity}</div>
                          <div className="apm-history-meta">By: {h.adminId ? `${h.adminId.firstname || ''} ${h.adminId.lastname || ''}` : 'System'} • {new Date(h.createdAt).toLocaleString()}</div>
                        </div>
                        <div className="apm-history-note">{h.note || '—'}</div>
                      </div>
                    ))
                  )}
                {/* Load more (only if pagination is NOT visible) */}
                {total != null && history.length < total && !(total > limit) && (
                  <div className="apm-load-more-container">
                    <button
                      type="button"
                      className="apm-btn apm-btn-ghost apm-load-more-btn"
                      onClick={async () => {
                        // load next page
                        const next = page + 1;
                        await fetchHistory({ pageToLoad: next, append: true });
                      }}
                      disabled={loadingHistory}
                    >
                      {loadingHistory ? (
                        <>
                          <span className="apm-spinner" style={{ marginRight: 8 }}></span>
                          Loading…
                        </>
                      ) : 'Load more'}
                    </button>
                  </div>
                )}
                {/* Pagination Bar */}
                {total != null && total > limit && (
                  <div className="apm-pagination-bar">
                    {/* Prev button */}
                    <button
                      type="button"
                      className="apm-pagination-btn"
                      disabled={page <= 1 || loadingHistory}
                      onClick={() => fetchHistory({ pageToLoad: page - 1, append: false })}
                    >Prev</button>
                    {/* Page numbers */}
                    {Array.from({ length: Math.ceil(total / limit) }, (_, i) => i + 1).map(pn => (
                      <button
                        key={pn}
                        type="button"
                        className={`apm-pagination-btn${pn === page ? ' active' : ''}`}
                        disabled={loadingHistory}
                        onClick={() => fetchHistory({ pageToLoad: pn, append: false })}
                      >{pn}</button>
                    ))}
                    {/* Next button */}
                    <button
                      type="button"
                      className="apm-pagination-btn"
                      disabled={page >= Math.ceil(total / limit) || loadingHistory}
                      onClick={() => fetchHistory({ pageToLoad: page + 1, append: false })}
                    >Next</button>
                  </div>
                )}
                </div>
              </div>
            </div>
          </form>
        </div>

        {/* Sticky Footer */}
        <div className="apm-footer">
          <button type="button" className="apm-btn apm-btn-ghost" onClick={onClose} disabled={saving}>Cancel</button>
          <button type="submit" form="restock-form" className="apm-btn apm-btn-primary" disabled={saving}>
            {saving ? (
              <>
                <span className="apm-spinner"></span>
                Applying…
              </>
            ) : (
              <>
                <FiClipboard size={16} />
                Apply Restock
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default RestockModal;
