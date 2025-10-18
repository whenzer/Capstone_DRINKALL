import React, { useEffect, useState } from 'react';
import fetchWithRefresh, { API_BASE_URL } from '../utils/apiService';

interface Props {
  product?: any | null;
  onClose: () => void;
  onSaved?: (product: any) => void;
}

const AdminProductForm: React.FC<Props> = ({ product = null, onClose, onSaved }) => {
  const [name, setName] = useState(product?.name || '');
  const [price, setPrice] = useState<string>(product?.price ? String(product.price) : '');
  const [stock, setStock] = useState<string>(product?.stock != null ? String(product.stock) : '');
  const [category, setCategory] = useState(product?.category || '');
  const [description, setDescription] = useState(product?.description || '');
  const [image, setImage] = useState(product?.image || '');
  // upload-only mode (no URL allowed)
  const [fileName, setFileName] = useState<string | null>(null);
  const [fileSizeBytes, setFileSizeBytes] = useState<number | null>(null);
  const [measurement, setMeasurement] = useState(product?.measurement || '');
  const [origin, setOrigin] = useState(product?.origin || 'local');
  const [saving, setSaving] = useState(false);
  const [compressing, setCompressing] = useState(false);
  const [compressError, setCompressError] = useState<string | null>(null);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);

  useEffect(() => {
    setName(product?.name || '');
    setPrice(product?.price != null ? String(product.price) : '');
    setStock(product?.stock != null ? String(product.stock) : '');
    setCategory(product?.category || '');
    setDescription(product?.description || '');
    setImage(product?.image || '');
  // force upload-only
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
    // If already under limit, return as-is
    if (file.size <= maxBytes) return fileToDataUrl(file);

    // Load image into an <img>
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

    // Try progressively reducing dimensions and quality until under target size
    let lastDataUrl = '';
    for (let scale = 1; scale >= 0.1; scale *= 0.85) {
      const w = Math.max(1, Math.round(origW * scale));
      const h = Math.max(1, Math.round(origH * scale));
      canvas.width = w;
      canvas.height = h;
      ctx.clearRect(0, 0, w, h);
      ctx.drawImage(img, 0, 0, w, h);

      // Try different quality levels
      for (let q = 0.92; q >= 0.5; q -= 0.07) {
        const dataUrl = canvas.toDataURL('image/jpeg', q);
        lastDataUrl = dataUrl;
        // Estimate binary size from base64 length
        const b64 = dataUrl.split(',')[1] || '';
        const approxBytes = Math.ceil((b64.length * 3) / 4);
        if (approxBytes <= maxBytes) return dataUrl;
      }
    }

    // Fallback: return the smallest we produced
    return lastDataUrl || await fileToDataUrl(file);
  }

  const submit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    // clear previous errors
    setFormErrors({});
    setSubmitError(null);

    const errs: Record<string, string> = {};
    if (!name.trim()) errs.name = 'Name is required.';
    if (price && isNaN(Number(price))) errs.price = 'Price must be a number.';
    if (stock && !/^-?\d+$/.test(stock)) errs.stock = 'Stock must be an integer.';
    if (!category.trim()) errs.category = 'Category is required.';
    if (!measurement.trim()) errs.measurement = 'Measurement is required.';
    if (!description.trim()) errs.description = 'Description is required.';
    // For create, image must be present (we force upload-only)
    if (!product && (!image || !image.startsWith('data:image/'))) errs.image = 'Image is required for new products.';

    if (Object.keys(errs).length) {
      setFormErrors(errs);
      return;
    }

    setSaving(true);
    try {
      // Build payload using the prepared imageToSend
      const imageToSend = image.trim();

      if (!product) {
        // Create must send full payload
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
        // For updates, only send fields that actually changed to avoid backend errors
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

        // Only include image if user uploaded a new file (we track this via fileName)
        if (fileName) {
          updatePayload.image = imageToSend;
        }

        if (Object.keys(updatePayload).length === 0) {
          // Nothing changed
          onClose();
          return;
        }

        // UPDATE route per admin.route.js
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
    <div className="modal-overlay admin-modal" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="modal-card" style={{ maxWidth: 720 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h3 style={{ margin: 0 }}>{product ? 'Edit Product' : 'Create Product'}</h3>
        </div>
        {submitError && <div className="form-error" role="alert" style={{ marginTop: 8 }}>{submitError}</div>}
        <form onSubmit={submit} style={{ marginTop: 12 }}>
          <div className="admin-form">
            <div className="form-control">
              <label>Name</label>
              <input value={name} onChange={(e) => setName(e.target.value)} />
              {formErrors.name && <div className="form-error">{formErrors.name}</div>}
            </div>

            <div className="form-control">
              <label>Price (PHP)</label>
              <input value={price} onChange={(e) => setPrice(e.target.value)} placeholder="0.00" />
              {formErrors.price && <div className="form-error">{formErrors.price}</div>}
            </div>

            <div className="form-control">
              <label>Category</label>
              <select value={category} onChange={(e) => setCategory(e.target.value)}>
                <option value="">Choose category</option>
                <option value="beer">beer</option>
                <option value="wine">wine</option>
                <option value="spirits">spirits</option>
                <option value="non-alcoholic">non-alcoholic</option>
              </select>
              {formErrors.category && <div className="form-error">{formErrors.category}</div>}
            </div>

            <div className="form-control">
              <label>Stock</label>
              <input value={stock} onChange={(e) => setStock(e.target.value)} placeholder="leave blank for unset" />
              {formErrors.stock && <div className="form-error">{formErrors.stock}</div>}
            </div>

            <div className="form-control full">
              <label>Description</label>
              <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={4} />
              {formErrors.description && <div className="form-error">{formErrors.description}</div>}
            </div>

            <div className="form-control">
              <label>Measurement</label>
              <input value={measurement} onChange={(e) => setMeasurement(e.target.value)} placeholder="e.g. 330ml, 750ml" />
              {formErrors.measurement && <div className="form-error">{formErrors.measurement}</div>}
            </div>

            <div className="form-control">
              <label>Origin</label>
              <select value={origin} onChange={(e) => setOrigin(e.target.value)}>
                <option value="local">local</option>
                <option value="imported">imported</option>
              </select>
            </div>

            <div className="form-control full">
              <label>Image (upload required)</label>
              <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                <div>
                  <input type="file" accept="image/*" onChange={async (ev) => {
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
                  {fileName && (
                    <div className="muted-small" style={{ marginTop: 6, display: 'flex', gap: 8, alignItems: 'center' }}>
                      <span>{fileName} {fileSizeBytes ? `· ${(fileSizeBytes/1024).toFixed(1)} KB` : ''}</span>
                      {compressing && <span className="small-spinner" aria-hidden="true" />}
                    </div>
                  )}
                  {fileSizeBytes && fileSizeBytes > 1024 * 500 && <div style={{ color: '#b91c1c', fontSize: 13 }}>File may be large — consider optimizing images for web (≤ 500KB).</div>}
                  {compressError && <div className="form-error" role="alert" style={{ marginTop: 8 }}>{compressError}</div>}
                  {formErrors.image && <div className="form-error">{formErrors.image}</div>}
                </div>
                <div>
                  {image && <img src={image} alt="preview" className="image-preview" />}
                </div>
              </div>
            </div>

            <div style={{ gridColumn: '1 / -1', display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 6 }}>
              <button type="button" className="button-ghost" onClick={onClose} disabled={saving}>Cancel</button>
              <button type="submit" className="btn-primary" disabled={saving}>{saving ? 'Saving…' : (product ? 'Save changes' : 'Create product')}</button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AdminProductForm;
