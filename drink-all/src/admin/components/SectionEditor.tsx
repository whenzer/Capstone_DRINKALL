import React from 'react';
import ColorWithAlpha from './ColorWithAlpha';

export interface SectionConfig {
  name: string;
  background: {
    mode: 'color' | 'image';
    color: string;
    image: string | null;
  };
  layout: {
    type: 'flex' | 'grid' | 'absolute';
    direction: 'horizontal' | 'vertical';
    justifyContent: 'start' | 'center' | 'end' | 'space-between' | 'space-around' | 'space-evenly';
    alignItems: 'start' | 'center' | 'end' | 'stretch';
    gap: number;
    padding: {
      top: number;
      right: number;
      bottom: number;
      left: number;
    };
    gridColumns: number;
    gridRows: number;
    containerWidth: 'full' | 'contained' | 'narrow';
    verticalAlignment: 'top' | 'center' | 'bottom';
    horizontalAlignment: 'left' | 'center' | 'right';
  };
  // height: when mode is 'fixed' this is px value; when 'auto' ignored; when 'full' renders 100vh
  heightMode?: 'auto' | 'fixed' | 'full';
  height: number;
}

interface SectionEditorProps {
  section: SectionConfig;
  onUpdate: (section: SectionConfig) => void;
}

export const SectionEditor: React.FC<SectionEditorProps> = ({ section, onUpdate }) => {
  const handleChange = (field: string, value: any) => {
    const newSection = { ...section };
    const parts = field.split('.');
    let current: any = newSection;
    
    for (let i = 0; i < parts.length - 1; i++) {
      current = current[parts[i]];
    }
    current[parts[parts.length - 1]] = value;
    
    onUpdate(newSection);
  };

  return (
    <div className="section-editor">
      <div className="editor-group">
        <h3>Basic Settings</h3>
        <div className="editor-field">
          <label>Section Name</label>
          <input 
            type="text" 
            value={section.name} 
            onChange={(e) => handleChange('name', e.target.value)}
          />
        </div>

        <div className="editor-field">
          <label>Height Mode</label>
          <select value={section.heightMode || (section.height === 0 ? 'auto' : section.height === -1 ? 'full' : 'fixed')} onChange={(e) => handleChange('heightMode', e.target.value as any)}>
            <option value="auto">Auto (content-driven)</option>
            <option value="fixed">Fixed (px)</option>
            <option value="full">Full (100vh)</option>
          </select>
        </div>

        {((section.heightMode || (section.height === 0 ? 'auto' : section.height === -1 ? 'full' : 'fixed')) === 'fixed') && (
          <div className="editor-field">
            <label>Height (px)</label>
            <input 
              type="number" 
              value={section.height} 
              onChange={(e) => handleChange('height', Number(e.target.value))}
              min={0}
              max={2000}
            />
          </div>
        )}
      </div>

      <div className="editor-group">
        <h3>Background</h3>
        <div className="editor-field">
          <label>Background Type</label>
          <select 
            value={section.background.mode}
            onChange={(e) => handleChange('background.mode', e.target.value)}
          >
            <option value="color">Color</option>
            <option value="image">Image</option>
          </select>
        </div>
        {section.background.mode === 'color' ? (
          <div className="editor-field">
            <label>Background Color</label>
            <ColorWithAlpha value={section.background.color} onChange={(v) => handleChange('background.color', v)} />
          </div>
        ) : (
          <div className="editor-field">
            <label>Background Image URL</label>
            <input 
              type="text" 
              value={section.background.image || ''} 
              onChange={(e) => handleChange('background.image', e.target.value)}
              placeholder="Enter image URL..."
            />
          </div>
        )}
      </div>

      <div className="editor-group">
        <h3>Layout</h3>
        <div className="editor-field">
          <label>Layout Type</label>
          <select 
            value={section.layout.type}
            onChange={(e) => handleChange('layout.type', e.target.value)}
          >
            <option value="flex">Flex</option>
            <option value="grid">Grid</option>
            <option value="absolute">Absolute</option>
          </select>
        </div>

        {section.layout.type === 'flex' && (
          <>
            <div className="editor-field">
              <label>Direction</label>
              <select 
                value={section.layout.direction}
                onChange={(e) => handleChange('layout.direction', e.target.value)}
              >
                <option value="vertical">Vertical</option>
                <option value="horizontal">Horizontal</option>
              </select>
            </div>

            <div className="editor-field">
              <label>Justify Content</label>
              <select 
                value={section.layout.justifyContent}
                onChange={(e) => handleChange('layout.justifyContent', e.target.value)}
              >
                <option value="start">Start</option>
                <option value="center">Center</option>
                <option value="end">End</option>
                <option value="space-between">Space Between</option>
                <option value="space-around">Space Around</option>
                <option value="space-evenly">Space Evenly</option>
              </select>
            </div>

            <div className="editor-field">
              <label>Align Items</label>
              <select 
                value={section.layout.alignItems}
                onChange={(e) => handleChange('layout.alignItems', e.target.value)}
              >
                <option value="start">Start</option>
                <option value="center">Center</option>
                <option value="end">End</option>
                <option value="stretch">Stretch</option>
              </select>
            </div>
          </>
        )}

        {section.layout.type === 'grid' && (
          <>
            <div className="editor-field">
              <label>Grid Columns</label>
              <input 
                type="number"
                value={section.layout.gridColumns}
                onChange={(e) => handleChange('layout.gridColumns', Number(e.target.value))}
                min={1}
                max={12}
              />
            </div>

            <div className="editor-field">
              <label>Grid Rows</label>
              <input 
                type="number"
                value={section.layout.gridRows}
                onChange={(e) => handleChange('layout.gridRows', Number(e.target.value))}
                min={1}
                max={12}
              />
            </div>
          </>
        )}

        <div className="editor-field">
          <label>Gap (px)</label>
          <input 
            type="number"
            value={section.layout.gap}
            onChange={(e) => handleChange('layout.gap', Number(e.target.value))}
            min={0}
            max={100}
          />
        </div>

        <div className="editor-field">
          <label>Container Width</label>
          <select 
            value={section.layout.containerWidth}
            onChange={(e) => handleChange('layout.containerWidth', e.target.value)}
          >
            <option value="full">Full Width</option>
            <option value="contained">Contained</option>
            <option value="narrow">Narrow</option>
          </select>
        </div>

        <div className="editor-field">
          <label>Vertical Alignment</label>
          <select 
            value={section.layout.verticalAlignment}
            onChange={(e) => handleChange('layout.verticalAlignment', e.target.value)}
          >
            <option value="top">Top</option>
            <option value="center">Center</option>
            <option value="bottom">Bottom</option>
          </select>
        </div>

        <div className="editor-field">
          <label>Horizontal Alignment</label>
          <select 
            value={section.layout.horizontalAlignment}
            onChange={(e) => handleChange('layout.horizontalAlignment', e.target.value)}
          >
            <option value="left">Left</option>
            <option value="center">Center</option>
            <option value="right">Right</option>
          </select>
        </div>
      </div>

      <div className="editor-group">
        <h3>Padding</h3>
        <div className="editor-field">
          <label>Top</label>
          <input 
            type="number"
            value={section.layout.padding.top}
            onChange={(e) => handleChange('layout.padding.top', Number(e.target.value))}
            min={0}
            max={200}
          />
        </div>
        <div className="editor-field">
          <label>Right</label>
          <input 
            type="number"
            value={section.layout.padding.right}
            onChange={(e) => handleChange('layout.padding.right', Number(e.target.value))}
            min={0}
            max={200}
          />
        </div>
        <div className="editor-field">
          <label>Bottom</label>
          <input 
            type="number"
            value={section.layout.padding.bottom}
            onChange={(e) => handleChange('layout.padding.bottom', Number(e.target.value))}
            min={0}
            max={200}
          />
        </div>
        <div className="editor-field">
          <label>Left</label>
          <input 
            type="number"
            value={section.layout.padding.left}
            onChange={(e) => handleChange('layout.padding.left', Number(e.target.value))}
            min={0}
            max={200}
          />
        </div>
      </div>
    </div>
  );
};

export default SectionEditor;