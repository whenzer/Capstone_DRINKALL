import React from 'react';
import registry from './registry';
import './GenericEditor.css';

interface GenericEditorProps {
  type: string;
  value: Record<string, any>;
  onChange: (value: Record<string, any>) => void;
}

const GenericEditor: React.FC<GenericEditorProps> = ({ type, value, onChange }) => {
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
            
            {prop.type === 'text' && (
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
                      if (file) {
                        try {
                          const formData = new FormData();
                          formData.append('image', file);
                          
                          const response = await fetch('/api/admin/upload', {
                            method: 'POST',
                            body: formData
                          });
                          
                          const data = await response.json();
                          if (data.url) {
                            handlePropertyChange(prop.name, data.url);
                          }
                        } catch (error) {
                          console.error('Upload failed:', error);
                        }
                      }
                    }}
                    style={{ display: 'none' }}
                  />
                </label>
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