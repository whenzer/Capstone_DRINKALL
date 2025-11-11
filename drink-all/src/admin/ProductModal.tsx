import React, { useState, useEffect } from 'react';
import { FiPackage, FiX, FiImage, FiTag, FiInfo, FiChevronDown, FiChevronUp, FiUploadCloud, FiCopy, FiCheck } from 'react-icons/fi';
import fetchWithRefresh, { API_BASE_URL } from '../utils/apiService';
import '../styles/admin-product-modal.css';

interface Props {
  product?: any | null;
  onClose: () => void;
  onSaved: (p: any) => void;
  onError?: (msg: string) => void;
}

const ProductModal: React.FC<Props> = ({ product, onClose, onSaved, onError }) => {
  const [form, setForm] = useState<any>({ name: '', description: '', price: '', category: '', subcategory: '', collection: '', tags: '', measurement: '', origin: '', stock: '', image: '', isFeatured: false, featuredRank: null });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // Info modal state for clickable fields
  const [infoModal, setInfoModal] = useState<{ title: string; content: string } | null>(null);
  
  // Collapsible sections state
  const [expandedSections, setExpandedSections] = useState({
    basic: true,
    categorization: true,
    featured: true,
    image: true,
  });

  // Copy feedback state
  const [copiedField, setCopiedField] = useState<string | null>(null);

  useEffect(() => {
    if (product) setForm({ 
      ...product, 
      category: product?.meta?.category || product?.category || '',
      subcategory: product?.meta?.subcategory || '',
      collection: product?.meta?.collection || '',
      tags: Array.isArray(product?.meta?.tags) ? (product!.meta!.tags as string[]).join(' ') : '',
      isFeatured: Boolean(product?.isFeatured),
      featuredRank: product?.featuredRank != null ? product.featuredRank : null,
      // store numeric inputs as strings to avoid leading-zero append behavior while editing
      price: product?.price != null ? String(product.price) : '',
      stock: product?.stock != null ? String(product.stock) : ''
    });
    else setForm({ name: '', description: '', price: '', category: '', subcategory: '', collection: '', tags: '', measurement: '', origin: '', stock: '', image: '', isFeatured: false, featuredRank: null });
  }, [product]);

  const toggleSection = (section: keyof typeof expandedSections) => {
    setExpandedSections(prev => ({ ...prev, [section]: !prev[section] }));
  };

  const copyToClipboard = async (text: string, fieldName: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedField(fieldName);
      setTimeout(() => setCopiedField(null), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  const onFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const reader = new FileReader();
    reader.onload = () => setForm((s: any) => ({ ...s, image: reader.result as string }));
    reader.readAsDataURL(f);
  };

  const submit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      if (product?._id) {
        // Send only changed fields to avoid sending unchanged image or other large values
        const payload: Record<string, any> = {};
        const orig = product || {};
        for (const key of Object.keys(form)) {
          const newVal = form[key];
          const oldVal = orig[key];
          // treat numeric fields specially (we store price/stock as strings for editing)
          let changed = false;
          if (['price', 'stock', 'featuredRank'].includes(key)) {
            const newNum = Number(newVal);
            const oldNum = Number(oldVal);
            if (Number.isNaN(newNum) && Number.isNaN(oldNum)) changed = false;
            else changed = newNum !== oldNum;
          } else {
            changed = (typeof newVal === 'number' || typeof newVal === 'boolean') ? newVal !== oldVal : String(newVal || '') !== String(oldVal || '');
          }
          // skip meta-related keys here (handled below)
          if (['category','subcategory','collection','tags'].includes(key)) continue;
          if (changed) {
            // coerce numeric fields to numbers for payload
            if (['price', 'stock', 'featuredRank'].includes(key)) {
              const v = Number(newVal);
              payload[key] = Number.isNaN(v) ? null : v;
            } else {
              payload[key] = newVal;
            }
          }
        }
        // If category changed (consider meta.category), set both meta.category and legacy category
        const newCat = String(form.category || '').trim().toLowerCase();
        const newSub = String(form.subcategory || '').trim();
        const newColl = String(form.collection || '').trim();
        const newTagsArr = String(form.tags || '').trim() ? String(form.tags || '').trim().split(/\s+/).filter(Boolean) : [];
        const oldCat = String(product?.meta?.category || product?.category || '');
        const oldSub = String(product?.meta?.subcategory || '');
        const oldColl = String(product?.meta?.collection || '');
        const oldTagsArr: string[] = Array.isArray(product?.meta?.tags) ? (product!.meta!.tags as string[]) : [];
        const tagsChanged = newTagsArr.join(' ') !== oldTagsArr.join(' ');
        if ((newCat && newCat !== oldCat) || (newSub !== oldSub) || (newColl !== oldColl) || tagsChanged) {
          payload.meta = { ...(product.meta || {}), category: newCat, subcategory: newSub || undefined, collection: newColl || undefined, tags: newTagsArr.length ? newTagsArr : undefined };
          payload.category = newCat;
          delete (payload as any).category; // avoid duplicate handling below when iterating
        }
        // If nothing changed, close modal
        if (Object.keys(payload).length === 0) {
          onClose();
          return;
        }

        const res = await fetchWithRefresh(`${API_BASE_URL}/api/admin/product/update/${product._id}`, {
          method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload)
        });
        if (!res.ok) throw new Error(`Update failed (${res.status})`);
        const data = await res.json();
        onSaved(data.product || form);
      } else {
        const cat = String(form.category || '').trim().toLowerCase();
        const sub = String(form.subcategory || '').trim();
        const coll = String(form.collection || '').trim();
        const tags = String(form.tags || '').trim() ? String(form.tags || '').trim().split(/\s+/).filter(Boolean) : [];
        const createPayload = {
          name: String(form.name || '').trim(),
          description: String(form.description || '').trim(),
          price: Number(form.price) || 0,
          stock: Number.isFinite(Number(form.stock)) ? Number(form.stock) : 0,
          image: form.image,
          measurement: String(form.measurement || '').trim(),
          origin: String(form.origin || ''),
          isFeatured: Boolean(form.isFeatured),
          featuredRank: form.featuredRank != null && !isNaN(Number(form.featuredRank)) ? Number(form.featuredRank) : null,
          meta: { category: cat, subcategory: sub || undefined, collection: coll || undefined, tags: tags.length ? tags : undefined },
          category: cat,
        } as any;
        const res = await fetchWithRefresh(`${API_BASE_URL}/api/admin/createproduct`, {
          method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(createPayload)
        });
        if (!res.ok) throw new Error(`Create failed (${res.status})`);
        const data = await res.json();
        onSaved(data.product || data);
      }
      onClose();
    } catch (err) {
      const msg = (err as Error)?.message || 'Save failed';
      setError(msg);
      if (typeof onError === 'function') {
        try { onError(msg); } catch {}
      }
    } finally { setSaving(false); }
  };

  return (
    <div className="apm-overlay" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="apm-container" role="dialog" aria-modal="true">
        {/* Sticky Header */}
        <div className="apm-header">
          <div className="apm-header-content">
            <div className="apm-header-left">
              <div className="apm-header-icon">
                <FiPackage size={24} />
              </div>
              <div className="apm-header-text">
                <h2 className="apm-title">{product?._id ? 'Edit Product' : 'Create New Product'}</h2>
                {product?._id && (
                  <div className="apm-order-id-container">
                    <span className="apm-order-id" title={product._id}>
                      {product._id}
                    </span>
                    <button 
                      className="apm-copy-btn"
                      onClick={() => copyToClipboard(product._id, 'productId')}
                      title="Copy Product ID"
                      type="button"
                    >
                      {copiedField === 'productId' ? <FiCheck size={14} /> : <FiCopy size={14} />}
                    </button>
                  </div>
                )}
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

          <form onSubmit={submit} id="product-form">
            {/* Basic Information Section */}
            <div className="apm-section">
              <div className="apm-section-header" onClick={() => toggleSection('basic')}>
                <div className="apm-section-title">
                  <FiInfo size={20} />
                  <h3>Basic Information</h3>
                </div>
                <button type="button" className="apm-expand-btn">
                  {expandedSections.basic ? <FiChevronUp size={20} /> : <FiChevronDown size={20} />}
                </button>
              </div>

              {expandedSections.basic && (
                <div className="apm-section-content">
                  <div className="apm-info-grid">
                    <div className="apm-info-item apm-info-item-full">
                      <label className="apm-info-label">Product Name *</label>
                      <div className="apm-info-value-container">
                        <input 
                          className="apm-info-input" 
                          value={form.name} 
                          onChange={(e) => setForm({ ...form, name: e.target.value })} 
                          placeholder="Enter product name"
                          required 
                        />
                      </div>
                    </div>

                    <div className="apm-info-item">
                      <label className="apm-info-label">Price (₱) *</label>
                      <div className="apm-info-value-container">
                        <input
                          className="apm-info-input"
                          type="text"
                          inputMode="decimal"
                          pattern="[0-9]*[.,]?[0-9]*"
                          value={form.price}
                          onChange={(e) => {
                            const input = e.target.value.replace(',', '.');
                            if (input === '' || /^\d*\.?\d{0,2}$/.test(input)) {
                              setForm({ ...form, price: input });
                            }
                          }}
                          onBlur={(e) => {
                            const v = e.target.value.replace(',', '.');
                            if (v === '' || v === '.') return;
                            const num = Math.max(0, Number(v));
                            if (!Number.isNaN(num)) {
                              const fixed = Math.floor(num * 100) / 100;
                              setForm({ ...form, price: String(fixed) });
                            } else {
                              setForm({ ...form, price: '' });
                            }
                          }}
                          placeholder="0.00"
                          required
                        />
                      </div>
                    </div>

                    <div className="apm-info-item">
                      <label className="apm-info-label">Stock Quantity</label>
                      <div className="apm-info-value-container">
                        <input
                          className="apm-info-input"
                          type="text"
                          inputMode="numeric"
                          pattern="[0-9]*"
                          value={form.stock}
                          onChange={(e) => {
                            const input = e.target.value;
                            if (input === '' || /^\d+$/.test(input)) {
                              setForm({ ...form, stock: input });
                            }
                          }}
                          onBlur={(e) => {
                            const v = e.target.value;
                            if (v === '') return; // keep empty if unchanged
                            const num = Math.max(0, parseInt(v, 10) || 0);
                            setForm({ ...form, stock: String(num) });
                          }}
                          placeholder="0"
                        />
                      </div>
                    </div>

                    <div className="apm-info-item apm-info-item-full">
                      <label className="apm-info-label">Description</label>
                      <div className="apm-info-value-container">
                        <textarea 
                          className="apm-info-textarea" 
                          value={form.description} 
                          onChange={(e) => setForm({ ...form, description: e.target.value })} 
                          placeholder="Detailed product description"
                          rows={4}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Categorization Section */}
            <div className="apm-section">
              <div className="apm-section-header" onClick={() => toggleSection('categorization')}>
                <div className="apm-section-title">
                  <FiTag size={20} />
                  <h3>Categorization</h3>
                </div>
                <button type="button" className="apm-expand-btn">
                  {expandedSections.categorization ? <FiChevronUp size={20} /> : <FiChevronDown size={20} />}
                </button>
              </div>

              {expandedSections.categorization && (
                <div className="apm-section-content">
                  <div className="apm-info-grid">
                    <div className="apm-info-item">
                      <label className="apm-info-label">Category</label>
                      <div className="apm-info-value-container">
                        <select 
                          className="apm-info-select" 
                          value={form.category} 
                          onChange={(e) => setForm({ ...form, category: e.target.value })}
                        >
                          <option value="">Select category</option>
                          <option value="Spirits">Spirits</option>
                          <option value="Wine">Wine</option>
                          <option value="Beer">Beer</option>
                          <option value="Non-Alcoholic">Non-Alcoholic</option>
                        </select>
                      </div>
                    </div>

                    <div className="apm-info-item">
                      <label className="apm-info-label">Subcategory</label>
                      <div className="apm-info-value-container">
                        <input 
                          className="apm-info-input"
                          list="admin-modal-subcat" 
                          value={form.subcategory} 
                          onChange={(e) => setForm({ ...form, subcategory: e.target.value })} 
                          placeholder="e.g. Scotch"
                        />
                        <datalist id="admin-modal-subcat">
                          {Array.from(new Set(((window as any).__adprProductsForSub || []) as string[])).map((v: string) => (
                            <option key={v} value={v} />
                          ))}
                        </datalist>
                      </div>
                    </div>

                    <div className="apm-info-item">
                      <label className="apm-info-label">Collection</label>
                      <div className="apm-info-value-container">
                        <input 
                          className="apm-info-input" 
                          value={form.collection} 
                          onChange={(e) => setForm({ ...form, collection: e.target.value })} 
                          placeholder="Optional"
                        />
                      </div>
                    </div>

                    <div className="apm-info-item">
                      <label className="apm-info-label">Origin</label>
                      <div className="apm-info-value-container">
                        <select 
                          className="apm-info-select" 
                          value={form.origin} 
                          onChange={(e) => setForm({ ...form, origin: e.target.value })}
                        >
                          <option value="">Select origin</option>
                          <option value="local">Local</option>
                          <option value="imported">Imported</option>
                        </select>
                      </div>
                    </div>

                    <div className="apm-info-item">
                      <label className="apm-info-label">Measurement</label>
                      <div className="apm-info-value-container">
                        <input 
                          className="apm-info-input" 
                          value={form.measurement} 
                          onChange={(e) => setForm({ ...form, measurement: e.target.value })} 
                          placeholder="e.g. 750ml"
                        />
                      </div>
                    </div>

                    <div className="apm-info-item apm-info-item-full">
                      <label className="apm-info-label">Tags (space-separated)</label>
                      <div className="apm-info-value-container">
                        <input 
                          className="apm-info-input" 
                          value={form.tags} 
                          onChange={(e) => setForm({ ...form, tags: e.target.value })} 
                          placeholder="e.g. crisp dry oak-aged premium"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Featured Section */}
            <div className="apm-section">
              <div className="apm-section-header" onClick={() => toggleSection('featured')}>
                <div className="apm-section-title">
                  <FiPackage size={20} />
                  <h3>Featured Settings</h3>
                </div>
                <button type="button" className="apm-expand-btn">
                  {expandedSections.featured ? <FiChevronUp size={20} /> : <FiChevronDown size={20} />}
                </button>
              </div>

              {expandedSections.featured && (
                <div className="apm-section-content">
                  <div className="apm-info-grid">
                    <div className="apm-info-item apm-info-item-full">
                      <label className="apm-checkbox-label">
                        <input 
                          type="checkbox" 
                          className="apm-checkbox" 
                          checked={form.isFeatured} 
                          onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })} 
                        />
                        <span className="apm-checkbox-text">Mark as Featured Product</span>
                      </label>
                    </div>

                    {form.isFeatured && (
                      <div className="apm-info-item">
                        <label className="apm-info-label">Featured Rank (optional)</label>
                        <div className="apm-info-value-container">
                          <input
                            className="apm-info-input"
                            type="text"
                            inputMode="numeric"
                            pattern="[0-9]*"
                            value={form.featuredRank ?? ''}
                            onChange={(e) => {
                              const input = e.target.value;
                              if (input === '' || /^\d+$/.test(input)) {
                                setForm({ ...form, featuredRank: input });
                              }
                            }}
                            onBlur={(e) => {
                              const v = e.target.value;
                              if (v === '') return; // keep empty
                              const num = Math.max(0, parseInt(v, 10) || 0);
                              setForm({ ...form, featuredRank: String(num) });
                            }}
                            placeholder="Lower ranks appear first"
                          />
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Image Section */}
            <div className="apm-section">
              <div className="apm-section-header" onClick={() => toggleSection('image')}>
                <div className="apm-section-title">
                  <FiImage size={20} />
                  <h3>Product Image</h3>
                </div>
                <button type="button" className="apm-expand-btn">
                  {expandedSections.image ? <FiChevronUp size={20} /> : <FiChevronDown size={20} />}
                </button>
              </div>

              {expandedSections.image && (
                <div className="apm-section-content">
                  <div className="apm-image-upload-container">
                    <input 
                      type="file" 
                      accept="image/*" 
                      onChange={onFile} 
                      className="apm-file-input"
                      id="apm-image-upload"
                    />
                    <label htmlFor="apm-image-upload" className="apm-file-label">
                      <FiUploadCloud size={32} />
                      <span className="apm-file-label-text">Click to upload image</span>
                      <span className="apm-file-label-hint">PNG, JPG up to 10MB</span>
                    </label>
                    {form.image && (
                      <div 
                        className="apm-image-preview apm-clickable"
                        onClick={() => setInfoModal({ title: 'Product Image', content: form.image })}
                        title="Click to enlarge"
                      >
                        <img src={form.image} alt="Product preview" className="apm-preview-image" />
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </form>
        </div>

        {/* Sticky Footer */}
        <div className="apm-footer">
          <button type="button" className="apm-btn apm-btn-ghost" onClick={onClose} disabled={saving}>
            Close
          </button>
          <button 
            type="submit" 
            form="product-form"
            className="apm-btn apm-btn-primary" 
            disabled={saving}
          >
            {saving ? (
              <>
                <span className="apm-spinner"></span>
                Saving...
              </>
            ) : (
              <>
                <FiPackage size={16} />
                {product?._id ? 'Update Product' : 'Create Product'}
              </>
            )}
          </button>
        </div>

        {/* Info Modal */}
        {infoModal && (
          <InfoModal 
            title={infoModal.title} 
            content={infoModal.content} 
            onClose={() => setInfoModal(null)} 
          />
        )}
      </div>
    </div>
  );
};

// Info Modal Component (same as in AdminOrderModal)
interface InfoModalProps {
  title: string;
  content: string;
  onClose: () => void;
}

const InfoModal: React.FC<InfoModalProps> = ({ title, content, onClose }) => {
  // Check if content is an image URL
  const isImage = content.startsWith('http') || content.startsWith('data:image') || (
    content.match(/\.(jpg|jpeg|png|gif|webp|bmp)$/i)
  );

  return (
    <div className="apm-info-overlay" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className={`apm-info-card ${isImage ? 'apm-info-card-image' : ''}`} role="dialog" aria-modal="true">
        <div className="apm-info-header">
          <div className="apm-info-icon">
            <FiInfo size={24} />
          </div>
          <h3 className="apm-info-title">{title}</h3>
        </div>
        <div className="apm-info-body">
          {isImage ? (
            <img src={content} alt={title} className="apm-info-image" />
          ) : (
            <p className="apm-info-content">{content}</p>
          )}
        </div>
        <div className="apm-info-footer">
          <button className="apm-info-btn" onClick={onClose}>
            Got it
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductModal;
