import React, { useState, useEffect } from 'react';
import { FiPackage, FiX, FiImage, FiInfo, FiChevronDown, FiChevronUp, FiUploadCloud } from 'react-icons/fi';
import fetchWithRefresh, { API_BASE_URL } from '../utils/apiService';

interface Props {
  collection?: any | null;
  onClose: () => void;
  onSaved: (c: any, closeModal?: boolean) => void;
  onError?: (msg: string) => void;
}

const CollectionModal: React.FC<Props> = ({ collection, onClose, onSaved, onError }) => {
  const [form, setForm] = useState<any>({ title: '', description: '', buttonText: '', displayImage: '', backgroundImage: '' });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // Validation state
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});
  const [characterCounts, setCharacterCounts] = useState<Record<string, number>>({});
  
  // Info modal state
  const [infoModal, setInfoModal] = useState<{ title: string; content: string } | null>(null);
  
  // Collapsible sections state
  const [expandedSections, setExpandedSections] = useState({
    basic: true,
    images: true,
  });

  useEffect(() => {
    if (collection) {
      setForm({
        title: collection.title || '',
        description: collection.description || '',
        buttonText: collection.buttonText || '',
        displayImage: collection.displayImage || '',
        backgroundImage: collection.backgroundImage || '',
      });
    } else {
      setForm({ title: '', description: '', buttonText: '', displayImage: '', backgroundImage: '' });
    }
  }, [collection]);

  // Validation functions
  const validateField = (field: string, value: any): string => {
    const strValue = String(value || '').trim();

    switch (field) {
      case 'title':
        if (!strValue) return 'Title is required';
        if (strValue.length < 3) return 'Title must be at least 3 characters';
        if (strValue.length > 100) return 'Title cannot exceed 100 characters';
        break;
      case 'description':
        if (!strValue) return 'Description is required';
        break;
      case 'buttonText':
        if (!strValue) return 'Button text is required';
        if (strValue.length > 50) return 'Button text cannot exceed 50 characters';
        break;
      case 'displayImage':
        if (!strValue) return 'Display image is required';
        break;
      case 'backgroundImage':
        if (!strValue) return 'Background image is required';
        break;
    }
    return '';
  };

  // Update validation and character counts
  const updateValidation = (field: string, value: any) => {
    const error = validateField(field, value);
    setValidationErrors(prev => ({ ...prev, [field]: error }));
    
    const strValue = String(value || '');
    if (['title', 'description', 'buttonText'].includes(field)) {
      setCharacterCounts(prev => ({ ...prev, [field]: strValue.length }));
    }
  };

  // Enhanced form setter with validation
  const setFormWithValidation = (updates: Partial<typeof form>) => {
    setForm((prev: typeof form) => {
      const newForm = { ...prev, ...updates };
      
      Object.keys(updates).forEach(field => {
        updateValidation(field, (updates as any)[field]);
      });
      
      return newForm;
    });
  };

  const toggleSection = (section: keyof typeof expandedSections) => {
    setExpandedSections(prev => ({ ...prev, [section]: !prev[section] }));
  };

  const onFile = (field: string) => (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const reader = new FileReader();
    reader.onload = () => setFormWithValidation({ [field]: reader.result as string });
    reader.readAsDataURL(f);
  };

  const submit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    
    const fieldsToValidate = ['title', 'description', 'buttonText', 'displayImage', 'backgroundImage'];
    let hasErrors = false;
    
    fieldsToValidate.forEach(field => {
      const error = validateField(field, form[field]);
      if (error) {
        hasErrors = true;
        setValidationErrors(prev => ({ ...prev, [field]: error }));
      }
    });
    
    if (hasErrors) return;
    
    setSaving(true);
    setError(null);
    try {
      if (collection?._id) {
        const payload: Record<string, any> = {};
        const orig = collection || {};
        for (const key of Object.keys(form)) {
          const newVal = form[key];
          const oldVal = orig[key];
          const changed = String(newVal || '') !== String(oldVal || '');
          if (changed) payload[key] = newVal;
        }
        if (Object.keys(payload).length === 0) {
          onClose();
          return;
        }

        const res = await fetchWithRefresh(`${API_BASE_URL}/api/admin/collections/edit/${collection._id}`, {
          method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload)
        });
        if (!res.ok) throw new Error(`Update failed (${res.status})`);
        const data = await res.json();
        onSaved(data);
      } else {
        const createPayload = {
          title: String(form.title || '').trim(),
          description: String(form.description || '').trim(),
          buttonText: String(form.buttonText || '').trim(),
          displayImage: form.displayImage,
          backgroundImage: form.backgroundImage,
        };
        const res = await fetchWithRefresh(`${API_BASE_URL}/api/admin/collections/create`, {
          method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(createPayload)
        });
        if (!res.ok) throw new Error(`Create failed (${res.status})`);
        const data = await res.json();
        onSaved(data);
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
                <h2 className="apm-title">{collection?._id ? 'Edit Collection' : 'Create New Collection'}</h2>
                {collection?._id && (
                  <div className="apm-order-id-container">
                    <span className="apm-order-id" title={collection._id}>
                      {collection._id}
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

          <form onSubmit={submit} id="collection-form">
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
                      <label className="apm-info-label">Collection Title *</label>
                      <div className="apm-info-value-container">
                        <input 
                          className="apm-info-input" 
                          value={form.title} 
                          onChange={(e) => setFormWithValidation({ title: e.target.value })} 
                          placeholder="Enter collection title"
                          required 
                        />
                        <div className="apm-field-meta">
                          <div className={`apm-character-counter ${(characterCounts.title || 0) > 80 ? 'warning' : ''} ${(characterCounts.title || 0) > 95 ? 'error' : ''}`}>
                            {characterCounts.title || 0}/100
                          </div>
                          {validationErrors.title && (
                            <div className="apm-validation-error">
                              {validationErrors.title}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="apm-info-item">
                      <label className="apm-info-label">Button Text *</label>
                      <div className="apm-info-value-container">
                        <input 
                          className="apm-info-input" 
                          value={form.buttonText} 
                          onChange={(e) => setFormWithValidation({ buttonText: e.target.value })} 
                          placeholder="e.g. Explore Collection"
                          required 
                        />
                        <div className="apm-field-meta">
                          <div className={`apm-character-counter ${(characterCounts.buttonText || 0) > 40 ? 'warning' : ''} ${(characterCounts.buttonText || 0) > 45 ? 'error' : ''}`}>
                            {characterCounts.buttonText || 0}/50
                          </div>
                          {validationErrors.buttonText && (
                            <div className="apm-validation-error">
                              {validationErrors.buttonText}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="apm-info-item apm-info-item-full">
                      <label className="apm-info-label">Description *</label>
                      <div className="apm-info-value-container">
                        <textarea 
                          className="apm-info-textarea" 
                          value={form.description} 
                          onChange={(e) => setFormWithValidation({ description: e.target.value })} 
                          placeholder="Detailed collection description"
                          rows={4}
                          required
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

            {/* Images Section */}
            <div className="apm-section">
              <div className="apm-section-header" onClick={() => toggleSection('images')}>
                <div className="apm-section-title">
                  <FiImage size={20} />
                  <h3>Images</h3>
                </div>
                <button type="button" className="apm-expand-btn">
                  {expandedSections.images ? <FiChevronUp size={20} /> : <FiChevronDown size={20} />}
                </button>
              </div>

              {expandedSections.images && (
                <div className="apm-section-content">
                  <div className="apm-info-grid">
                    <div className="apm-info-item">
                      <label className="apm-info-label">Display Image *</label>
                      <div className="apm-image-upload-container">
                        <input 
                          type="file" 
                          accept="image/*" 
                          onChange={onFile('displayImage')} 
                          className="apm-file-input"
                          id="display-image-upload"
                        />
                        <label htmlFor="display-image-upload" className="apm-file-label">
                          <FiUploadCloud size={24} />
                          <span className="apm-file-label-text">Upload Display Image</span>
                        </label>
                        {form.displayImage && (
                          <div 
                            className="apm-image-preview apm-clickable"
                          >
                            <img src={form.displayImage} alt="Display preview" className="apm-preview-image" />
                          </div>
                        )}
                      </div>
                      {validationErrors.displayImage && (
                        <div className="apm-validation-error">
                          {validationErrors.displayImage}
                        </div>
                      )}
                    </div>

                    <div className="apm-info-item">
                      <label className="apm-info-label">Background Image *</label>
                      <div className="apm-image-upload-container">
                        <input 
                          type="file" 
                          accept="image/*" 
                          onChange={onFile('backgroundImage')} 
                          className="apm-file-input"
                          id="background-image-upload"
                        />
                        <label htmlFor="background-image-upload" className="apm-file-label">
                          <FiUploadCloud size={24} />
                          <span className="apm-file-label-text">Upload Background Image</span>
                        </label>
                        {form.backgroundImage && (
                          <div 
                            className="apm-image-preview apm-clickable"
                          >
                            <img src={form.backgroundImage} alt="Background preview" className="apm-preview-image" />
                          </div>
                        )}
                      </div>
                      {validationErrors.backgroundImage && (
                        <div className="apm-validation-error">
                          {validationErrors.backgroundImage}
                        </div>
                      )}
                    </div>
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
            form="collection-form"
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
                {collection?._id ? 'Update Collection' : 'Create Collection'}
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

// Info Modal Component
interface InfoModalProps {
  title: string;
  content: string;
  onClose: () => void;
}

const InfoModal: React.FC<InfoModalProps> = ({ title, content, onClose }) => {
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

export default CollectionModal;