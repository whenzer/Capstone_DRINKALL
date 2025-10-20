import React from 'react';
import { sectionTemplates } from './SectionTemplates';
import type { SectionTemplate } from './SectionTemplates';

interface TemplateChooserProps {
  onSelect: (template: SectionTemplate) => void;
}

const TemplateChooser: React.FC<TemplateChooserProps> = ({ onSelect }) => {
  return (
    <div className="template-grid">
      {sectionTemplates.map(template => (
        <div
          key={template.id}
          className="template-card"
          onClick={() => onSelect(template)}
          role="button"
          tabIndex={0}
        >
          <div className="template-icon">{template.icon}</div>
          <div className="template-name">{template.name}</div>
          <div className="template-desc">{template.description}</div>
        </div>
      ))}
    </div>
  );
};

export default TemplateChooser;