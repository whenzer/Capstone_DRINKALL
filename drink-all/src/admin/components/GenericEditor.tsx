import React, { useEffect, useMemo, useState } from 'react';
import ColorWithAlpha from './ColorWithAlpha';
import registry from './registry';
import './GenericEditor.css';
import fetchWithRefresh, { API_BASE_URL } from '../../utils/apiService';

interface GenericEditorProps {
  type: string;
  value: Record<string, any>;
  onChange: (value: Record<string, any>) => void;
  onAddChild?: () => void;
}

const GenericEditor: React.FC<GenericEditorProps> = ({ type, value, onChange, onAddChild }) => {
  const [uploadStatus, setUploadStatus] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  // Product picker state (used when component has a `productId` property)
  const [productList, setProductList] = useState<Array<{ _id: string; name: string; price?: number; image?: string }>>([]);
  const [productSearch, setProductSearch] = useState<string>('');
  const [loadingProducts, setLoadingProducts] = useState<boolean>(false);
  const [productError, setProductError] = useState<string | null>(null);
  const definition = registry.get(type);
  if (!definition) return null;

  const handlePropertyChange = (name: string, propertyValue: any) => {
    onChange({ ...value, [name]: propertyValue });
  };

  // Determine if this component exposes a productId field
  const hasProductId = useMemo(() => definition.properties.some(p => p.name === 'productId'), [definition.properties]);

  // Lazy-load products for selection
  useEffect(() => {
    if (!hasProductId) return;
    let alive = true;
    const loadProducts = async () => {
      try {
        setLoadingProducts(true);
        setProductError(null);
        const res = await fetchWithRefresh(`${API_BASE_URL}/api/admin/products`, { method: 'GET', headers: { 'Accept': 'application/json' } });
        const json = await res.json();
        const list = Array.isArray(json?.products) ? json.products : [];
        if (alive) setProductList(list);
      } catch (err) {
        if (alive) setProductError((err as Error)?.message || 'Failed to load products');
      } finally {
        if (alive) setLoadingProducts(false);
      }
    };
    if (productList.length === 0) loadProducts();
    return () => { alive = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hasProductId]);

  const filteredProducts = useMemo(() => {
    const q = productSearch.trim().toLowerCase();
    if (!q) return productList;
    return productList.filter(p => p.name?.toLowerCase().includes(q) || String(p._id).toLowerCase().includes(q));
  }, [productList, productSearch]);

  return (
    <div className="generic-editor">
      <div className="editor-header" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <h3 style={{ margin: 0 }}>{definition.label}</h3>
        <div style={{ marginLeft: 'auto' }}>
          {onAddChild && (
            <button type="button" className="btn-secondary" onClick={() => onAddChild()}>
              + Add Child
            </button>
          )}
        </div>
      </div>
      
      <div className="editor-properties">
        {definition.properties.map(prop => (
          <div key={prop.name} className="property-row">
            <label htmlFor={prop.name}>{prop.label}</label>
            
            {/* Special editor for selecting a Product for product-card */}
            {prop.name === 'productId' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {loadingProducts && (
                  <span style={{ fontSize: 12, color: '#6b7280' }}>Loading products…</span>
                )}
                {productError && (
                  <span style={{ fontSize: 12, color: '#dc2626' }}>{productError}</span>
                )}
                <input
                  type="text"
                  placeholder="Search products by name or ID"
                  value={productSearch}
                  onChange={e => setProductSearch(e.target.value)}
                />
                <select
                  id={prop.name}
                  value={value[prop.name] ?? prop.defaultValue ?? ''}
                  onChange={e => {
                    const id = e.target.value;
                    const selected = productList.find(p => String(p._id) === id) || null;
                    onChange({
                      ...value,
                      [prop.name]: id,
                      // Store a snapshot for preview rendering in the editor/preview iframe
                      product: selected ? { ...selected } : undefined
                    });
                  }}
                >
                  <option value="">— Select a product —</option>
                  {filteredProducts.map(p => (
                    <option key={p._id} value={p._id}>
                      {p.name} {typeof p.price === 'number' ? `(₱${p.price.toFixed(2)})` : ''}
                    </option>
                  ))}
                </select>
                {(value[prop.name] || value.product) && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    {value.product?.image && (
                      <img src={value.product.image} alt={value.product.name} style={{ width: 32, height: 32, objectFit: 'cover', borderRadius: 4 }} />
                    )}
                    <span style={{ fontSize: 12, color: '#374151' }}>
                      Selected: {value.product?.name || value[prop.name]}
                    </span>
                    <button type="button" style={{ marginLeft: 'auto' }} onClick={() => onChange({ ...value, [prop.name]: '', product: undefined })}>Clear</button>
                  </div>
                )}
              </div>
            )}

            {prop.type === 'text' && prop.name !== 'src' && prop.name !== 'productId' && (
              <input
                type="text"
                id={prop.name}
                value={value[prop.name] ?? prop.defaultValue ?? ''}
                onChange={e => handlePropertyChange(prop.name, e.target.value)}
              />
            )}

            {prop.type === 'number' && (
              <input
                type="number"
                id={prop.name}
                value={value[prop.name] ?? prop.defaultValue ?? 0}
                min={prop.min}
                max={prop.max}
                step={prop.step ?? 1}
                onChange={e => handlePropertyChange(prop.name, Number(e.target.value))}
              />
            )}

            {prop.type === 'color' && (
              <ColorWithAlpha
                value={value[prop.name] ?? prop.defaultValue ?? '#000000'}
                onChange={(v) => handlePropertyChange(prop.name, v)}
              />
            )}

            {prop.type === 'text' && prop.name === 'src' && (
              <div className="image-upload">
                <input
                  type="text"
                  id={prop.name}
                  placeholder="Image URL"
                  value={value[prop.name] ?? prop.defaultValue ?? ''}
                  onChange={e => handlePropertyChange(prop.name, e.target.value)}
                />
                <label className="upload-button">
                  Upload
                  <input
                    type="file"
                    accept="image/*"
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      try {
                        setUploadStatus('Uploading…');
                        setUploadError(null);
                        if (!file.type.startsWith('image/')) throw new Error('Please choose an image file');
                        if (file.size > 5 * 1024 * 1024) throw new Error('Image must be under 5MB');

                        const reader = new FileReader();
                        const base64String = await new Promise<string>((resolve, reject) => {
                          reader.onerror = () => reject(new Error('Failed to read file'));
                          reader.onload = () => resolve(reader.result as string);
                          reader.readAsDataURL(file);
                        });

                        // Upload via backend (Cloudinary) and set returned URL
                        const res = await fetchWithRefresh(`${API_BASE_URL}/api/admin/site/upload-bg`, {
                          method: 'POST',
                          headers: { 'Content-Type': 'application/json' },
                          body: JSON.stringify({ image: base64String })
                        });
                        const json = await res.json();
                        if (!json?.success || !json?.url) {
                          throw new Error(json?.message || 'Upload failed');
                        }
                        handlePropertyChange(prop.name, json.url);
                        setUploadStatus('Upload successful');
                      } catch (err) {
                        console.error('Upload failed:', err);
                        setUploadError((err as Error).message || 'Upload failed');
                        setUploadStatus(null);
                      } finally {
                        try { (e.target as HTMLInputElement).value = ''; } catch {}
                      }
                    }}
                    style={{ display: 'none' }}
                  />
                </label>
                {(uploadStatus || uploadError) && (
                  <div style={{ marginTop: 6 }}>
                    {uploadStatus && (
                      <span style={{ color: '#059669', fontSize: 12 }}>{uploadStatus}</span>
                    )}
                    {uploadError && (
                      <span style={{ color: '#dc2626', fontSize: 12 }}>{uploadError}</span>
                    )}
                  </div>
                )}
              </div>
            )}

            {prop.type === 'select' && prop.options && (
              <select
                id={prop.name}
                value={value[prop.name] ?? prop.defaultValue ?? prop.options[0]?.value}
                onChange={e => handlePropertyChange(prop.name, e.target.value)}
              >
                {prop.options.map(option => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            )}

            {prop.type === 'boolean' && (
              <input
                type="checkbox"
                id={prop.name}
                checked={value[prop.name] ?? prop.defaultValue ?? false}
                onChange={e => handlePropertyChange(prop.name, e.target.checked)}
              />
            )}

            {prop.type === 'range' && (
              <input
                type="range"
                id={prop.name}
                value={value[prop.name] ?? prop.defaultValue ?? 0}
                min={prop.min ?? 0}
                max={prop.max ?? 100}
                step={prop.step ?? 1}
                onChange={e => handlePropertyChange(prop.name, Number(e.target.value))}
              />
            )}
          </div>
        ))}
      </div>

      {definition.preview && (
        <div className="editor-preview">
          <h4>Preview</h4>
          <div className="preview-content">
            {definition.preview(value)}
          </div>
        </div>
      )}
    </div>
  );
};

export default GenericEditor;