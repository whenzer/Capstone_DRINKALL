import React, { useState, useEffect } from 'react';
import fetchWithRefresh, { API_BASE_URL } from '../utils/apiService';

interface Props {
  product?: any | null;
  onClose: () => void;
  onSaved: (p: any) => void;
  onError?: (msg: string) => void;
}

const ProductModal: React.FC<Props> = ({ product, onClose, onSaved, onError }) => {
  const [form, setForm] = useState<any>({ name: '', description: '', price: 0, category: '', measurement: '', origin: '', stock: 0, image: '' });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (product) setForm({ ...product });
    else setForm({ name: '', description: '', price: 0, category: '', measurement: '', origin: '', stock: 0, image: '' });
  }, [product]);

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
          // treat numbers and strings and nulls sensibly
          const changed = (typeof newVal === 'number' || typeof newVal === 'boolean') ? newVal !== oldVal : String(newVal || '') !== String(oldVal || '');
          if (changed) payload[key] = newVal;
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
        const res = await fetchWithRefresh(`${API_BASE_URL}/api/admin/createproduct`, {
          method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form)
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
    <div className="modal-overlay admin-modal" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="modal-card">
        <h3>{product?._id ? 'Edit product' : 'Create product'}</h3>
        <form onSubmit={submit}>
          <label>Name<input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required /></label>
          <label>Price<input type="number" value={form.price} onChange={(e) => setForm({ ...form, price: Number(e.target.value) })} required /></label>
          <label>Category<input value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} /></label>
          <label>Measurement<input value={form.measurement} onChange={(e) => setForm({ ...form, measurement: e.target.value })} /></label>
          <label>Origin<input value={form.origin} onChange={(e) => setForm({ ...form, origin: e.target.value })} /></label>
          <label>Stock<input type="number" value={form.stock} onChange={(e) => setForm({ ...form, stock: Number(e.target.value) })} /></label>
          <label>Description<textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></label>
          <label>Image (upload)<input type="file" accept="image/*" onChange={onFile} /></label>
          {form.image && <div className="preview"><img src={form.image} alt="preview" /></div>}
          {error && <div className="error">{error}</div>}
          <div className="modal-actions">
            <button type="button" className="button-ghost" onClick={onClose} disabled={saving}>Cancel</button>
            <button type="submit" className="submit-button" disabled={saving}>{saving ? 'Saving…' : 'Save'}</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ProductModal;
