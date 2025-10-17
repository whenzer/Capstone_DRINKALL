import React, { useEffect, useState } from 'react';
import fetchWithRefresh, { API_BASE_URL } from '../utils/apiService';
import ProductModal from './ProductModal';
import { useLocation, useParams } from 'react-router-dom';

const AdminProducts: React.FC = () => {
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editing, setEditing] = useState<any | null>(null);
  const [showCreate, setShowCreate] = useState(false);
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

  useEffect(() => {
    // if navigated with state to open a specific product
    const state: any = (location && (location as any).state) || {};
  const openId = state?.openProductId || params?.id;
    if (openId) {
      const id = openId;
      // attempt to find product in loaded list, otherwise refetch and open
      (async () => {
        if (products.length === 0) await load();
        const found = products.find(p => p._id === id);
        if (found) setEditing(found);
        else {
          // try fetching single product from API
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
  }, [location]);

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
          {products.map(p => (
            <tr key={p._id}>
              <td className="td-image"><img src={p.image} alt={p.name} /></td>
              <td>{p.name}</td>
              <td>{p.category}</td>
              <td>₱{p.price?.toFixed ? p.price.toFixed(2) : p.price}</td>
              <td>{p.stock ?? '—'}</td>
              <td>
                <button className="btn-small" onClick={() => setEditing(p)}>Edit</button>
                <button className="btn-danger btn-small" onClick={() => onDelete(p._id)}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {showCreate && (
        <ProductModal onClose={() => { setShowCreate(false); load(); }} onSaved={() => load()} onError={(m) => setError(m)} />
      )}

      {editing && (
        <ProductModal product={editing} onClose={() => setEditing(null)} onSaved={() => { setEditing(null); load(); }} onError={(m) => setError(m)} />
      )}
    </div>
  );
};

export default AdminProducts;
