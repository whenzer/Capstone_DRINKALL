import React, { useState } from 'react';
import BackgroundEditor from './editors/BackgroundEditor';
import ComponentChooser from './ComponentChooser';
import GenericEditor from './GenericEditor';
import SectionLayoutEditor from './editors/SectionLayoutEditor';
import registry from './registry';
import '../../styles/editors.css';
import '../../styles/component-chooser.css';
import '../../styles/quick-editor.css';
import '../../styles/component-editors.css';
import '../../styles/section-layout-editor.css';

interface QuickEditorProps {
  section: any;
  onUpdate: (updates: any) => void;
  onSave?: () => Promise<void> | void;
}

// A simplified editor focused on common tasks
const QuickEditor: React.FC<QuickEditorProps> = ({ section, onUpdate, onSave }) => {
  const [showComponentChooser, setShowComponentChooser] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState<null | { kind: 'success' | 'error'; message?: string }>(null);
  const [openComponents, setOpenComponents] = useState<Record<string, boolean>>({});

  const addComponent = (type: string, variant?: string) => {
    // Get component definition from registry
    const definition = registry.get(type);
    if (!definition) return;

    // Create default props from property definitions
    const defaultProps = definition.properties.reduce((props, prop) => {
      props[prop.name] = prop.defaultValue;
      return props;
    }, {} as Record<string, any>);

    // Create new component
    const newComponent = {
      id: `cmp_${section.id}_${Date.now()}`,
      type,
      props: {
        ...defaultProps,
        ...(variant ? { variant } : {})
      },
      layout: {
        posMode: 'normal',
        x: 0,
        y: 0,
        align: 'left',
        width: 0,
        height: 0,
        zIndex: 0,
        widthUnit: '%',
        heightUnit: 'px'
      },
      animation: {
        name: '',
        duration: 0.6,
        delay: 0,
        iteration: 1
      },
      children: []
    };

    onUpdate({
      components: [...(section.components || []), newComponent]
    });
    setShowComponentChooser(false);
  };

  const handleSave = async () => {
    if (!onSave) return;
    try {
      setSaving(true);
      setSaveStatus(null);
      await Promise.resolve(onSave());
      setSaveStatus({ kind: 'success', message: 'Saved' });
      // Auto-clear success after a short delay
      setTimeout(() => setSaveStatus(null), 2000);
    } catch (e) {
      const msg = (e as Error)?.message || 'Failed to save';
      setSaveStatus({ kind: 'error', message: msg });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="quick-editor">
      {/* Section Layout Controls */}
      <div className="editor-group">
        <h4>Layout</h4>
        <SectionLayoutEditor
          value={section.layout || {}}
          onChange={(layout) => onUpdate({ layout })}
        />
      </div>

      {/* Background Controls */}
      <div className="editor-group">
        <h4>Background</h4>
        <BackgroundEditor
          value={section.background || {}}
          onChange={(background) => onUpdate({ background })}
        />
      </div>

      {/* Components */}
      <div className="editor-group">
        <h4>Components</h4>
        {(section.components || []).map((c: any, idx: number) => {
          const isOpen = openComponents[c.id] ?? (idx === 0); // open first by default
          return (
            <div key={c.id} className="component-wrapper" style={{ border: '1px solid #eee', borderRadius: 8, marginBottom: 10 }}>
              <div className="component-header" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 10px', background: '#f9fafb', borderBottom: '1px solid #eee', borderTopLeftRadius: 8, borderTopRightRadius: 8 }}>
                <button
                  className="btn-icon"
                  onClick={() => setOpenComponents(prev => ({ ...prev, [c.id]: !isOpen }))}
                  title={isOpen ? 'Collapse' : 'Expand'}
                  aria-label={isOpen ? 'Collapse component editor' : 'Expand component editor'}
                >
                  {isOpen ? '▾' : '▸'}
                </button>
                <div style={{ flex: 1, paddingLeft: 8, fontWeight: 600 }}>
                  {c.type}
                </div>
                <div className="component-actions" style={{ display: 'flex', gap: 6 }}>
                  <button
                    className="btn-icon"
                    onClick={() => {
                      onUpdate({
                        components: section.components.filter((comp: any) => comp.id !== c.id)
                      });
                      setOpenComponents(prev => {
                        const next = { ...prev };
                        delete next[c.id];
                        return next;
                      });
                    }}
                    title="Delete component"
                  >
                    ×
                  </button>
                </div>
              </div>

              {isOpen && (
                <div className="component-body" style={{ padding: 12 }}>
                  <GenericEditor
                    type={c.type}
                    value={c.props || {}}
                    onChange={(value) => {
                      const components = section.components.map((comp: any) => {
                        if (comp.id === c.id) {
                          return {
                            ...comp,
                            props: value
                          };
                        }
                        return comp;
                      });
                      onUpdate({ components });
                    }}
                  />
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="editor-group">
        <h4>Components</h4>
        <button 
          className="btn-secondary"
          style={{ width: '100%', marginBottom: 16 }}
          onClick={() => setShowComponentChooser(true)}
        >
          + Add Component
        </button>
      </div>

      {onSave && (
        <div className="editor-actions" style={{ gap: 12, alignItems: 'center' }}>
          <button className="btn-primary" onClick={handleSave} disabled={saving}>
            {saving ? 'Saving…' : 'Save Changes'}
          </button>
          {saveStatus && (
            <div className={`save-status ${saveStatus.kind === 'success' ? 'save-success' : 'save-error'}`}>
              {saveStatus.kind === 'success' ? 'Saved successfully' : (saveStatus.message || 'Failed to save')}
            </div>
          )}
        </div>
      )}

      {showComponentChooser && (
        <ComponentChooser
          onSelect={addComponent}
          onCancel={() => setShowComponentChooser(false)}
        />
      )}
    </div>
  );
};

export default QuickEditor;