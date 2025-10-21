import React from 'react';
import registry from './registry';
import './ComponentChooser.css';

interface ComponentChooserProps {
  onSelect: (type: string, variant?: string) => void;
  onCancel: () => void;
}

const ComponentChooser: React.FC<ComponentChooserProps> = ({ onSelect, onCancel }) => {
  const categories = registry.getByCategory();

  return (
    <div className="component-chooser">
      <div className="component-chooser-content">
        <h3>Add Component</h3>
        <p className="chooser-desc">Choose a component type to add to your section.</p>
        
        <div className="component-grid">
          {Object.entries(categories).map(([category, components]) => (
            <div key={category} className="component-category">
              <h4 className="category-name">{category}</h4>
              <div className="component-group">
                {components.map(component => (
                  <button
                    key={component.type}
                    className="component-choice"
                    onClick={() => onSelect(component.type)}
                  >
                    <div className="component-preview">
                      {component.preview?.({
                        ...Object.fromEntries(
                          component.properties.map(prop => [prop.name, prop.defaultValue])
                        )
                      })}
                    </div>
                    {component.label}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="chooser-actions">
          <button className="btn-secondary" onClick={onCancel}>Cancel</button>
        </div>
      </div>
    </div>
  );
};

export default ComponentChooser;