import React, { useEffect, useState } from 'react';
import RejectReasonModal from './RejectReasonModal';
import IdPreviewModal from './IdPreviewModal';
import fetchWithRefresh, { API_BASE_URL } from '../utils/apiService';
import { FiSearch, FiCheck, FiX, FiRefreshCw } from 'react-icons/fi';

import '../styles/admin.css';
// reuse Products admin table and mobile responsiveness styles
import '../styles/admin-products.css';
import '../styles/admin-products-mobile.css';
import '../styles/admin-products-redesign.css';

const AdminIdVerification: React.FC = () => {
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [limit] = useState(20);
  const [total, setTotal] = useState(0);
  const [q, setQ] = useState('');
  const [busyMap, setBusyMap] = useState<Record<string, boolean>>({});
  const [rejectModal, setRejectModal] = useState<{ open: boolean; userId: string | null; idPreviewUrl?: string | null } & { busy?: boolean }>({ open: false, userId: null, idPreviewUrl: null });
  const [previewModal, setPreviewModal] = useState<{ open: boolean; src?: string | null }>({ open: false, src: null });
  const [rejectReason, setRejectReason] = useState('');
  const [rejectClearId, setRejectClearId] = useState(true);

  async function load() {
    rejectReason;
    rejectClearId;
    try {
      setLoading(true);
      const res = await fetchWithRefresh(`${API_BASE_URL}/api/admin/users/id-verifications?page=${page}&limit=${limit}&q=${encodeURIComponent(q)}`, { method: 'GET' });
      if (!res.ok) throw new Error(`Failed to load: ${res.status}`);
      const json = await res.json();
      setItems(Array.isArray(json.items) ? json.items : []);
      setTotal(Number(json.total || 0));
    } catch (err) {
      console.error('load id verifications error', err);
      alert('Failed to load ID verification queue');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [page, q]);

  async function verify(userId: string) {
    if (!userId) return;
    try {
      setBusyMap(m => ({ ...m, [userId]: true }));
      const res = await fetchWithRefresh(`${API_BASE_URL}/api/admin/verify-user-id/${userId}`, { method: 'POST' });
      if (!res.ok) throw new Error(res.statusText || `status ${res.status}`);
      // remove user from list
      setItems(prev => prev.filter(i => String(i._id) !== String(userId)));
      setTotal(t => Math.max(0, t - 1));
    } catch (err) {
      console.error('verify error', err);
      alert('Failed to verify user ID');
    } finally {
      setBusyMap(m => ({ ...m, [userId]: false }));
    }
  }

  // Handle reject submit
  async function handleRejectSubmit(reason: string, clearId: boolean) {
    const userId = rejectModal.userId;
    if (!userId) return;
    // indicate network activity for this user (also disables table/mobile buttons)
    setBusyMap(m => ({ ...m, [userId]: true }));
    setRejectModal(m => ({ ...m, busy: true }));
    try {
      const res = await fetchWithRefresh(`${API_BASE_URL}/api/admin/reject-user-id/${userId}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ reason, clearId }) });
      if (!res.ok) throw new Error(`Failed to reject: ${res.status}`);
      setItems(prev => prev.filter(i => String(i._id) !== String(userId)));
      setTotal(t => Math.max(0, t - 1));
      setRejectModal({ open: false, userId: null });
      setRejectReason('');
      setRejectClearId(true);
    } catch (err) {
      console.error('reject id error', err);
      alert('Failed to reject ID');
    } finally {
      setRejectModal(m => ({ ...m, busy: false }));
      setBusyMap(m => ({ ...m, [userId]: false }));
    }
  }

  return (
    <div className="adpr-panel">
      <div className="adpr-header">
        <div>
          <h2 style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <FiCheck />
            ID Verifications
          </h2>
          <div className="adpr-sub">Review uploaded ID cards and verify users</div>
        </div>
        <div className="adpr-actions">
          <div className="adpr-search" style={{ width: 280 }}>
            <FiSearch />
            <input placeholder="Search name / email / contact" value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} />
          </div>
        </div>
      </div>

      {loading && <div className="adpr-loading">Loading...</div>}

      <div style={{ marginTop: 12 }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 220px', gap: 8, alignItems: 'center', marginBottom: 8 }}>
          <div style={{ fontSize: '0.9rem', color: 'var(--text-mid)' }}>Showing {items.length} of {total} pending</div>
          <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
            <button
              className="adpr-btn-small"
              aria-label="Refresh list"
              onClick={() => load()}
              disabled={loading}
            >
              {loading ? <span className="button-spinner" style={{ marginRight: 8 }} /> : <FiRefreshCw />}
              {loading ? 'Refreshing…' : 'Refresh'}
            </button>
          </div>
        </div>

        <div className="adpr-table-container">
          <table className="adpr-admin-table">
            <thead>
              <tr>
                <th>User</th>
                <th>Email</th>
                <th>Contact</th>
                <th>ID Preview</th>
                <th className="th-actions">Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.map(u => (
                <tr key={u._id}>
                  <td>
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      <div style={{ fontWeight: 600 }}>{String(u.firstname || '')} {String(u.middlename || '')} {String(u.lastname || '')}</div>
                      <div className="muted" style={{ fontSize: '0.82rem', fontFamily: 'monospace' }}>ID: {u._id}</div>
                    </div>
                  </td>
                  <td>{u.email || '—'}</td>
                  <td>{u.contact || '—'}</td>
                  <td>
                    {u.idcard ? (
                        <img src={u.idcard} alt="id card" style={{ maxHeight: 64, maxWidth: 160, objectFit: 'cover', borderRadius: 6, cursor: 'zoom-in' }} onClick={() => setPreviewModal({ open: true, src: u.idcard })} />
                      ) : '—'}
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: 8, justifyContent: 'center' }}>
                      <button className="adpr-btn-small" disabled={!!busyMap[u._id]} onClick={() => verify(u._id)}>
                        {busyMap[u._id] ? <span className="button-spinner" style={{ marginRight: 8 }}></span> : <FiCheck />}
                        {busyMap[u._id] ? 'Verifying...' : 'Verify'}
                      </button>
                      <button className="btn-danger" disabled={!!busyMap[u._id]} onClick={() => {
                        setRejectModal({ open: true, userId: u._id, idPreviewUrl: u.idcard || null });
                        setRejectReason('');
                        setRejectClearId(true);
                      }}>
                        {busyMap[u._id] ? <span className="button-spinner" style={{ marginRight: 8 }}></span> : <FiX />}
                        {busyMap[u._id] ? 'Working…' : 'Reject'}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Mobile Cards (inherited from Products layout) */}
        <div className="adpr-mobile-products-list">
          {items.map(u => (
            <div key={u._id} className="adpr-mobile-product-card">
              <div className="adpr-mobile-card-header" onClick={() => u.idcard && setPreviewModal({ open: true, src: u.idcard })} style={{ cursor: u.idcard ? 'zoom-in' : 'default' }}>
                  <div className="adpr-mobile-card-image">
                    {u.idcard ? <img src={u.idcard} alt="ID card" /> : <div style={{padding:12,color:'var(--muted)'}}>No ID</div>}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
                    <div>
                      <div style={{ fontWeight: 700 }}>{String(u.firstname || '')} {String(u.middlename || '')} {String(u.lastname || '')}</div>
                      <div className="muted" style={{ fontSize: '0.78rem', fontFamily: 'monospace' }}>ID: {u._id}</div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="adpr-mobile-card-body" style={{ padding: '0.75rem 1rem' }}>
                <div style={{ fontSize: '0.9rem', color: 'var(--gray-700)', marginBottom: 6 }}>Uploaded: {u.createdAt ? new Date(u.createdAt).toLocaleString() : '—'}</div>
                <div style={{ fontSize: '0.86rem', color: 'var(--muted)' }}>{u.email ? `Email: ${u.email}` : ''}</div>
                <div style={{ fontSize: '0.86rem', color: 'var(--muted)' }}>{u.contact ? `Contact: ${u.contact}` : ''}</div>
              </div>

              <div className="adpr-mobile-card-footer" style={{ display: 'flex', gap: 8, padding: '0.75rem' }}>
                      <button className="adpr-btn-small" style={{ flex: 1 }} disabled={!!busyMap[u._id]} onClick={() => verify(u._id)}>
                  {busyMap[u._id] ? <span className="button-spinner" style={{ marginRight: 8 }}></span> : <FiCheck />}
                  {busyMap[u._id] ? 'Verifying...' : 'Verify'}
                </button>
                <button className="adpr-btn-danger" style={{ flex: 1 }} disabled={!!busyMap[u._id]} onClick={() => {
                  setRejectModal({ open: true, userId: u._id, idPreviewUrl: u.idcard || null });
                  setRejectReason('');
                  setRejectClearId(true);
                }}>
                  {busyMap[u._id] ? <span className="button-spinner" style={{ marginRight: 8 }} /> : <FiX />}
                  {busyMap[u._id] ? 'Working…' : 'Reject'}
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Pagination */}
        <div style={{ display: 'flex', justifyContent: 'center', padding: '1rem 0' }}>
          <button className="adpr-pagination-btn" onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}>Prev</button>
          <div style={{ display: 'flex', alignItems: 'center', padding: '0 12px' }}>
            <span className="adpr-pagination-text">Page</span>
            <span style={{ margin: '0 8px', fontWeight: 700 }}>{page}</span>
            <span className="adpr-pagination-separator">of</span>
            <span style={{ marginLeft: 6 }}>{Math.max(1, Math.ceil(total / limit))}</span>
          </div>
          <button className="adpr-pagination-btn" onClick={() => setPage(p => p + 1)} disabled={page >= Math.max(1, Math.ceil(total / limit))}>Next</button>
        </div>
      </div>
    {/* Luxury Modal for Reject Reason */}
    <RejectReasonModal
      open={rejectModal.open}
      onClose={() => setRejectModal({ open: false, userId: null })}
      onSubmit={handleRejectSubmit}
      busy={!!rejectModal.busy}
      idPreviewUrl={rejectModal.idPreviewUrl || null}
    />
    <IdPreviewModal open={previewModal.open} src={previewModal.src} onClose={() => setPreviewModal({ open: false, src: null })} />
  </div>
  );
};

export default AdminIdVerification;
