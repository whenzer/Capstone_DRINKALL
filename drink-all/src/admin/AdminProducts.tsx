import React, { useEffect, useState } from 'react';
import fetchWithRefresh, { API_BASE_URL } from '../utils/apiService';
import { normalizeProduct } from '../types/product';
import { useLocation, useParams } from 'react-router-dom';

// Keep legacy styles for table/mobile list while we transition, and include new luxury redesign
import '../styles/admin-products.css';
import '../styles/admin-products-mobile.css';
import '../styles/admin-products-redesign.css';
import { 
  MdInventory, 
  MdWarning
} from 'react-icons/md';
import { 
  FiSearch, 
  FiPlus, 
  FiEdit, 
  FiTrash2, 
  FiClipboard, 
  FiDownload,
  FiInfo
} from 'react-icons/fi';
import ProductModal from './ProductModal';
import RestockModal from './RestockModal';
import ConfirmModal from './ConfirmModal';

// Removed inline primitive ProductModal implementation in favor of the new reusable admin modal

interface InfoModalProps {
  title: string;
  content: string;
  onClose: () => void;
}

const InfoModal: React.FC<InfoModalProps> = ({ title, content, onClose }) => {
  return (
    <div className="adpr-info-modal-overlay" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="adpr-info-modal-card" role="dialog" aria-modal="true">
        <div className="adpr-info-modal-header">
          <div className="adpr-info-modal-icon">
            <FiInfo size={24} />
          </div>
          <h3 className="adpr-info-modal-title">{title}</h3>
        </div>
        <div className="adpr-info-modal-body">
          <p className="adpr-info-modal-content">{content}</p>
        </div>
        <div className="adpr-info-modal-footer">
          <button className="adpr-info-modal-btn" onClick={onClose}>
            Got it
          </button>
        </div>
      </div>
    </div>
  );
};

const AdminProducts: React.FC = () => {
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editing, setEditing] = useState<any | null>(null);
  const [showCreate, setShowCreate] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState<{ isOpen: boolean; id?: string; name?: string }>({ isOpen: false });
  const [filterLowStock, setFilterLowStock] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [infoModal, setInfoModal] = useState<{ title: string; content: string } | null>(null);
  const location = useLocation();
  const params = useParams();

  // Helper: sort products by createdAt (newest first)
  const sortProductsByDate = (list: any[] | undefined | null) => {
    if (!Array.isArray(list)) return [] as any[];
    return list.slice().sort((a: any, b: any) => {
      const ta = new Date(a?.createdAt || a?.created_at || 0).getTime();
      const tb = new Date(b?.createdAt || b?.created_at || 0).getTime();
      return tb - ta;
    });
  };

  async function load() {
    try {
      setLoading(true);
      setError(null);
      const res = await fetchWithRefresh(`${API_BASE_URL}/shop/products`, { method: 'GET' });
      if (!res.ok) throw new Error(`Failed to load products: ${res.status}`);
  const data = await res.json();
  const rawList = Array.isArray(data?.products) ? data.products : (Array.isArray(data?.data) ? data.data : []);
  const norm = rawList.map((p:any) => {
    const np = normalizeProduct(p) as any;
    // Preserve original created timestamp from backend if present so we can sort by it
    np.createdAt = p.createdAt || p.created_at || p.createdAtISO || p.created_at_iso || p.createdAtString || undefined;
    return np;
  });
  const sorted = sortProductsByDate(norm);
  setProducts(sorted);
    } catch (err: any) {
      console.error('load products error', err);
      setError(err?.message || 'Failed to load products');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, [params.id]);

  // Restock modal state
  const [restockFor, setRestockFor] = useState<any | null>(null);

  useEffect(() => {
    if ((location.state as any)?.openProductId && products.length) {
      const openId = (location.state as any).openProductId;
      const p = products.find((x:any) => String(x._id) === String(openId));
      if (p) setEditing(p);
    }
  }, [location.state, products]);

  // Provide subcategory and collection suggestions to the admin ProductModal via globals for their dropdowns
  useEffect(() => {
    try {
      (window as any).__adprProductsForSub = (products || []).map((p: any) => ({
        category: p.meta?.category || p.category,
        subcategory: p.meta?.subcategory
      })).filter((item: any) => item.subcategory);
      
      (window as any).__adprProductsForCollection = (products || []).map((p: any) => ({
        category: p.meta?.category || p.category,
        collection: p.meta?.collection
      })).filter((item: any) => item.collection);
    } catch {}
  }, [products]);

  useEffect(() => { setCurrentPage(1); }, [searchQuery, filterLowStock, products]);

  function formatPrice(n: number) {
    if (typeof n !== 'number' || isNaN(n)) return '—';
    try { return new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP', maximumFractionDigits: 2 }).format(n); }
    catch { return `₱${Number(n).toFixed(2)}`; }
  }

  const totalProducts = products.length;
  const lowStock = products.filter(p => typeof p.stock === 'number' && p.stock <= 5).length;
  const avgPrice = (products.reduce((acc, p: any) => acc + (Number(p.price) || 0), 0) / Math.max(1, products.length));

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

  const confirmAndDelete = async () => {
    const id = confirmDelete.id;
    if (!id) { setConfirmDelete({ isOpen: false }); return; }
    try {
      const res = await fetchWithRefresh(`${API_BASE_URL}/api/admin/product/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error(`Failed to delete: ${res.status}`);
      setConfirmDelete({ isOpen: false });
      await load();
    } catch (err) {
      console.error('delete product error', err);
      setConfirmDelete({ isOpen: false });
      alert('Failed to delete product');
    }
  };

  return (
    <div className="adpr-panel">
      {/* Header Section */}
      <div className="adpr-header">
        <div>
          <h2 style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <MdInventory />
            Products
          </h2>
          <div className="adpr-sub">Manage products, stock and inventory details</div>
        </div>
        <div className="adpr-actions">
          <button className="adpr-btn-small" onClick={() => {
            const rows = products.filter((p: any) => typeof p.stock === 'number' && p.stock <= 5).map((p: any) => ({ id: p._id, name: p.name, stock: p.stock || 0, price: p.price || 0 }));
            if (!rows.length) return alert('No low stock products to export');
            const header = ['id','name','stock','price'];
            const rowStrings = rows.map((r: any) => header.map((h: string) => `"${String((r as any)[h] ?? '').replace(/\"/g,'\"\"')}"`).join(','));
            const csv = [header.join(',')].concat(rowStrings).join('\n'); const blob = new Blob([csv], { type: 'text/csv' }); const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = `low_stock_products.csv`; document.body.appendChild(a); a.click(); document.body.removeChild(a); URL.revokeObjectURL(url);
                  }}>
            <FiDownload />
            Export Low Stock CSV
          </button>
          <button className="adpr-btn-create" onClick={() => setShowCreate(true)}>
            <FiPlus />
            Create Product
          </button>
        </div>
      </div>

      {loading && <div className="adpr-loading">Loading products...</div>}
      {error && <div className="adpr-error">{error}</div>}

      {/* Search and Filters */}
      <div className="adpr-controls-row">
        <div className="adpr-search">
          <FiSearch />
          <input
            placeholder="Search by name or product ID..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <div className="adpr-filters">
          <button 
            className={`adpr-btn-small ${filterLowStock ? 'active' : ''}`}
            onClick={() => setFilterLowStock(!filterLowStock)}
          >
            <MdWarning />
            {filterLowStock ? 'Show All' : 'Low Stock Only'}
          </button>
        </div>
      </div>

      {/* KPI Section */}
      <div className="adpr-kpis">
        <div className="adpr-kpi-card">
          <div className="adpr-kpi-title">Total Products</div>
          <div 
            className="adpr-kpi-value adpr-clickable"
            title={String(totalProducts)}
            onClick={() => setInfoModal({ title: 'Total Products', content: String(totalProducts) })}
          >
            {totalProducts}
          </div>
          <div className="adpr-kpi-sub">All active products</div>
        </div>
        <div 
          className={`adpr-kpi-card clickable ${filterLowStock ? 'active' : ''}`} 
          role="button" 
          tabIndex={0} 
          aria-pressed={filterLowStock} 
          onClick={() => setFilterLowStock(!filterLowStock)} 
          onKeyDown={(e) => { if (e.key === 'Enter') setFilterLowStock(!filterLowStock); }}
        >
          <div className="adpr-kpi-title">Low Stock Alert</div>
          <div 
            className="adpr-kpi-value adpr-clickable"
            title={String(lowStock)}
            onClick={(e) => { e.stopPropagation(); setInfoModal({ title: 'Low Stock Alert', content: String(lowStock) }); }}
          >
            {lowStock}
          </div>
          <div className="adpr-kpi-sub">Products ≤ 5 units</div>
        </div>
        <div className="adpr-kpi-card">
          <div className="adpr-kpi-title">Average Price</div>
          <div 
            className="adpr-kpi-value adpr-clickable"
            title={isNaN(avgPrice) ? '—' : `₱${avgPrice.toFixed(2)}`}
            onClick={() => setInfoModal({ title: 'Average Price', content: isNaN(avgPrice) ? 'No data' : `₱${avgPrice.toFixed(2)}` })}
          >
            {isNaN(avgPrice) ? '—' : `₱${avgPrice.toFixed(2)}`}
          </div>
          <div className="adpr-kpi-sub">Average product price</div>
        </div>
      </div>

      {/* Products Table - Desktop */}
      <div className="adpr-table-container">
        <table className="adpr-admin-table">
          <thead>
            <tr>
              <th>Product</th>
              <th>Category</th>
              <th>Price</th>
              <th>Stock</th>
              <th>Status</th>
              <th className="th-actions">Actions</th>
            </tr>
          </thead>
          <tbody>
            {pageProducts.map((p: any) => (
              <tr key={p._id}>
                <td>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <div className="adpr-td-image">
                      <img src={p.image} alt={p.name} />
                    </div>
                    <div>
                      <div 
                        style={{ fontWeight: 600, color: 'var(--gray-900)', marginBottom: '0.25rem' }}
                        className="adpr-product-name adpr-clickable"
                        title={p.name}
                        onClick={() => setInfoModal({ title: 'Product Name', content: p.name })}
                      >
                        {p.name}
                      </div>
                      <div className="muted" style={{ fontSize: '0.75rem', fontFamily: 'monospace' }}>
                        ID: {p._id}
                      </div>
                    </div>
                  </div>
                </td>
                <td>
                  <span style={{ 
                    padding: '0.25rem 0.75rem', 
                    borderRadius: '9999px', 
                    fontSize: '0.75rem', 
                    fontWeight: '500',
                    background: 'var(--gray-100)',
                    color: 'var(--gray-700)',
                    textTransform: 'capitalize'
                  }}>
                    {p.meta?.category || p.category || 'Uncategorized'}
                  </span>
                </td>
                <td>
                  <div 
                    className="adpr-product-price adpr-clickable"
                    title={formatPrice(p.price)}
                    onClick={() => setInfoModal({ title: 'Product Price', content: formatPrice(p.price) })}
                  >
                    {formatPrice(p.price)}
                  </div>
                </td>
                <td>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <span 
                      style={{ fontWeight: '600', color: 'var(--gray-900)' }}
                      className="adpr-product-stock adpr-clickable"
                      title={p.stock != null ? String(p.stock) : '—'}
                      onClick={() => setInfoModal({ title: 'Stock Count', content: p.stock != null ? String(p.stock) : 'Not set' })}
                    >
                      {p.stock ?? '—'}
                    </span>
                    {typeof p.stock === 'number' && p.stock <= 5 && (
                      <span style={{ 
                        color: 'var(--warning-color)',
                        fontSize: '0.75rem'
                      }}>
                        <MdWarning />
                      </span>
                    )}
                  </div>
                </td>
                <td>
                  <span style={{
                    padding: '0.25rem 0.75rem',
                    borderRadius: '9999px',
                    fontSize: '0.75rem',
                    fontWeight: '500',
                    background: typeof p.stock === 'number' && p.stock <= 5 ? 'var(--warning-light)' : 'var(--success-light)',
                    color: typeof p.stock === 'number' && p.stock <= 5 ? 'var(--warning-color)' : 'var(--success-color)'
                  }}>
                    {typeof p.stock === 'number' && p.stock <= 5 ? 'Low Stock' : 'In Stock'}
                  </span>
                </td>
                <td>
                  <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'center' }}>
                    <button 
                      className="btn-small" 
                      onClick={() => setEditing(p)}
                      style={{ background: 'var(--primary-color)', color: 'var(--white)', border: 'none' }}
                    >
                      <FiEdit />
                      Edit
                    </button>
                    <button 
                      className="btn-small" 
                      onClick={() => setRestockFor(p)}
                      style={{ background: 'var(--gray-100)', color: 'var(--gray-700)', border: '1px solid var(--gray-200)' }}
                    >
                      <FiClipboard />
                      Restock
                    </button>
                    <button 
                      className="btn-danger" 
                      onClick={() => setConfirmDelete({ isOpen: true, id: p._id, name: p.name })}
                    >
                      <FiTrash2 />
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile Product Cards */}
      <div className="adpr-mobile-products-list">
        {pageProducts.map((p: any) => (
          <div key={p._id} className="adpr-mobile-product-card">
            <div className="adpr-mobile-card-header">
              <div className="adpr-mobile-card-image">
                <img src={p.image} alt={p.name} />
              </div>
              <div className="adpr-mobile-card-title-section">
                <div 
                  className="adpr-mobile-card-name adpr-clickable" 
                  title={p.name}
                  onClick={() => setInfoModal({ title: 'Product Name', content: p.name })}
                >
                  {p.name}
                </div>
                <div className="adpr-mobile-card-id">ID: {p._id}</div>
                <div className="adpr-mobile-card-badges">
                  <span className="adpr-mobile-badge adpr-mobile-badge--category">
                    {p.meta?.category || p.category || 'Uncategorized'}
                  </span>
                  <span className={`adpr-mobile-badge adpr-mobile-badge--status ${typeof p.stock === 'number' && p.stock <= 5 ? 'low-stock' : ''}`}>
                    {typeof p.stock === 'number' && p.stock <= 5 ? 'Low Stock' : 'In Stock'}
                  </span>
                </div>
              </div>
            </div>
            <div className="adpr-mobile-card-body">
              <div className="adpr-mobile-info-row">
                <span className="adpr-mobile-info-label">Price</span>
                <span 
                  className="adpr-mobile-info-value adpr-product-price adpr-clickable" 
                  title={formatPrice(p.price)}
                  onClick={() => setInfoModal({ title: 'Product Price', content: formatPrice(p.price) })}
                >
                  {formatPrice(p.price)}
                </span>
              </div>
              <div className="adpr-mobile-info-row">
                <span className="adpr-mobile-info-label">Stock</span>
                <span 
                  className="adpr-mobile-info-value adpr-product-stock adpr-clickable" 
                  title={p.stock != null ? String(p.stock) : '—'}
                  onClick={() => setInfoModal({ title: 'Stock Count', content: p.stock != null ? String(p.stock) : 'Not set' })}
                >
                  {p.stock ?? '—'}
                  {typeof p.stock === 'number' && p.stock <= 5 && <MdWarning />}
                </span>
              </div>
            </div>
            <div className="adpr-mobile-card-footer">
              <button 
                className="btn-small" 
                onClick={() => setEditing(p)}
                style={{ background: 'var(--primary-color)', color: 'var(--white)', border: 'none' }}
              >
                <FiEdit />
                Edit
              </button>
              <button 
                className="btn-small" 
                onClick={() => setRestockFor(p)}
                style={{ background: 'var(--gray-100)', color: 'var(--gray-700)', border: '1px solid var(--gray-200)' }}
              >
                <FiClipboard />
                Restock
              </button>
              <button 
                className="btn-danger" 
                onClick={() => setConfirmDelete({ isOpen: true, id: p._id, name: p.name })}
              >
                <FiTrash2 />
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Pagination */}
      {pageCount > 1 && (
        <div className="adpr-pagination">
          <button
            className="adpr-pagination-btn"
            onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
            disabled={currentPage === 1}
          >
            Previous
          </button>
          <div className="adpr-pagination-info">
            <span className="adpr-pagination-text">Page</span>
            <span className="adpr-pagination-current">{currentPage}</span>
            <span className="adpr-pagination-separator">of</span>
            <span className="adpr-pagination-total">{pageCount}</span>
          </div>
          <button
            className="adpr-pagination-btn"
            onClick={() => setCurrentPage(p => Math.min(pageCount, p + 1))}
            disabled={currentPage === pageCount}
          >
            Next
          </button>
        </div>
      )}

      {/* Modals */}
      {showCreate && (
        <ProductModal
          onClose={() => setShowCreate(false)}
          onSaved={async (savedProduct?: any, closeModal?: boolean) => {
            if (savedProduct) {
              setProducts(prev => [savedProduct, ...prev]);
            } else {
              await load();
            }
            if (closeModal !== false) setShowCreate(false);
          }}
        />
      )}

      {editing && (
        <ProductModal
          product={editing}
          onClose={() => setEditing(null)}
          onSaved={async (savedProduct?: any, closeModal?: boolean) => {
            if (savedProduct) {
              setProducts(prev => prev.map(p => p._id === savedProduct._id ? savedProduct : p));
            } else {
              await load();
            }
            if (closeModal !== false) setEditing(null);
          }}
        />
      )}

      {restockFor && (
        <RestockModal
          product={restockFor}
          onClose={() => setRestockFor(null)}
          onRestocked={async () => { setRestockFor(null); await load(); }}
        />
      )}

      {infoModal && (
        <InfoModal 
          title={infoModal.title}
          content={infoModal.content}
          onClose={() => setInfoModal(null)}
        />
      )}

      {/* Confirm Delete Modal */}
      <ConfirmModal
        isOpen={confirmDelete.isOpen}
        title="Delete product"
        message={`Are you sure you want to delete "${confirmDelete.name || ''}"? This action cannot be undone.`}
        onConfirm={confirmAndDelete}
        onCancel={() => setConfirmDelete({ isOpen: false })}
        icon={<FiTrash2 />}
        confirmText="Delete"
        cancelText="Cancel"
      />
    </div>
  );
};

export default AdminProducts;
