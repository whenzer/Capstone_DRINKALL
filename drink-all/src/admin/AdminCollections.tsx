import React, { useEffect, useState } from 'react';
import fetchWithRefresh, { API_BASE_URL } from '../utils/apiService';
import { FiX, FiPackage } from 'react-icons/fi';
import { normalizeProduct } from '../types/product';
import { useLocation, useParams } from 'react-router-dom';

// Keep legacy styles for table/mobile list while we transition, and include new luxury redesign
import '../styles/admin-products.css';
import '../styles/admin-products-mobile.css';
import '../styles/admin-products-redesign.css';
import { 
  MdInventory
} from 'react-icons/md';
import { 
  FiSearch, 
  FiPlus, 
  FiEdit, 
  FiTrash2, 
  FiInfo
} from 'react-icons/fi';
import CollectionModal from './CollectionModal';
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

const AdminCollections: React.FC = () => {
  const [collections, setCollections] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editing, setEditing] = useState<any | null>(null);
  const [showCreate, setShowCreate] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState<{ isOpen: boolean; id?: string; name?: string }>({ isOpen: false });
  const [searchQuery, setSearchQuery] = useState('');
  const [infoModal, setInfoModal] = useState<{ title: string; content: string } | null>(null);
  const [itemsModal, setItemsModal] = useState<{ isOpen: boolean; collection?: any }>({ isOpen: false });
  const location = useLocation();
  const params = useParams();

  // Helper: sort collections by createdAt (newest first)
  const sortCollectionsByDate = (list: any[] | undefined | null) => {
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
      const res = await fetchWithRefresh(`${API_BASE_URL}/landing/collections`, { method: 'GET' });
      if (!res.ok) throw new Error(`Failed to load collections: ${res.status}`);
      const data = await res.json();
      const rawList = Array.isArray(data) ? data : [];
      const norm = rawList.map((c: any) => ({
        ...c,
        items: Array.isArray(c.items) ? c.items.map((p: any) => normalizeProduct(p)) : []
      }));
      const sorted = sortCollectionsByDate(norm);
      setCollections(sorted);
    } catch (err: any) {
      console.error('load collections error', err);
      setError(err?.message || 'Failed to load collections');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, [params.id]);

  useEffect(() => {
    if ((location.state as any)?.openCollectionId && collections.length) {
      const openId = (location.state as any).openCollectionId;
      const c = collections.find((x: any) => String(x._id) === String(openId));
      if (c) setEditing(c);
    }
  }, [location.state, collections]);

  useEffect(() => { setCurrentPage(1); }, [searchQuery, collections]);



  const [currentPage, setCurrentPage] = useState(1);
  const ITEMS_PER_PAGE = 10;
  const filteredCollections = collections.filter((c: any) => {
    if (!searchQuery) return true;
    const q = String(searchQuery).trim().toLowerCase();
    return (
      String(c.title || '').toLowerCase().includes(q) ||
      String(c._id || '').toLowerCase().includes(q)
    );
  });
  const pageCount = Math.ceil(filteredCollections.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const pageCollections = pageCount > 1 ? filteredCollections.slice(startIndex, startIndex + ITEMS_PER_PAGE) : filteredCollections;

  const confirmAndDelete = async () => {
    const id = confirmDelete.id;
    if (!id) { setConfirmDelete({ isOpen: false }); return; }
    try {
      const res = await fetchWithRefresh(`${API_BASE_URL}/api/admin/collections/delete/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error(`Failed to delete: ${res.status}`);
      setConfirmDelete({ isOpen: false });
      await load();
    } catch (err) {
      console.error('delete collection error', err);
      setConfirmDelete({ isOpen: false });
      alert('Failed to delete collection');
    }
  };

  return (
    <div className="adpr-panel">
      {/* Header Section */}
      <div className="adpr-header">
        <div>
          <h2 style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <MdInventory />
            Collections
          </h2>
          <div className="adpr-sub">Manage collections, display images and product groupings</div>
        </div>
        <div className="adpr-actions">
          <button className="adpr-btn-create" onClick={() => setShowCreate(true)}>
            <FiPlus />
            Create Collection
          </button>
        </div>
      </div>

      {loading && <div className="adpr-loading">Loading collections...</div>}
      {error && <div className="adpr-error">{error}</div>}

      {/* Search and Filters */}
      <div className="adpr-controls-row">
        <div className="adpr-search">
          <FiSearch />
          <input
            placeholder="Search by title or collection ID..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      {/* Collections Table - Desktop */}
      <div className="adpr-table-container">
        <table className="adpr-admin-table">
          <thead>
            <tr>
              <th>Collection</th>
              <th>Description</th>
              <th>Button Text</th>
              <th>Items</th>
              <th className="th-actions">Actions</th>
            </tr>
          </thead>
          <tbody>
            {pageCollections.map((c: any) => (
              <tr key={c._id}>
                <td>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <div className="adpr-td-image">
                      <img src={c.displayImage} alt={c.title} />
                    </div>
                    <div>
                      <div 
                        style={{ fontWeight: 600, color: 'var(--gray-900)', marginBottom: '0.25rem' }}
                        className="adpr-product-name adpr-clickable"
                        title={c.title}
                        onClick={() => setInfoModal({ title: 'Collection Title', content: c.title })}
                      >
                        {c.title}
                      </div>
                      <div className="muted" style={{ fontSize: '0.75rem', fontFamily: 'monospace' }}>
                        ID: {c._id}
                      </div>
                    </div>
                  </div>
                </td>
                <td>
                  <div 
                    className="adpr-product-name adpr-clickable"
                    title={c.description}
                    onClick={() => setInfoModal({ title: 'Description', content: c.description })}
                  >
                    {c.description?.length > 50 ? `${c.description.slice(0, 50)}...` : c.description}
                  </div>
                </td>
                <td>
                  <span style={{ 
                    padding: '0.25rem 0.75rem', 
                    borderRadius: '9999px', 
                    fontSize: '0.75rem', 
                    fontWeight: '500',
                    background: 'var(--gray-100)',
                    color: 'var(--gray-700)'
                  }}>
                    {c.buttonText || 'Explore'}
                  </span>
                </td>
                <td>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <span 
                      style={{ fontWeight: '600', color: 'var(--gray-900)' }}
                      className="adpr-product-stock adpr-clickable"
                      title={String(c.items?.length || 0)}
                      onClick={() => setInfoModal({ title: 'Items Count', content: String(c.items?.length || 0) })}
                    >
                      {c.items?.length || 0}
                    </span>
                  </div>
                </td>
                <td>
                  <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'center' }}>
                    <button 
                      className="btn-small" 
                      onClick={() => setEditing(c)}
                      style={{ background: 'var(--primary-color)', color: 'var(--white)', border: 'none' }}
                    >
                      <FiEdit />
                      Edit
                    </button>
                    <button 
                      className="btn-small" 
                      onClick={() => setItemsModal({ isOpen: true, collection: c })}
                      style={{ background: 'var(--gray-100)', color: 'var(--gray-700)', border: '1px solid var(--gray-200)' }}
                    >
                      <FiPackage />
                      Items
                    </button>
                    <button 
                      className="btn-danger" 
                      onClick={() => setConfirmDelete({ isOpen: true, id: c._id, name: c.title })}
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

      {/* Mobile Collection Cards */}
      <div className="adpr-mobile-products-list">
        {pageCollections.map((c: any) => (
          <div key={c._id} className="adpr-mobile-product-card">
            <div className="adpr-mobile-card-header">
              <div className="adpr-mobile-card-image">
                <img src={c.displayImage} alt={c.title} />
              </div>
              <div className="adpr-mobile-card-title-section">
                <div 
                  className="adpr-mobile-card-name adpr-clickable" 
                  title={c.title}
                  onClick={() => setInfoModal({ title: 'Collection Title', content: c.title })}
                >
                  {c.title}
                </div>
                <div className="adpr-mobile-card-id">ID: {c._id}</div>
                <div className="adpr-mobile-card-badges">
                  <span className="adpr-mobile-badge adpr-mobile-badge--category">
                    {c.buttonText || 'Explore'}
                  </span>
                </div>
              </div>
            </div>
            <div className="adpr-mobile-card-body">
              <div className="adpr-mobile-info-row">
                <span className="adpr-mobile-info-label">Description</span>
                <span 
                  className="adpr-mobile-info-value adpr-clickable" 
                  title={c.description}
                  onClick={() => setInfoModal({ title: 'Description', content: c.description })}
                >
                  {c.description?.length > 50 ? `${c.description.slice(0, 50)}...` : c.description}
                </span>
              </div>
              <div className="adpr-mobile-info-row">
                <span className="adpr-mobile-info-label">Items</span>
                <span 
                  className="adpr-mobile-info-value adpr-clickable" 
                  title={String(c.items?.length || 0)}
                  onClick={() => setInfoModal({ title: 'Items Count', content: String(c.items?.length || 0) })}
                >
                  {c.items?.length || 0}
                </span>
              </div>
            </div>
            <div className="adpr-mobile-card-footer">
              <button 
                className="btn-small" 
                onClick={() => setEditing(c)}
                style={{ background: 'var(--primary-color)', color: 'var(--white)', border: 'none' }}
              >
                <FiEdit />
                Edit
              </button>
              <button 
                className="btn-small" 
                onClick={() => setItemsModal({ isOpen: true, collection: c })}
                style={{ background: 'var(--gray-100)', color: 'var(--gray-700)', border: '1px solid var(--gray-200)' }}
              >
                <FiPackage />
                Items
              </button>
              <button 
                className="btn-danger" 
                onClick={() => setConfirmDelete({ isOpen: true, id: c._id, name: c.title })}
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
        <CollectionModal
          onClose={() => setShowCreate(false)}
          onSaved={async (savedCollection?: any, closeModal?: boolean) => {
            if (savedCollection) {
              setCollections(prev => [savedCollection, ...prev]);
            } else {
              await load();
            }
            if (closeModal !== false) setShowCreate(false);
          }}
        />
      )}

      {editing && (
        <CollectionModal
          collection={editing}
          onClose={() => setEditing(null)}
          onSaved={async (savedCollection?: any, closeModal?: boolean) => {
            if (savedCollection) {
              setCollections(prev => prev.map(c => c._id === savedCollection._id ? savedCollection : c));
              if (closeModal === false) {
                setEditing(savedCollection); // Update the editing state so the modal shows updated data
              }
            } else {
              await load();
            }
            if (closeModal !== false) setEditing(null);
          }}
        />
      )}

      {infoModal && (
        <InfoModal 
          title={infoModal.title}
          content={infoModal.content}
          onClose={() => setInfoModal(null)}
        />
      )}

      {/* Items Modal */}
      <ItemsModal
        isOpen={itemsModal.isOpen}
        collection={itemsModal.collection}
        onClose={() => setItemsModal({ isOpen: false })}
        onSaved={(savedCollection, closeModal) => {
          if (savedCollection) {
            setCollections(prev => prev.map(c => c._id === savedCollection._id ? savedCollection : c));
            setItemsModal({ isOpen: !closeModal, collection: closeModal ? undefined : savedCollection });
          }
        }}
      />

      {/* Confirm Delete Modal */}
      <ConfirmModal
        isOpen={confirmDelete.isOpen}
        title="Delete collection"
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

// Items Modal Component
interface ItemsModalProps {
  isOpen: boolean;
  collection?: any;
  onClose: () => void;
  onSaved: (c: any, closeModal?: boolean) => void;
}

const ItemsModal: React.FC<ItemsModalProps> = ({ isOpen, collection, onClose, onSaved }) => {
  // Items management states
  const [allProducts, setAllProducts] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [addingItem, setAddingItem] = useState(false);
  const [removingItem, setRemovingItem] = useState<string | null>(null);

  // Load products on mount
  useEffect(() => {
    const loadProducts = async () => {
      try {
        const res = await fetchWithRefresh(`${API_BASE_URL}/shop/products`, { method: 'GET' });
        if (res.ok) {
          const data = await res.json();
          const products = Array.isArray(data?.data) ? data.data : [];
          setAllProducts(products.map((p: any) => normalizeProduct(p)));
        }
      } catch (err) {
        console.error('Failed to load products:', err);
      }
    };
    if (isOpen) {
      loadProducts();
    }
  }, [isOpen]);

  const addItemToCollection = async (productId: string) => {
    if (!collection?._id) return;
    setAddingItem(true);
    try {
      const res = await fetchWithRefresh(`${API_BASE_URL}/api/admin/collections/${collection._id}/add-item`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ itemId: productId })
      });
      if (res.ok) {
        // Optimistically add the product to the collection
        const productToAdd = allProducts.find(p => p._id === productId);
        if (productToAdd) {
          const updatedItems = [...(collection.items || []), productToAdd];
          onSaved({ ...collection, items: updatedItems }, false);
        } else {
          // Fallback to server response
          const data = await res.json();
          onSaved(data, false);
        }
      } else {
        console.error('Failed to add item');
      }
    } catch (err) {
      console.error('Failed to add item');
    } finally {
      setAddingItem(false);
    }
  };

  const removeItemFromCollection = async (productId: string) => {
    if (!collection?._id) return;
    setRemovingItem(productId);
    try {
      const res = await fetchWithRefresh(`${API_BASE_URL}/api/admin/collections/${collection._id}/remove-item`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ itemId: productId })
      });
      if (res.ok) {
        const updatedItems = (collection.items || []).filter((p: any) => p._id !== productId);
        onSaved({ ...collection, items: updatedItems }, false);
      } else {
        console.error('Failed to remove item');
      }
    } catch (err) {
      console.error('Failed to remove item');
    } finally {
      setRemovingItem(null);
    }
  };

  const filteredProducts = allProducts.filter(p =>
    !collection?.items?.some((ci: any) => ci._id === p._id) &&
    (p.name.toLowerCase().includes(searchQuery.toLowerCase()) || p._id.includes(searchQuery))
  );

  if (!isOpen || !collection) return null;

  return (
    <div className="apm-overlay" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="apm-container" role="dialog" aria-modal="true" style={{ maxWidth: '800px' }}>
        {/* Sticky Header */}
        <div className="apm-header">
          <div className="apm-header-content">
            <div className="apm-header-left">
              <div className="apm-header-icon">
                <FiPackage size={24} />
              </div>
              <div className="apm-header-text">
                <h2 className="apm-title">Collection Items</h2>
                <div className="apm-order-id-container">
                  <span className="apm-order-id" title={collection._id}>
                    {collection.title}
                  </span>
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
          {/* Add Items */}
          <div className="apm-info-item apm-info-item-full">
            <label className="apm-info-label">Add Products</label>
            <div className="apm-info-value-container">
              <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                <div style={{ flex: 1, position: 'relative' }}>
                  <FiSearch style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-light)' }} />
                  <input
                    type="text"
                    className="apm-info-input"
                    style={{ paddingLeft: '2.5rem' }}
                    placeholder="Search products to add..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
              </div>
              {filteredProducts.length > 0 && (
                <div style={{ maxHeight: '200px', overflowY: 'auto', border: '1px solid var(--border)', borderRadius: '4px', marginTop: '0.5rem' }}>
                  {filteredProducts.slice(0, 10).map(p => (
                    <div key={p._id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.5rem', borderBottom: '1px solid var(--border)' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <img src={p.image} alt={p.name} style={{ width: '32px', height: '32px', objectFit: 'cover', borderRadius: '4px' }} />
                        <span>{p.name}</span>
                      </div>
                      <button
                        type="button"
                        className="apm-btn apm-btn-small"
                        onClick={() => addItemToCollection(p._id)}
                        disabled={addingItem}
                      >
                        {addingItem ? <span className="apm-spinner"></span> : <FiPlus size={16} />}
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Current Items */}
          <div className="apm-info-item apm-info-item-full">
            <label className="apm-info-label">Current Items ({collection.items?.length || 0})</label>
            <div className="apm-info-value-container">
              {collection.items?.length > 0 ? (
                <div style={{ maxHeight: '400px', overflowY: 'auto' }}>
                  {collection.items.map((p: any) => (
                    <div key={p._id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.75rem', border: '1px solid var(--border)', borderRadius: '8px', marginBottom: '0.5rem', background: 'var(--white)' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        <img src={p.image} alt={p.name} style={{ width: '48px', height: '48px', objectFit: 'cover', borderRadius: '6px' }} />
                        <div>
                          <div style={{ fontWeight: '600', color: 'var(--gray-900)', marginBottom: '0.25rem' }}>{p.name}</div>
                          <div style={{ fontSize: '0.875rem', color: 'var(--gray-600)' }}>₱{p.price}</div>
                          <div style={{ fontSize: '0.75rem', color: 'var(--gray-500)', fontFamily: 'monospace' }}>ID: {p._id}</div>
                        </div>
                      </div>
                      <button
                        type="button"
                        className="apm-btn apm-btn-danger apm-btn-small"
                        onClick={() => removeItemFromCollection(p._id)}
                        disabled={removingItem === p._id}
                      >
                        {removingItem === p._id ? <span className="apm-spinner"></span> : <FiTrash2 size={16} />}
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-light)', background: 'var(--gray-50)', borderRadius: '8px' }}>
                  No items in this collection yet.
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Sticky Footer */}
        <div className="apm-footer">
          <button type="button" className="apm-btn apm-btn-ghost" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default AdminCollections;