import React, { useState } from 'react';
import registry from './registry';
import './GenericEditor.css';
import fetchWithRefresh, { API_BASE_URL } from '../../utils/apiService';

interface GenericEditorProps {
  type: string;
  value: Record<string, any>;
  onChange: (value: Record<string, any>) => void;
}

const GenericEditor: React.FC<GenericEditorProps> = ({ type, value, onChange }) => {
  const [uploadStatus, setUploadStatus] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const definition = registry.get(type);
  if (!definition) return null;

  const handlePropertyChange = (name: string, propertyValue: any) => {
    onChange({ ...value, [name]: propertyValue });
  };

  return (
    <div className="generic-editor">
      <div className="editor-header">
        <h3>{definition.label}</h3>
      </div>
      
      <div className="editor-properties">
        {definition.properties.map(prop => (
          <div key={prop.name} className="property-row">
            <label htmlFor={prop.name}>{prop.label}</label>
            
            {prop.type === 'text' && prop.name !== 'src' && (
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
              <input
                type="color"
                id={prop.name}
                value={value[prop.name] ?? prop.defaultValue ?? '#000000'}
                onChange={e => handlePropertyChange(prop.name, e.target.value)}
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