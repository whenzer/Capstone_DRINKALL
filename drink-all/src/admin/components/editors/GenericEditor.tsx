import React from 'react';

interface PropertyDefinition {
  name: string;
  type: 'text' | 'number' | 'color' | 'select' | 'boolean' | 'range';
  label: string;
  defaultValue?: any;
  options?: Array<{ label: string; value: any }>;
  min?: number;
  max?: number;
  step?: number;
}

interface ComponentDefinition {
  type: string;
  label: string;
  properties: PropertyDefinition[];
  preview?: (props: any) => React.ReactNode;
}

interface GenericEditorProps {
  definition: ComponentDefinition;
  value: any;
  onChange: (value: any) => void;
}

const GenericEditor: React.FC<GenericEditorProps> = ({ definition, value, onChange }) => {
  const updateProperty = (name: string, newValue: any) => {
    onChange({
      ...value,
      [name]: newValue
    });
  };

  const renderPropertyEditor = (prop: PropertyDefinition) => {
    const currentValue = value[prop.name] ?? prop.defaultValue;

    switch (prop.type) {
      case 'text':
        return (
          <input
            type="text"
            value={currentValue || ''}
            onChange={e => updateProperty(prop.name, e.target.value)}
            className="editor-input"
            placeholder={`Enter ${prop.label.toLowerCase()}`}
          />
        );

      case 'number':
        return (
          <input
            type="number"
            value={currentValue || 0}
            onChange={e => updateProperty(prop.name, Number(e.target.value))}
            className="editor-input"
            min={prop.min}
            max={prop.max}
            step={prop.step}
          />
        );

      case 'color':
        return (
          <div className="color-input">
            <input
              type="color"
              value={currentValue || '#000000'}
              onChange={e => updateProperty(prop.name, e.target.value)}
            />
            <input
              type="text"
              value={currentValue || '#000000'}
              onChange={e => updateProperty(prop.name, e.target.value)}
              placeholder="#000000"
              className="editor-input"
            />
          </div>
        );

      case 'select':
        return (
          <select
            value={currentValue || ''}
            onChange={e => updateProperty(prop.name, e.target.value)}
            className="editor-select"
          >
            {prop.options?.map(opt => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        );

      case 'boolean':
        return (
          <label className="checkbox-label">
            <input
              type="checkbox"
              checked={currentValue || false}
              onChange={e => updateProperty(prop.name, e.target.checked)}
            />
            <span>{prop.label}</span>
          </label>
        );

      case 'range':
        return (
          <div className="range-input">
            <input
              type="range"
              value={currentValue ?? (prop.min || 0)}
              onChange={e => updateProperty(prop.name, Number(e.target.value))}
              min={prop.min}
              max={prop.max}
              step={prop.step}
            />
            <span>{currentValue}</span>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="generic-editor">
      {definition.preview && (
        <div className="editor-preview">
          {definition.preview(value)}
        </div>
      )}
      
      <div className="editor-properties">
        {definition.properties.map(prop => (
          <div key={prop.name} className="editor-field">
            <label>{prop.label}</label>
            {renderPropertyEditor(prop)}
          </div>
        ))}
      </div>
    </div>
  );
};

export default GenericEditor;