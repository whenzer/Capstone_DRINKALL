import React, { useEffect, useState } from 'react';
import fetchWithRefresh, { API_BASE_URL } from '../utils/apiService';
import { useLocation, useParams } from 'react-router-dom';
import '../styles/admin-controls.css';
import '../styles/ProductForm.css';
import { CiBeerMugFull } from 'react-icons/ci';
import { BiSolidFileExport } from 'react-icons/bi';
import { RxCross2 } from 'react-icons/rx';
import { FiSearch, FiPlus, FiEdit, FiTrash2, FiEye, FiUploadCloud } from 'react-icons/fi';

interface ProductModalProps {
  product?: any | null;
  onClose: () => void;
  onSaved?: (product: any) => void;
}

const ProductModal: React.FC<ProductModalProps> = ({ product = null, onClose, onSaved }) => {
  const [name, setName] = useState(product?.name || '');
  const [price, setPrice] = useState<string>(product?.price ? String(product.price) : '');
  const [stock, setStock] = useState<string>(product?.stock != null ? String(product.stock) : '');
  const [category, setCategory] = useState(product?.category || '');
  const [description, setDescription] = useState(product?.description || '');
  const [image, setImage] = useState(product?.image || '');
  const [fileName, setFileName] = useState<string | null>(null);
  const [fileSizeBytes, setFileSizeBytes] = useState<number | null>(null);
  const [measurement, setMeasurement] = useState(product?.measurement || '');
  const [origin, setOrigin] = useState(product?.origin || 'local');
  const [saving, setSaving] = useState(false);
  const [compressing, setCompressing] = useState(false);
  const [compressError, setCompressError] = useState<string | null>(null);
  const [bgError, setBgError] = useState<string | null>(null);
  const [bgLoading, setBgLoading] = useState<boolean>(false);
  const [fineEdges, setFineEdges] = useState<boolean>(false);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);

  useEffect(() => {
    setName(product?.name || '');
    setPrice(product?.price != null ? String(product.price) : '');
    setStock(product?.stock != null ? String(product.stock) : '');
    setCategory(product?.category || '');
    setDescription(product?.description || '');
    setImage(product?.image || '');
    setFileName(null);
    setFileSizeBytes(null);
    setMeasurement(product?.measurement || '');
    setOrigin(product?.origin || 'local');
  }, [product]);

  const MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // 5 MB

  const fileToDataUrl = (file: File) => new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = (e) => reject(e);
    reader.readAsDataURL(file);
  });

  async function compressImageFile(file: File, maxBytes: number): Promise<string> {
    if (file.size <= maxBytes) return fileToDataUrl(file);

    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const url = URL.createObjectURL(file);
      const i = new Image();
      i.crossOrigin = 'Anonymous';
      i.onload = () => { URL.revokeObjectURL(url); resolve(i); };
      i.onerror = () => { URL.revokeObjectURL(url); reject(new Error('Failed to load image for compression')); };
      i.src = url;
    });

    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d')!;
    const origW = img.naturalWidth;
    const origH = img.naturalHeight;

    let lastDataUrl = '';
    for (let scale = 1; scale >= 0.1; scale *= 0.85) {
      const w = Math.max(1, Math.round(origW * scale));
      const h = Math.max(1, Math.round(origH * scale));
      canvas.width = w;
      canvas.height = h;
      ctx.clearRect(0, 0, w, h);
      ctx.drawImage(img, 0, 0, w, h);

      for (let q = 0.92; q >= 0.5; q -= 0.07) {
        const dataUrl = canvas.toDataURL('image/jpeg', q);
        lastDataUrl = dataUrl;
        const b64 = dataUrl.split(',')[1] || '';
        const approxBytes = Math.ceil((b64.length * 3) / 4);
        if (approxBytes <= maxBytes) return dataUrl;
      }
    }

    return lastDataUrl || await fileToDataUrl(file);
  }

  const submit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setFormErrors({});
    setSubmitError(null);

    const errs: Record<string, string> = {};
    if (!name.trim()) errs.name = 'Name is required.';
    if (price && isNaN(Number(price))) errs.price = 'Price must be a number.';
    if (stock && !/^-?\d+$/.test(stock)) errs.stock = 'Stock must be an integer.';
    if (!category.trim()) errs.category = 'Category is required.';
    if (!measurement.trim()) errs.measurement = 'Measurement is required.';
    if (!description.trim()) errs.description = 'Description is required.';
  if (!product && (!image || (!image.startsWith('data:image/') && !/^https?:\/\/res\.cloudinary\.com\//i.test(image)))) errs.image = 'Image is required for new products.';

    if (Object.keys(errs).length) { setFormErrors(errs); return; }

    setSaving(true);
    try {
  const imageToSend = image.trim();

      if (!product) {
        const payload: any = {
          name: name.trim(),
          price: Number(price) || 0,
          stock: (stock === '' ? 0 : Number(stock)),
          category: category.trim(),
          description: description.trim(),
          image: imageToSend,
          measurement: measurement.trim(),
          origin: origin,
        };

        const res = await fetchWithRefresh(`${API_BASE_URL}/api/admin/createproduct`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data?.message || `Create failed (${res.status})`);
        if (onSaved) onSaved(data?.product || payload);
      } else {
        const updatePayload: any = {};
        if (name.trim() !== (product.name || '')) updatePayload.name = name.trim();
        const prodPrice = typeof product.price !== 'undefined' && product.price !== null ? String(product.price) : '';
        if (price !== prodPrice) updatePayload.price = price === '' ? 0 : Number(price);
        const prodStock = typeof product.stock !== 'undefined' && product.stock !== null ? String(product.stock) : '';
        if (stock !== prodStock) updatePayload.stock = stock === '' ? 0 : Number(stock);
        if (category.trim() !== (product.category || '')) updatePayload.category = category.trim();
        if (description.trim() !== (product.description || '')) updatePayload.description = description.trim();
        if (measurement.trim() !== (product.measurement || '')) updatePayload.measurement = measurement.trim();
        if (origin !== (product.origin || 'local')) updatePayload.origin = origin;
        if (fileName) { updatePayload.image = imageToSend; }
        if (Object.keys(updatePayload).length === 0) { onClose(); return; }

        const res = await fetchWithRefresh(`${API_BASE_URL}/api/admin/product/update/${product._id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(updatePayload) });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data?.message || `Update failed (${res.status})`);
        if (onSaved) onSaved(data?.product || Object.assign({}, product, updatePayload));
      }
      onClose();
    } catch (err) {
      const m = (err as Error).message || 'Save failed';
      setSubmitError(m);
    } finally { setSaving(false); }
  };

  return (
    <div className="pf-modal-overlay" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="pf-modal-card" role="dialog" aria-modal="true">
        <div className="pf-modal-header">
          <h3 className="pf-modal-title">{product ? 'Edit Product' : 'Create Product'}</h3>
          <button type="button" className="pf-modal-close" aria-label="Close" onClick={onClose}>
            <RxCross2 size={18} />
          </button>
        </div>
        <form onSubmit={submit} className="pf-form">
          {submitError && <div className="pf-form-error" role="alert">{submitError}</div>}

          <div className="pf-section">
            <div className="pf-section-title">Basic Info</div>
            <div className="pf-form-grid">
              <div className="pf-form-control">
                <label className="pf-label">Name</label>
                <input className="pf-input" type="text" placeholder="Product Name" value={name} onChange={(e) => setName(e.target.value)} />
                {formErrors.name && <div className="pf-form-error">{formErrors.name}</div>}
              </div>
              <div className="pf-form-control">
                <label className="pf-label">Price (PHP)</label>
                <div className="pf-input-prefix-wrapper">
                  <span className="pf-input-prefix">₱</span>
                  <input className="pf-input pf-input--with-prefix" type="number" step="0.01" min="0" value={price} onChange={(e) => setPrice(e.target.value)} placeholder="0.00" />
                </div>
                {formErrors.price && <div className="pf-form-error">{formErrors.price}</div>}
              </div>
              <div className="pf-form-control">
                <label className="pf-label">Category</label>
                <select className="pf-select" value={category} onChange={(e) => setCategory(e.target.value)}>
                  <option value="">Choose category</option>
                  <option value="beer">beer</option>
                  <option value="wine">wine</option>
                  <option value="spirits">spirits</option>
                  <option value="non-alcoholic">non-alcoholic</option>
                </select>
                {formErrors.category && <div className="pf-form-error">{formErrors.category}</div>}
              </div>
              <div className="pf-form-control">
                <label className="pf-label">Stock</label>
                <input className="pf-input" type="number" min="0" step="1" value={stock} onChange={(e) => setStock(e.target.value)} placeholder="Leave blank for unset" />
                {formErrors.stock && <div className="pf-form-error">{formErrors.stock}</div>}
              </div>
            </div>
          </div>

          <div className="pf-section">
            <div className="pf-section-title">Details</div>
            <div className="pf-form-grid">
              <div className="pf-form-control">
                <label className="pf-label">Measurement</label>
                <input className="pf-input" type="text" value={measurement} onChange={(e) => setMeasurement(e.target.value)} placeholder="e.g. 330ml, 750ml" />
                {formErrors.measurement && <div className="pf-form-error">{formErrors.measurement}</div>}
              </div>
              <div className="pf-form-control">
                <label className="pf-label">Origin</label>
                <select className="pf-select" value={origin} onChange={(e) => setOrigin(e.target.value)}>
                  <option value="local">local</option>
                  <option value="imported">imported</option>
                </select>
              </div>
              <div className="pf-form-control pf-form-control--full">
                <label className="pf-label">Description</label>
                <textarea className="pf-textarea" value={description} onChange={(e) => setDescription(e.target.value)} rows={4} />
                {formErrors.description && <div className="pf-form-error">{formErrors.description}</div>}
              </div>
            </div>
          </div>

          <div className="pf-section">
            <div className="pf-section-title">Media</div>
            <div className="pf-form-grid">
              <div className="pf-form-control pf-form-control--full">
                <label className="pf-label">Image (upload required)</label>
                <div className="pf-image-upload">
                  <div>
                    <input id="pf-image-input" type="file" accept="image/*" hidden onChange={async (ev) => {
                      const f = (ev.target as HTMLInputElement).files && (ev.target as HTMLInputElement).files![0];
                      if (!f) return;
                      setFileName(f.name);
                      setFileSizeBytes(f.size);
                      try {
                        setCompressError(null);
                        if (f.size > MAX_UPLOAD_BYTES) {
                          setCompressing(true);
                          const compressed = await compressImageFile(f, MAX_UPLOAD_BYTES);
                          setImage(compressed);
                          setCompressing(false);
                        } else {
                          const data = await fileToDataUrl(f);
                          setImage(data);
                        }
                      } catch (err) {
                        setCompressing(false);
                        setCompressError('Failed to process image file. Please try a different file.');
                      }
                    }} />
                    <label htmlFor="pf-image-input" className="pf-upload-box" role="button">
                      <FiUploadCloud size={20} />
                      <div>
                        <div className="pf-upload-title">{image ? 'Click to change image' : 'Click to upload'}</div>
                        <div className="pf-upload-hint">PNG, JPG up to 5MB</div>
                      </div>
                    </label>
                    {fileName && (
                      <div className="pf-file-meta">
                        <span>{fileName} {fileSizeBytes ? `· ${(fileSizeBytes/1024).toFixed(1)} KB` : ''}</span>
                        {compressing && <span className="pf-spinner-small" aria-hidden="true" />}
                      </div>
                    )}
                    {fileSizeBytes && fileSizeBytes > 1024 * 500 && <div className="pf-file-warning">File may be large — consider optimizing images for web (≤ 500KB).</div>}
                    {compressError && <div className="pf-form-error" role="alert">{compressError}</div>}
                    {bgError && <div className="pf-form-error" role="alert">{bgError}</div>}
                    {formErrors.image && <div className="pf-form-error">{formErrors.image}</div>}
                  </div>
                  <div>
                    {image ? (
                      <div className="pf-image-preview-wrap">
                        <img
                          src={image}
                          alt="preview"
                          className="pf-image-preview"
                          onLoad={() => { setBgError(null); }}
                          onError={() => {
                            setBgError('Preview not ready yet. If you just removed the background, wait a few seconds and try again.');
                          }}
                        />
                      </div>
                    ) : (
                      <div className="pf-upload-hint">No image selected</div>
                    )}
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 8 }}>
                  <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    <input type="checkbox" checked={fineEdges} onChange={(e) => setFineEdges(e.target.checked)} />
                    <span>Preserve fine edges</span>
                  </label>
                  <button type="button" className="btn-small" disabled={!image || bgLoading} onClick={async () => {
                    setBgError(null);
                    if (!image) return;
                    try {
                      setBgLoading(true);
                      const res = await fetchWithRefresh(`${API_BASE_URL}/api/admin/remove-background`, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ image, fineEdges })
                      });
                      const data = await res.json().catch(() => ({}));
                      if (!res.ok || !data?.success) throw new Error(data?.message || `Background removal failed (${res.status})`);
                      if (typeof data?.url === 'string') {
                        setImage(data.url);
                        setFileName((prev) => prev || 'cloudinary-url');
                      } else {
                        throw new Error('Invalid response from background removal');
                      }
                    } catch (err: any) {
                      const msg = err?.message || 'Background removal failed. Please try again.';
                      setBgError(msg);
                    } finally {
                      setBgLoading(false);
                    }
                  }}>
                    {bgLoading ? 'Removing…' : 'Remove background'}
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className="pf-modal-footer">
            <button type="button" className="button-ghost" onClick={onClose} disabled={saving}>Cancel</button>
            <button type="submit" className="btn-primary" disabled={saving}>
              {saving ? 'Saving…' : (product ? 'Save changes' : (<span style={{display:'inline-flex', alignItems:'center', gap: 6}}><FiPlus /><span>Create product</span></span>))}
            </button>
          </div>
        </form>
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

  useEffect(() => { load(); }, [params.id]);

  useEffect(() => {
    if ((location.state as any)?.openProductId && products.length) {
      const openId = (location.state as any).openProductId;
      const p = products.find((x:any) => String(x._id) === String(openId));
      if (p) setEditing(p);
    }
  }, [location.state, products]);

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
        <ProductModal onClose={() => { setShowCreate(false); }} onSaved={async () => { setShowCreate(false); await load(); }} />
      )}

      {editing && (
        <ProductModal product={editing} onClose={() => setEditing(null)} onSaved={async () => { setEditing(null); await load(); }} />
      )}
    </div>
  );
};

export default AdminProducts;
