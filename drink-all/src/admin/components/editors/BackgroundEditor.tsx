import React, { useState } from 'react';
import { IoMdColorPalette } from 'react-icons/io';
import { MdOutlineInsertPhoto } from 'react-icons/md';
import fetchWithRefresh, { API_BASE_URL } from '../../../utils/apiService';

interface BackgroundEditorProps {
  value: {
    mode?: 'color' | 'image';
    color?: string;
    image?: string | null;
    overlay?: {
      color?: string;
      opacity?: number;
    };
  };
  onChange: (value: any) => void;
}

const BackgroundEditor: React.FC<BackgroundEditorProps> = ({ value, onChange }) => {
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  const updateBackground = (updates: any) => {
    onChange({
      ...value,
      ...updates
    });
  };

  return (
    <div className="background-editor">
      <div className="mode-selector">
        <button
          className={value.mode === 'color' ? 'active' : ''}
          onClick={() => updateBackground({ mode: 'color', color: value.color || '#ffffff' })}
          title="Solid Color"
        >
          <IoMdColorPalette />
          <span>Color</span>
        </button>
        <button
          className={value.mode === 'image' ? 'active' : ''}
          onClick={() => updateBackground({ mode: 'image', image: value.image || '' })}
          title="Background Image"
        >
          <MdOutlineInsertPhoto />
          <span>Image</span>
        </button>
      </div>

      {value.mode === 'color' && (
        <div className="color-picker">
          <label>Background Color</label>
          <div className="color-input">
            <input
              type="color"
              value={value.color || '#ffffff'}
              onChange={e => updateBackground({ color: e.target.value })}
            />
            <input
              type="text"
              value={value.color || '#ffffff'}
              onChange={e => updateBackground({ color: e.target.value })}
              placeholder="#ffffff"
            />
          </div>
        </div>
      )}

      {value.mode === 'image' && (
        <div className="image-picker">
          <div className="image-preview">
            {value.image ? (
              <img src={value.image} alt="Background Preview" />
            ) : (
              <div className="placeholder">No image selected</div>
            )}
          </div>

          <div className="image-inputs">
            <input
              type="text"
              placeholder="Image URL"
              value={value.image || ''}
              onChange={e => updateBackground({ image: e.target.value })}
            />
            <label className="upload-btn">
              Upload
              <input
                type="file"
                accept="image/*"
                style={{ display: 'none' }}
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  setError(null);
                  try {
                    // Validate file type and size
                    if (!file.type.startsWith('image/')) {
                      throw new Error('Please select an image file');
                    }
                    if (file.size > 5 * 1024 * 1024) { // 5MB limit
                      throw new Error('Image size should be less than 5MB');
                    }

                    // Convert to base64
                    const reader = new FileReader();
                    const base64String = await new Promise<string>((resolve, reject) => {
                      reader.onerror = () => reject(new Error('Failed to read file'));
                      reader.onload = () => {
                        // Keep the full data URL including the prefix
                        resolve(reader.result as string);
                      };
                      reader.readAsDataURL(file);
                    });

                    // Upload base64 string
                    const res = await fetchWithRefresh(`${API_BASE_URL}/api/admin/site/upload-bg`, {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({ 
                        image: base64String,
                        filename: file.name,
                        contentType: file.type
                      })
                    });

                    if (!res.ok) {
                      throw new Error(`HTTP error! status: ${res.status}`);
                    }
                    
                    let json;
                    try {
                      const text = await res.text(); // Get response as text first
                      json = text ? JSON.parse(text) : null; // Try to parse if there's content
                      
                      if (!json) {
                        throw new Error('Empty response received');
                      }
                      
                      if (!json.success || !json.url) {
                        throw new Error(json.message || 'Upload failed - No URL received');
                      }
                      
                      updateBackground({ image: json.url });
                    } catch (parseError) {
                      console.error('Response parsing error:', parseError);
                      throw new Error(`Failed to parse server response: ${parseError instanceof Error ? parseError.message : 'Unknown error'}`);
                    }
                  } catch (err) {
                    setError((err as Error)?.message || 'Failed to upload');
                  } finally {
                    setUploadProgress(null);
                    try { (e.target as HTMLInputElement).value = ''; } catch {}
                  }
                }}
              />
            </label>
          </div>

          <button
            className="advanced-toggle"
            onClick={() => setShowAdvanced(!showAdvanced)}
          >
            {showAdvanced ? '− Hide Overlay Options' : '+ Show Overlay Options'}
          </button>

          {showAdvanced && (
            <div className="overlay-controls">
              <div className="editor-field">
                <label>Overlay Color</label>
                <div className="color-input">
                  <input
                    type="color"
                    value={value.overlay?.color || '#000000'}
                    onChange={e => updateBackground({
                      overlay: {
                        ...value.overlay,
                        color: e.target.value
                      }
                    })}
                  />
                  <input
                    type="text"
                    value={value.overlay?.color || '#000000'}
                    onChange={e => updateBackground({
                      overlay: {
                        ...value.overlay,
                        color: e.target.value
                      }
                    })}
                    placeholder="#000000"
                  />
                </div>
              </div>

              <div className="editor-field">
                <label>Overlay Opacity</label>
                <div className="range-input">
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={(value.overlay?.opacity ?? 0) * 100}
                    onChange={e => updateBackground({
                      overlay: {
                        ...value.overlay,
                        opacity: Number(e.target.value) / 100
                      }
                    })}
                  />
                  <span>{Math.round((value.overlay?.opacity ?? 0) * 100)}%</span>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {error && <div className="editor-error">{error}</div>}
      {uploadProgress !== null && (
        <div className="upload-progress-bar">
          <div className="progress" style={{ width: `${uploadProgress}%` }} />
        </div>
      )}
    </div>
  );
};

export default BackgroundEditor;
