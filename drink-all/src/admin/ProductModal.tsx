import React, { useState, useEffect, useRef } from 'react';
import { FiPackage, FiX, FiImage, FiTag, FiInfo, FiChevronDown, FiChevronUp, FiUploadCloud } from 'react-icons/fi';
import fetchWithRefresh, { API_BASE_URL } from '../utils/apiService';
import { unitMap } from '../utils/volume';
import '../styles/admin-product-modal.css';

interface Props {
  product?: any | null;
  onClose: () => void;
  onSaved: (p: any, closeModal?: boolean) => void;
  onError?: (msg: string) => void;
}


const ProductModal: React.FC<Props> = ({ product, onClose, onSaved, onError }) => {
  const [form, setForm] = useState<any>({ name: '', description: '', price: '', category: '', subcategory: '', collection: '', tags: '', measurement: '', origin: '', stock: '', image: '', isFeatured: false, featuredRank: null });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // Validation state
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});
  const [characterCounts, setCharacterCounts] = useState<Record<string, number>>({});
  
  // Info modal state for clickable fields
  const [infoModal, setInfoModal] = useState<{ title: string; content: string } | null>(null);
  
  // Collapsible sections state
  const [expandedSections, setExpandedSections] = useState({
    basic: true,
    categorization: true,
    featured: true,
    image: true,
  });

  // Custom dropdown state
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [dropdownSearch, setDropdownSearch] = useState('');
  const dropdownRef = useRef<HTMLDivElement>(null);
  
  // Collection dropdown state
  const [collectionDropdownOpen, setCollectionDropdownOpen] = useState(false);
  const [collectionDropdownSearch, setCollectionDropdownSearch] = useState('');
  const collectionDropdownRef = useRef<HTMLDivElement>(null);

  // Collections state
  const [collections, setCollections] = useState<{ _id: string; title: string }[]>([]);
  const [loadingCollections, setLoadingCollections] = useState(false);

  // Remove from collection state
  const [removingFromCollection, setRemovingFromCollection] = useState(false);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setDropdownOpen(false);
        setDropdownSearch('');
      }
      if (collectionDropdownRef.current && !collectionDropdownRef.current.contains(event.target as Node)) {
        setCollectionDropdownOpen(false);
        setCollectionDropdownSearch('');
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Fetch collections on mount
  useEffect(() => {
    const fetchCollections = async () => {
      setLoadingCollections(true);
      try {
        const res = await fetch(`${API_BASE_URL}/landing/collections`);
        if (res.ok) {
          const data = await res.json();
          setCollections(data);
        } else {
          console.error('Failed to fetch collections');
        }
      } catch (error) {
        console.error('Error fetching collections:', error);
      } finally {
        setLoadingCollections(false);
      }
    };
    fetchCollections();
  }, []);
  // Validation functions based on product schema
  const validateField = (field: string, value: any): string => {
    const strValue = String(value || '').trim();
    const numValue = Number(value);

    switch (field) {
      case 'name':
        if (!strValue) return 'Product name is required';
        if (strValue.length < 3) return 'Name must be at least 3 characters';
        if (strValue.length > 100) return 'Name cannot exceed 100 characters';
        break;
      case 'description':
        if (!strValue) return 'Description is required';
        break;
      case 'category':
        if (!strValue) return 'Category is required';
        if (strValue.length < 3) return 'Category must be at least 3 characters';
        break;
      case 'subcategory':
        if (strValue && strValue.length < 3) return 'Subcategory must be at least 3 characters';
        if (strValue && strValue.length > 50) return 'Subcategory cannot exceed 50 characters';
        break;
      case 'collection':
        // Collection is now selected from dropdown, validate if provided
        if (strValue && !collections.some(c => c._id === strValue)) {
          return 'Selected collection is not valid';
        }
        break;
      case 'price':
        if (value === '' || value === null || value === undefined) return 'Price is required';
        if (isNaN(numValue) || numValue < 0) return 'Price must be a positive number';
        if (numValue > 999999) return 'Price cannot exceed ₱999,999';
        break;
      case 'stock':
        if (value !== '' && value !== null && value !== undefined) {
          if (isNaN(numValue) || numValue < 0) return 'Stock must be a positive number';
          if (numValue > 100000) return 'Stock cannot exceed 100,000 units';
        }
        break;
      case 'measurement':
        if (!strValue) return 'Measurement is required';
        if (strValue.length > 50) return 'Measurement cannot exceed 50 characters';
        if (!/^\d+(?:\.\d+)?\s*[a-zA-Z]+.*$/.test(strValue)) return 'Measurement must start with a number followed by a unit (e.g. 750ml, 1.5L, 12oz)';
        
        // Extract unit from measurement string and validate against unitMap
        const unitMatch = strValue.match(/^\d+(?:\.\d+)?\s*([a-zA-Z\s]+)$/);
        if (!unitMatch) return 'Invalid measurement format';
        const unit = unitMatch[1].toLowerCase().trim();
        const validUnits = Object.keys(unitMap);
        const isValidUnit = validUnits.some(validUnit => 
          unit === validUnit.toLowerCase() || 
          unit.replace(/\s+/g, ' ') === validUnit.toLowerCase()
        );
        if (!isValidUnit) {
          return `Invalid unit. Valid units are: ${validUnits.join(', ')}`;
        }
        break;
      case 'image':
        if (!strValue) return 'Product image is required';
        if (strValue.length > 5000000) return 'Image file is too large (max 5MB)';
        break;
      case 'origin':
        if (!strValue) return 'Origin is required';
        if (!['local', 'imported'].includes(strValue.toLowerCase())) return 'Origin must be either "local" or "imported"';
        break;
      case 'featuredRank':
        if (value !== '' && value !== null && value !== undefined) {
          if (isNaN(numValue) || numValue < 0) return 'Featured rank must be a positive number';
        }
        break;
    }
    return '';
  };

  // Update validation and character counts
  const updateValidation = (field: string, value: any) => {
    const error = validateField(field, value);
    setValidationErrors(prev => ({ ...prev, [field]: error }));
    
    // Update character counts for relevant fields
    const strValue = String(value || '');
    if (['name', 'description', 'category', 'subcategory', 'collection', 'measurement'].includes(field)) {
      setCharacterCounts(prev => ({ ...prev, [field]: strValue.length }));
    }
  };

  // Enhanced form setter with validation
  const setFormWithValidation = (updates: Partial<typeof form>) => {
    setForm((prev: typeof form) => {
      const newForm = { ...prev, ...updates };
      
      // Validate all updated fields
      Object.keys(updates).forEach(field => {
        updateValidation(field, (updates as any)[field]);
      });
      
      return newForm;
    });
  };

  // Get filtered subcategories
  const getFilteredSubcategories = () => {
    if (!form.category) return [];
    const allSubcats = (window as any).__adprProductsForSub || [];
    const filtered = allSubcats.filter((item: any) => item.category === form.category.toLowerCase()).map((item: any) => item.subcategory);
    const unique = Array.from(new Set(filtered as string[])).sort();
    
    if (dropdownSearch) {
      return unique.filter((subcat: string) => 
        subcat.toLowerCase().includes(dropdownSearch.toLowerCase())
      );
    }
    
    return unique;
  };

  const getFilteredCollections = () => {
    const filtered = collections.filter((collection) => 
      collection.title.toLowerCase().includes(collectionDropdownSearch.toLowerCase())
    );
    return filtered;
  };

  // Get title of selected collection
  const getSelectedCollectionTitle = () => {
    if (!form.collection) return '';
    const collection = collections.find(c => c._id === form.collection);
    return collection ? collection.title : form.collection;
  };

  // Parse measurement string into object for backend
  const parseMeasurementForBackend = (measurementStr: string) => {
    if (!measurementStr || !measurementStr.trim()) return null;
    const str = measurementStr.trim();
    const match = str.match(/^(\d+(?:\.\d+)?)\s*([a-zA-Z\s]+)$/);
    if (!match) return null;
    
    const num = parseFloat(match[1]);
    const unit = match[2].trim().toLowerCase();
    
    if (isNaN(num) || !unit) return null;
    
    return { num, unit };
  };

  useEffect(() => {
    if (product) setForm({ 
      ...product, 
      category: (product?.meta?.category || product?.category || '').replace(/\b\w/g, (l: string) => l.toUpperCase()),
      subcategory: product?.meta?.subcategory || '',
      collection: product?.meta?.collection || '',
      tags: Array.isArray(product?.meta?.tags) ? (product!.meta!.tags as string[]).join(' ') : '',
      isFeatured: Boolean(product?.isFeatured),
      featuredRank: product?.featuredRank != null ? product.featuredRank : null,
      // store numeric inputs as strings to avoid leading-zero append behavior while editing
      price: product?.price != null ? String(product.price) : '',
      stock: product?.stock != null ? String(product.stock) : '',
      measurement: String(product?.measurement?.num + product?.measurement?.unit) || '',
    });
    else setForm({ name: '', description: '', price: '', category: '', subcategory: '', collection: '', tags: '', measurement: '', origin: '', stock: '', image: '', isFeatured: false, featuredRank: null });
  }, [product]);

  const toggleSection = (section: keyof typeof expandedSections) => {
    setExpandedSections(prev => ({ ...prev, [section]: !prev[section] }));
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
    
    // Validate all fields before submission
    const fieldsToValidate = ['name', 'description', 'category', 'subcategory', 'collection', 'price', 'stock', 'measurement', 'origin', 'image', 'featuredRank'];
    let hasErrors = false;
    
    fieldsToValidate.forEach(field => {
      const error = validateField(field, form[field]);
      if (error) {
        hasErrors = true;
        setValidationErrors(prev => ({ ...prev, [field]: error }));
      }
    });
    
    // If there are validation errors, don't proceed
    if (hasErrors) {
      return;
    }
    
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
          } else if (key === 'measurement') {
            // Special handling for measurement object
            const newMeasurement = parseMeasurementForBackend(String(newVal || '').trim());
            const oldMeasurement = oldVal;
            changed = JSON.stringify(newMeasurement) !== JSON.stringify(oldMeasurement);
            if (changed) {
              payload[key] = newMeasurement;
            }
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
          measurement: parseMeasurementForBackend(String(form.measurement || '').trim()),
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
                          onChange={(e) => setFormWithValidation({ name: e.target.value })} 
                          placeholder="Enter product name"
                          required 
                        />
                        <div className="apm-field-meta">
                          <div className={`apm-character-counter ${(characterCounts.name || 0) > 80 ? 'warning' : ''} ${(characterCounts.name || 0) > 95 ? 'error' : ''}`}>
                            {characterCounts.name || 0}/100
                          </div>
                          {validationErrors.name && (
                            <div className="apm-validation-error">
                              {validationErrors.name}
                            </div>
                          )}
                        </div>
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
                              setFormWithValidation({ price: input });
                            }
                          }}
                          onBlur={(e) => {
                            const v = e.target.value.replace(',', '.');
                            if (v === '' || v === '.') return;
                            const num = Math.max(0, Number(v));
                            if (!Number.isNaN(num)) {
                              const fixed = Math.floor(num * 100) / 100;
                              setFormWithValidation({ price: String(fixed) });
                            } else {
                              setFormWithValidation({ price: '' });
                            }
                          }}
                          placeholder="0.00"
                          required
                        />
                        {validationErrors.price && (
                          <div className="apm-validation-error">
                            {validationErrors.price}
                          </div>
                        )}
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
                              setFormWithValidation({ stock: input });
                            }
                          }}
                          onBlur={(e) => {
                            const v = e.target.value;
                            if (v === '') return; // keep empty if unchanged
                            const num = Math.max(0, parseInt(v, 10) || 0);
                            setFormWithValidation({ stock: String(num) });
                          }}
                          placeholder="0"
                        />
                        {validationErrors.stock && (
                          <div className="apm-validation-error">
                            {validationErrors.stock}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="apm-info-item apm-info-item-full">
                      <label className="apm-info-label">Description</label>
                      <div className="apm-info-value-container">
                        <textarea 
                          className="apm-info-textarea" 
                          value={form.description} 
                          onChange={(e) => setFormWithValidation({ description: e.target.value })} 
                          placeholder="Detailed product description"
                          rows={4}
                        />
                        {validationErrors.description && (
                          <div className="apm-validation-error">
                            {validationErrors.description}
                          </div>
                        )}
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
                          onChange={(e) => setFormWithValidation({ category: e.target.value })}
                        >
                          <option value="">Select category</option>
                          <option value="Spirits">Spirits</option>
                          <option value="Wine">Wine</option>
                          <option value="Beer">Beer</option>
                          <option value="Non-Alcoholic">Non-Alcoholic</option>
                        </select>
                        {validationErrors.category && (
                          <div className="apm-validation-error">
                            {validationErrors.category}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="apm-info-item">
                      <label className="apm-info-label">Subcategory</label>
                      <div className="apm-info-value-container">
                        <div className="apm-dropdown-container" ref={dropdownRef}>
                          <input
                            type="text"
                            className={`apm-dropdown-input ${dropdownOpen ? 'open' : ''}`}
                            value={dropdownOpen ? dropdownSearch : (form.subcategory || '')}
                            onChange={(e) => {
                              const newValue = e.target.value;
                              setDropdownSearch(newValue);
                              setFormWithValidation({ subcategory: newValue });
                              if (!dropdownOpen) setDropdownOpen(true);
                            }}
                            onClick={() => {
                              if (!dropdownOpen) {
                                setDropdownSearch(form.subcategory || '');
                                setDropdownOpen(true);
                              }
                            }}
                            placeholder="Select or type subcategory"
                          />
                          {dropdownOpen && (
                            <div className="apm-dropdown-menu">
                              {getFilteredSubcategories().length > 0 ? (
                                getFilteredSubcategories().map((subcat: string) => (
                                  <div
                                    key={subcat}
                                    className={`apm-dropdown-option ${form.subcategory === subcat ? 'selected' : ''}`}
                                    onClick={() => {
                                      setFormWithValidation({ subcategory: subcat });
                                      setDropdownOpen(false);
                                      setDropdownSearch(subcat);
                                    }}
                                  >
                                    {subcat}
                                  </div>
                                ))
                              ) : (
                                <div className="apm-dropdown-option empty">
                                  {dropdownSearch ? 'No matching subcategories' : 'No subcategories available'}
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                        <div className="apm-field-meta">
                          <div className={`apm-character-counter ${(characterCounts.subcategory || 0) > 40 ? 'warning' : ''} ${(characterCounts.subcategory || 0) > 45 ? 'error' : ''}`}>
                            {characterCounts.subcategory || 0}/50
                          </div>
                          {validationErrors.subcategory && (
                            <div className="apm-validation-error">
                              {validationErrors.subcategory}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="apm-info-item">
                      <label className="apm-info-label">Collection</label>
                      <div className="apm-info-value-container">
                        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.5rem' }}>
                          <div className="apm-dropdown-container" ref={collectionDropdownRef} style={{ flex: 1 }}>
                            <input
                              type="text"
                              className={`apm-dropdown-input ${collectionDropdownOpen ? 'open' : ''}`}
                              value={collectionDropdownOpen ? collectionDropdownSearch : getSelectedCollectionTitle()}
                              onChange={(e) => {
                                const newValue = e.target.value;
                                setCollectionDropdownSearch(newValue);
                                if (!collectionDropdownOpen) setCollectionDropdownOpen(true);
                              }}
                              onClick={() => {
                                if (!collectionDropdownOpen) {
                                  setCollectionDropdownSearch(getSelectedCollectionTitle());
                                  setCollectionDropdownOpen(true);
                                }
                              }}
                              placeholder={loadingCollections ? 'Loading collections...' : 'Select collection'}
                              disabled={loadingCollections}
                            />
                            {collectionDropdownOpen && (
                              <div className="apm-dropdown-menu">
                                {getFilteredCollections().length > 0 ? (
                                  getFilteredCollections().map((collection) => (
                                    <div
                                      key={collection._id}
                                      className={`apm-dropdown-option ${form.collection === collection._id ? 'selected' : ''}`}
                                      onClick={() => {
                                        setFormWithValidation({ collection: collection._id });
                                        setCollectionDropdownOpen(false);
                                        setCollectionDropdownSearch(collection.title);
                                      }}
                                    >
                                      {collection.title}
                                    </div>
                                  ))
                                ) : (
                                  <div className="apm-dropdown-option empty">
                                    {collectionDropdownSearch ? 'No matching collections' : 'No collections available'}
                                  </div>
                                )}
                              </div>
                            )}
                          </div>
                          {product?._id && form.collection && (
                            <button
                              type="button"
                              className="apm-btn apm-btn-remove"
                              onClick={async () => {
                                setRemovingFromCollection(true);
                                try {
                                  const res = await fetchWithRefresh(`${API_BASE_URL}/api/admin/collections/${form.collection}/remove-item`, {
                                    method: 'PUT',
                                    headers: { 'Content-Type': 'application/json' },
                                    body: JSON.stringify({ itemId: product._id })
                                  });
                                  if (res.ok) {
                                    setFormWithValidation({ collection: '' });
                                    const updatedProduct = { ...product, meta: { ...product.meta, collection: undefined } };
                                    onSaved(updatedProduct, false);
                                  } else {
                                    setError('Failed to remove from collection');
                                  }
                                } catch (err) {
                                  setError('Failed to remove from collection');
                                } finally {
                                  setRemovingFromCollection(false);
                                }
                              }}
                              disabled={removingFromCollection}
                              style={{ alignSelf: 'flex-start' }}
                            >
                              {removingFromCollection ? (
                                <span className="apm-spinner"></span>
                              ) : (
                                'Remove'
                              )}
                            </button>
                          )}
                        </div>
                        <div className="apm-field-meta">
                          {validationErrors.collection && (
                            <div className="apm-validation-error">
                              {validationErrors.collection}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="apm-info-item">
                      <label className="apm-info-label">Origin</label>
                      <div className="apm-info-value-container">
                        <select 
                          className="apm-info-select" 
                          value={form.origin} 
                          onChange={(e) => setFormWithValidation({ origin: e.target.value })}
                        >
                          <option value="">Select origin</option>
                          <option value="local">Local</option>
                          <option value="imported">Imported</option>
                        </select>
                        {validationErrors.origin && (
                          <div className="apm-validation-error">
                            {validationErrors.origin}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="apm-info-item">
                      <label className="apm-info-label">Measurement</label>
                      <div className="apm-info-value-container">
                        <input 
                          className="apm-info-input" 
                          value={form.measurement} 
                          onChange={(e) => setFormWithValidation({ measurement: e.target.value })} 
                          placeholder="e.g. 750ml, 12oz, 1L"
                        />
                        <div className="apm-field-meta">
                          <div className={`apm-character-counter ${(characterCounts.measurement || 0) > 40 ? 'warning' : ''} ${(characterCounts.measurement || 0) > 45 ? 'error' : ''}`}>
                            {characterCounts.measurement || 0}/50
                          </div>
                          {validationErrors.measurement && (
                            <div className="apm-validation-error">
                              {validationErrors.measurement}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="apm-info-item apm-info-item-full">
                      <label className="apm-info-label">Tags (space-separated)</label>
                      <div className="apm-info-value-container">
                        <input 
                          className="apm-info-input" 
                          value={form.tags} 
                          onChange={(e) => setFormWithValidation({ tags: e.target.value })} 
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
                                setFormWithValidation({ featuredRank: input });
                              }
                            }}
                            onBlur={(e) => {
                              const v = e.target.value;
                              if (v === '') return; // keep empty
                              const num = Math.max(0, parseInt(v, 10) || 0);
                              setFormWithValidation({ featuredRank: String(num) });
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
                  {validationErrors.image && (
                    <div className="apm-validation-error">
                      {validationErrors.image}
                    </div>
                  )}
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
