import React, { useEffect, useState } from 'react';
import fetchWithRefresh, { API_BASE_URL } from '../utils/apiService';
import { useLocation, useParams } from 'react-router-dom';
import '../styles/admin-controls.css';
import AdminProductForm from './AdminProductForm';
import { CiBeerMugFull } from 'react-icons/ci';
import { BiSolidFileExport } from 'react-icons/bi';
import { FiSearch, FiPlus, FiEdit, FiTrash2, FiEye } from 'react-icons/fi';

const AdminProducts: React.FC = () => {
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editing, setEditing] = useState<any | null>(null);
  const [showCreate, setShowCreate] = useState(false);
  const [filterLowStock, setFilterLowStock] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const location = useLocation();
  const params = useParams();

  async function load() {
    try {
      setLoading(true);
      setError(null);
      const res = await fetchWithRefresh(`${API_BASE_URL}/shop/products`, { method: 'GET' });
      if (!res.ok) throw new Error(`Failed to load products: ${res.status}`);
      const data = await res.json();
      setProducts(Array.isArray(data?.products) ? data.products : (Array.isArray(data?.data) ? data.data : []));
    } catch (err: any) {
      console.error('load products error', err);
      setError(err?.message || 'Failed to load products');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, [params.id]);

  useEffect(() => {
    if ((location.state as any)?.openProductId && products.length) {
      const openId = (location.state as any).openProductId;
      const p = products.find((x:any) => String(x._id) === String(openId));
      if (p) setEditing(p);
    }
  }, [location.state, products]);

  // Reset pagination when filters/search/products change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, filterLowStock, products]);

  function formatPrice(n: number) {
    if (typeof n !== 'number' || isNaN(n)) return '—';
    try {
      return new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP', maximumFractionDigits: 2 }).format(n);
    } catch {
      return `₱${Number(n).toFixed(2)}`;
    }
  }

  const totalProducts = products.length;
  const lowStock = products.filter(p => typeof p.stock === 'number' && p.stock <= 5).length;
  const avgPrice = (products.reduce((acc, p: any) => acc + (Number(p.price) || 0), 0) / Math.max(1, products.length));

  // Pagination setup
  const [currentPage, setCurrentPage] = useState(1);
  const ITEMS_PER_PAGE = 10;
  const filteredProducts = (
    filterLowStock ? products.filter((p: any) => typeof p.stock === 'number' && p.stock <= 5) : products
  ).filter((p: any) => {
    if (!searchQuery) return true;
    const q = String(searchQuery).trim().toLowerCase();
    return (
      String(p.name || '').toLowerCase().includes(q) ||
      String(p._id || '').toLowerCase().includes(q)
    );
  });
  const pageCount = Math.ceil(filteredProducts.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const pageProducts = pageCount > 1 ? filteredProducts.slice(startIndex, startIndex + ITEMS_PER_PAGE) : filteredProducts;

  const onDelete = async (id: string) => {
    if (!window.confirm('Delete this product?')) return;
    try {
      const res = await fetchWithRefresh(`${API_BASE_URL}/api/admin/product/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error(`Failed to delete: ${res.status}`);
      await load();
    } catch (err) {
      console.error('delete product error', err);
      alert('Failed to delete product');
    }
  };

  return (
    <div className="admin-panel container">
      <div className="admin-panel-header">
        <div>
          <h2 style={{ display: 'flex', alignItems: 'center', gap: 8 }}><CiBeerMugFull /> Products</h2>
          <div className="admin-sub">Manage products, stock and details</div>
        </div>
      </div>

      {loading && <div className="admin-loading"></div>}
      {error && <div className="error">{error}</div>}

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center', margin: '12px 0' }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, border: '1px solid #e5e7eb', borderRadius: 8, padding: '6px 10px' }}>
          <FiSearch />
          <input
            placeholder={'Search by name or product ID...'}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{ border: 'none', outline: 'none' }}
          />
        </div>
         <button className="btn-small" onClick={() => {
               const rows = products.filter((p: any) => typeof p.stock === 'number' && p.stock <= 5).map((p: any) => ({ id: p._id, name: p.name, stock: p.stock || 0, price: p.price || 0 }));
               if (!rows.length) return alert('No low stock products to export');
               const header = ['id','name','stock','price'];
               const rowStrings = rows.map((r: any) => header.map((h: string) => `"${String((r as any)[h] ?? '').replace(/\"/g,'\"\"')}"`).join(','));
               const csv = [header.join(',')].concat(rowStrings).join('\n'); const blob = new Blob([csv], { type: 'text/csv' }); const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = `low_stock_products.csv`; document.body.appendChild(a); a.click(); document.body.removeChild(a); URL.revokeObjectURL(url);
             }} style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
           <BiSolidFileExport />
           <span>Export Low Stock CSV</span>
         </button>
         <button className="btn-primary" onClick={() => setShowCreate(true)} style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
           <FiPlus />
           <span>Create product</span>
         </button>
       </div>

      <div style={{ marginBottom: 12 }}>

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
          {pageProducts.map((p: any) => (
            <tr key={p._id}>
              <td className="td-image" style={{ textAlign: 'center', verticalAlign: 'middle' }}>
                <img src={p.image} alt={p.name} />
              </td>
              <td style={{ maxWidth: 350, verticalAlign: 'middle' }}>
                <div style={{ fontWeight: 600 }}>{p.name}</div>
                <div className="muted" style={{ fontSize: 13, marginTop: 6 }}>ID: {p._id}</div>
              </td>
              <td style={{ verticalAlign: 'middle' }}>{p.category || '\u2014'}</td>
              <td style={{ whiteSpace: 'nowrap', verticalAlign: 'middle' }}>{formatPrice(p.price)}</td>
              <td style={{ verticalAlign: 'middle' }}>{p.stock ?? '\u2014'}</td>
              <td style={{ textAlign: 'center', verticalAlign: 'middle' }}>
                <div style={{ display: 'flex', justifyContent: 'center', gap: 6, alignItems: 'center' }}>
                  <button className="btn-small" style={{ padding: '6px 10px', borderRadius: 8, background: '#0ea5e9', color: '#fff', border: 'none', display: 'inline-flex', alignItems: 'center', gap: 6 }} onClick={() => setEditing(p)}>
                    <FiEdit />
                    <span>Edit</span>
                  </button>
                  <button className="btn-danger" style={{ padding: '6px 10px', borderRadius: 8, display: 'inline-flex', alignItems: 'center', gap: 6 }} onClick={() => onDelete(p._id)}>
                    <FiTrash2 />
                    <span>Delete</span>
                  </button>
                  <button className="btn-small" style={{ padding: '6px 10px', borderRadius: 8, display: 'inline-flex', alignItems: 'center', gap: 6 }} onClick={() => window.open(p.image || '#', '_blank')}>
                    <FiEye />
                    <span>Preview</span>
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {pageCount > 1 && (
        <div className="pagination" style={{ display: 'flex', gap: 6, justifyContent: 'center', marginTop: 12 }}>
          <button onClick={() => setCurrentPage(p => Math.max(1, p - 1))} disabled={currentPage === 1}>Prev</button>
          {Array.from({ length: pageCount }).map((_, i) => (
            <button key={i} onClick={() => setCurrentPage(i + 1)} disabled={currentPage === i + 1}>{i + 1}</button>
          ))}
          <button onClick={() => setCurrentPage(p => Math.min(pageCount, p + 1))} disabled={currentPage === pageCount}>Next</button>
        </div>
      )}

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
