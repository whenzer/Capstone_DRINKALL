import React, { useEffect, useState } from 'react';
import fetchWithRefresh, { API_BASE_URL } from '../utils/apiService';
import { useLocation, useParams } from 'react-router-dom';
import '../styles/admin-controls.css';
import AdminProductForm from './AdminProductForm';

const AdminProducts: React.FC = () => {
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editing, setEditing] = useState<any | null>(null);
  const [showCreate, setShowCreate] = useState(false);
  const [filterLowStock, setFilterLowStock] = useState(false);
  const [searchMode, setSearchMode] = useState<'name'|'id'>('name');
  const [searchQuery, setSearchQuery] = useState('');
  const location = useLocation();
  const params = useParams();

  const load = async () => {
    setLoading(true);
    try {
      const res = await fetchWithRefresh(`${API_BASE_URL}/shop/products`, { method: 'GET' });
      if (!res.ok) throw new Error(`Failed to load products (${res.status})`);
      const data = await res.json();
      setProducts(Array.isArray(data?.products) ? data.products : data?.data || []);
    } catch (err) {
      setError((err as Error).message || 'Failed to load products');
    } finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const totalProducts = products.length;
  const lowStock = products.filter((p: any) => typeof p.stock === 'number' && p.stock <= 5).length;
  const avgPrice = products.reduce((s: number, p: any) => s + (Number(p.price) || 0), 0) / Math.max(1, products.length);

  const formatPrice = (v?: any) => {
    const n = Number(v) || 0;
    try { return n.toLocaleString('en-PH', { style: 'currency', currency: 'PHP', minimumFractionDigits: 2 }); } catch { return `₱${n.toFixed(2)}`; }
  };

  useEffect(() => {
    const state: any = (location && (location as any).state) || {};
    const openId = state?.openProductId || params?.id;
    if (openId) {
      const id = String(openId);
      (async () => {
        if (products.length === 0) await load();
        const found = products.find((p: any) => p._id === id);
        if (found) setEditing(found);
        else {
          try {
            const r = await fetchWithRefresh(`${API_BASE_URL}/shop/products/${id}`, { method: 'GET' });
            if (r.ok) {
              const d = await r.json().catch(() => ({}));
              const prod = d?.product || d?.data || d;
              if (prod) setEditing(prod);
            }
          } catch (e) { /* ignore */ }
        }
      })();
    }
  }, [location, params, products.length]);

  const onDelete = async (id: string) => {
    if (!confirm('Delete product? This action cannot be undone.')) return;
    try {
      const res = await fetchWithRefresh(`${API_BASE_URL}/api/admin/product/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error(`Delete failed (${res.status})`);
      await load();
      alert('Deleted');
    } catch (err) { alert((err as Error).message || 'Delete failed'); }
  };

  return (
    <div className="admin-panel container">
      <div className="admin-panel-header">
        <h2>Products</h2>
        <div>
          <button className="btn-primary" onClick={() => setShowCreate(true)}>Create product</button>
        </div>
      </div>

      {loading && <div className="admin-loading">Loading…</div>}
      {error && <div className="error">{error}</div>}

      <div style={{ marginBottom: 12 }}>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 8 }}>
          <input placeholder={searchMode === 'name' ? 'Search by name...' : 'Search by product ID...'} value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} style={{ padding: '8px 10px', borderRadius: 8, border: '1px solid #ddd', minWidth: 220 }} />
          <div style={{ display: 'flex', gap: 6 }}>
            <button className={`btn-small ${searchMode === 'name' ? 'active' : ''}`} onClick={() => setSearchMode('name')}>Name</button>
            <button className={`btn-small ${searchMode === 'id' ? 'active' : ''}`} onClick={() => setSearchMode('id')}>Product ID</button>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 8 }}>
          <button className="btn-small" onClick={() => load()}>Refresh</button>
          <button className="btn-small" onClick={() => {
            const rows = products.filter((p: any) => typeof p.stock === 'number' && p.stock <= 5).map((p: any) => ({ id: p._id, name: p.name, stock: p.stock || 0, price: p.price || 0 }));
            if (!rows.length) return alert('No low stock products to export');
            const header = ['id','name','stock','price'];
            const rowStrings = rows.map((r: any) => header.map((h: string) => `"${String((r as any)[h] ?? '').replace(/"/g,'""')}"`).join(','));
            const csv = [header.join(',')].concat(rowStrings).join('\n'); const blob = new Blob([csv], { type: 'text/csv' }); const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = `low_stock_products.csv`; document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
          }}>Export Low Stock CSV</button>
        </div>

        {/* KPI summary - match admin dashboard minimalist cards */}
        <div className="kpis" style={{ marginBottom: 12 }}>
          <div className="kpi-card">
            <div className="kpi-title">Total Products</div>
            <div className="kpi-value">{totalProducts}</div>
            <div className="kpi-sub">All active products</div>
          </div>
          <div className={`kpi-card clickable ${filterLowStock ? 'active' : ''}`} role="button" tabIndex={0} aria-pressed={filterLowStock} onClick={() => setFilterLowStock((v: boolean) => !v)} onKeyDown={(e) => { if (e.key === 'Enter') setFilterLowStock((v: boolean) => !v); }}>
            <div className="kpi-title">Low Stock</div>
            <div className="kpi-value">{lowStock}</div>
            <div className="kpi-sub">Products ≤ 5 units</div>
          </div>
          <div className="kpi-card">
            <div className="kpi-title">Avg. Price</div>
            <div className="kpi-value">{isNaN(avgPrice) ? '—' : `₱${avgPrice.toFixed(2)}`}</div>
            <div className="kpi-sub">Average product price</div>
          </div>
        </div>

      </div>

      <table className="admin-table">
        <thead>
          <tr>
            <th>Image</th>
            <th>Name</th>
            <th>Category</th>
            <th>Price</th>
            <th>Stock</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {(
            (filterLowStock ? products.filter((p: any) => typeof p.stock === 'number' && p.stock <= 5) : products)
              .filter((p: any) => {
                if (!searchQuery) return true;
                const q = String(searchQuery).trim().toLowerCase();
                if (searchMode === 'id') return String(p._id || '').toLowerCase().includes(q);
                return String(p.name || '').toLowerCase().includes(q);
              })
          ).map((p: any) => (
              <tr key={p._id}>
              <td className="td-image"><img src={p.image} alt={p.name} style={{ width: 72, height: 48, objectFit: 'cover', borderRadius: 8 }} /></td>
              <td style={{ maxWidth: 350 }}>
                <div style={{ fontWeight: 600 }}>{p.name}</div>
                <div className="muted" style={{ fontSize: 13, marginTop: 6 }}>ID: {p._id}</div>
              </td>
              <td>{p.category || '\u2014'}</td>
              <td style={{ whiteSpace: 'nowrap' }}>{formatPrice(p.price)}</td>
              <td>{p.stock ?? '\u2014'}</td>
              <td>
                <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                  <button className="btn-small" style={{ padding: '6px 10px', borderRadius: 8, background: '#0ea5e9', color: '#fff', border: 'none' }} onClick={() => setEditing(p)}>Edit</button>
                  <button className="btn-danger btn-small" style={{ padding: '6px 10px', borderRadius: 8 }} onClick={() => onDelete(p._id)}>Delete</button>
                  <button className="btn-small" style={{ padding: '6px 10px', borderRadius: 8 }} onClick={() => window.open(p.image || '#', '_blank')}>Preview</button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {showCreate && (
        <AdminProductForm onClose={() => { setShowCreate(false); }} onSaved={async () => { setShowCreate(false); await load(); }} />
      )}

      {editing && (
        <AdminProductForm product={editing} onClose={() => setEditing(null)} onSaved={async () => { setEditing(null); await load(); }} />
      )}
    </div>
  );
};

export default AdminProducts;
