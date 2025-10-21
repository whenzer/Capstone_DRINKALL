import React from 'react';

interface SectionLayoutEditorProps {
  value: {
    type?: 'flex' | 'grid' | 'absolute';
    direction?: 'vertical' | 'horizontal';
    justifyContent?: string;
    alignItems?: string;
    gap?: number;
    padding?: { top: number; right: number; bottom: number; left: number };
    gridColumns?: number;
    gridRows?: number;
    containerWidth?: 'full' | 'contained' | 'narrow';
    verticalAlignment?: 'top' | 'center' | 'bottom';
    horizontalAlignment?: 'left' | 'center' | 'right';
  };
  onChange: (value: any) => void;
}

const SectionLayoutEditor: React.FC<SectionLayoutEditorProps> = ({ value, onChange }) => {
  const defaultValue = {
    type: 'flex',
    direction: 'vertical',
    justifyContent: 'start',
    alignItems: 'start',
    gap: 16,
    padding: { top: 0, right: 0, bottom: 0, left: 0 },
    gridColumns: 3,
    gridRows: 1,
    containerWidth: 'contained',
    verticalAlignment: 'top',
    horizontalAlignment: 'left',
    ...value
  };

  const updateValue = (updates: Partial<typeof defaultValue>) => {
    onChange({ ...defaultValue, ...updates });
  };

  return (
    <div className="section-layout-editor">
      <div className="editor-row">
        <label>Layout Type</label>
        <select
          value={defaultValue.type}
          onChange={e => updateValue({ type: e.target.value as any })}
        >
          <option value="flex">Flex Layout</option>
          <option value="grid">Grid Layout</option>
          <option value="absolute">Absolute Position</option>
        </select>
      </div>

      {defaultValue.type === 'flex' && (
        <>
          <div className="editor-row">
            <label>Direction</label>
            <select
              value={defaultValue.direction}
              onChange={e => updateValue({ direction: e.target.value as any })}
            >
              <option value="vertical">Vertical</option>
              <option value="horizontal">Horizontal</option>
            </select>
          </div>

          <div className="editor-row">
            <label>Justify Content</label>
            <select
              value={defaultValue.justifyContent}
              onChange={e => updateValue({ justifyContent: e.target.value })}
            >
              <option value="start">Start</option>
              <option value="center">Center</option>
              <option value="end">End</option>
              <option value="space-between">Space Between</option>
              <option value="space-around">Space Around</option>
              <option value="space-evenly">Space Evenly</option>
            </select>
          </div>

          <div className="editor-row">
            <label>Align Items</label>
            <select
              value={defaultValue.alignItems}
              onChange={e => updateValue({ alignItems: e.target.value })}
            >
              <option value="start">Start</option>
              <option value="center">Center</option>
              <option value="end">End</option>
              <option value="stretch">Stretch</option>
            </select>
          </div>

          <div className="editor-row">
            <label>Gap</label>
            <input
              type="number"
              value={defaultValue.gap}
              onChange={e => updateValue({ gap: Number(e.target.value) })}
              min={0}
              max={100}
            />
          </div>
        </>
      )}

      {defaultValue.type === 'grid' && (
        <>
          <div className="editor-row">
            <label>Grid Columns</label>
            <input
              type="number"
              value={defaultValue.gridColumns}
              onChange={e => updateValue({ gridColumns: Number(e.target.value) })}
              min={1}
              max={12}
            />
          </div>

          <div className="editor-row">
            <label>Grid Rows</label>
            <input
              type="number"
              value={defaultValue.gridRows}
              onChange={e => updateValue({ gridRows: Number(e.target.value) })}
              min={1}
              max={12}
            />
          </div>

          <div className="editor-row">
            <label>Gap</label>
            <input
              type="number"
              value={defaultValue.gap}
              onChange={e => updateValue({ gap: Number(e.target.value) })}
              min={0}
              max={100}
            />
          </div>
        </>
      )}

      <div className="editor-row">
        <label>Container Width</label>
        <select
          value={defaultValue.containerWidth}
          onChange={e => updateValue({ containerWidth: e.target.value as any })}
        >
          <option value="full">Full Width</option>
          <option value="contained">Contained</option>
          <option value="narrow">Narrow</option>
        </select>
      </div>

      <div className="editor-row">
        <label>Vertical Alignment</label>
        <select
          value={defaultValue.verticalAlignment}
          onChange={e => updateValue({ verticalAlignment: e.target.value as any })}
        >
          <option value="top">Top</option>
          <option value="center">Center</option>
          <option value="bottom">Bottom</option>
        </select>
      </div>

      <div className="editor-row">
        <label>Horizontal Alignment</label>
        <select
          value={defaultValue.horizontalAlignment}
          onChange={e => updateValue({ horizontalAlignment: e.target.value as any })}
        >
          <option value="left">Left</option>
          <option value="center">Center</option>
          <option value="right">Right</option>
        </select>
      </div>

      <div className="editor-group">
        <h5>Padding</h5>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
          <div className="editor-row">
            <label>Top</label>
            <input
              type="number"
              value={defaultValue.padding.top}
              onChange={e => updateValue({ 
                padding: { ...defaultValue.padding, top: Number(e.target.value) }
              })}
              min={0}
              max={200}
            />
          </div>
          <div className="editor-row">
            <label>Right</label>
            <input
              type="number"
              value={defaultValue.padding.right}
              onChange={e => updateValue({ 
                padding: { ...defaultValue.padding, right: Number(e.target.value) }
              })}
              min={0}
              max={200}
            />
          </div>
          <div className="editor-row">
            <label>Bottom</label>
            <input
              type="number"
              value={defaultValue.padding.bottom}
              onChange={e => updateValue({ 
                padding: { ...defaultValue.padding, bottom: Number(e.target.value) }
              })}
              min={0}
              max={200}
            />
          </div>
          <div className="editor-row">
            <label>Left</label>
            <input
              type="number"
              value={defaultValue.padding.left}
              onChange={e => updateValue({ 
                padding: { ...defaultValue.padding, left: Number(e.target.value) }
              })}
              min={0}
              max={200}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default SectionLayoutEditor;