import React, { useState, useRef } from 'react';
import BackgroundEditor from './editors/BackgroundEditor';
import ComponentChooser from './ComponentChooser';
import GenericEditor from './GenericEditor';
import SectionLayoutEditor from './editors/SectionLayoutEditor';
import registry from './registry';
import ColorWithAlpha from './ColorWithAlpha';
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

// Hoisted recursive component editor to keep a stable component identity across renders
type Comp = any;
interface ComponentEditorProps {
  comp: Comp;
  index: number;
  isOpen: boolean;
  getIsOpen: (id: string) => boolean;
  setOpen: (id: string, open: boolean) => void;
  reorderById: (id: string, dir: -1 | 1) => void;
  removeById: (id: string) => void;
  updatePropsById: (id: string, newProps: Record<string, any>) => void;
  updateComponentById: (id: string, updater: (c: any) => any) => void;
  setChildChooserFor: (id: string) => void;
  // DnD
  draggingId: string | null;
  onDragStartComp: (id: string) => void;
  onDragEndComp: () => void;
  onDropIntoComp: (sourceId: string, targetId: string) => void;
}

const ComponentEditor: React.FC<ComponentEditorProps> = ({
  comp,
  index: _index,
  isOpen,
  getIsOpen,
  setOpen,
  reorderById,
  removeById,
  updatePropsById,
  updateComponentById,
  setChildChooserFor,
  draggingId,
  onDragStartComp,
  onDragEndComp,
  onDropIntoComp,
}) => {
  const isContainer = comp.type === 'container';
  const isDragging = draggingId === comp.id;
  // Treat any component that already has a children array as a container
  const canAcceptDrop = isContainer || Array.isArray(comp.children);
  const pointerRef = useRef<any>({ active: false, started: false, startX: 0, startY: 0, ghost: null });
  return (
      <div
      data-component-id={comp.id}
      className="component-wrapper"
      onDragOver={(e) => {
        if (canAcceptDrop) {
          e.preventDefault();
          try { (e.dataTransfer as any).dropEffect = 'move'; } catch {}
        }
      }}
      onDrop={(e) => {
        if (!canAcceptDrop) return;
        e.preventDefault();
        try {
          const sid = e.dataTransfer.getData('application/x-component-id') || e.dataTransfer.getData('text/plain');
          if (sid && sid !== comp.id) onDropIntoComp(sid, comp.id);
        } catch {
          // ignore
        }
      }}
    >
      <div
        className="component-header"
        draggable
        onDragStart={(e) => {
          try {
            e.dataTransfer.setData('application/x-component-id', comp.id);
            e.dataTransfer.setData('text/plain', comp.id);
            (e.dataTransfer as any).effectAllowed = 'move';
            const img = new Image();
            img.src = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVQIW2P8//8/AwAI/AL+uR8F9QAAAABJRU5ErkJggg==';
            e.dataTransfer.setDragImage(img, 0, 0);
          } catch {}
          onDragStartComp(comp.id);
        }}
        onDragEnd={() => onDragEndComp()}
        onPointerDown={(e) => {
          if (e.button !== 0) return;
          const p = pointerRef.current;
          p.active = true;
          p.started = false;
          p.startX = e.clientX;
          p.startY = e.clientY;
          const onMove = (ev: PointerEvent) => {
            if (!p.active) return;
            const dx = ev.clientX - p.startX;
            const dy = ev.clientY - p.startY;
            const dist = Math.sqrt(dx * dx + dy * dy);
            if (!p.started && dist > 6) {
              p.started = true;
              onDragStartComp(comp.id);
              const ghost = document.createElement('div');
              ghost.className = 'drag-ghost';
              ghost.textContent = comp.type || '';
              Object.assign(ghost.style, {
                position: 'fixed',
                left: ev.clientX + 'px',
                top: ev.clientY + 'px',
                transform: 'translate(8px,8px)',
                pointerEvents: 'none',
                zIndex: '9999',
                padding: '6px 10px',
                background: '#0ea5e9',
                color: '#fff',
                borderRadius: '6px',
                boxShadow: '0 4px 12px rgba(2,6,23,0.2)'
              });
              document.body.appendChild(ghost);
              p.ghost = ghost;
            }
            if (p.started && p.ghost) {
              p.ghost.style.left = ev.clientX + 'px';
              p.ghost.style.top = ev.clientY + 'px';
            }
          };
          const onUp = (ev: PointerEvent) => {
            if (!p.active) return;
            if (p.started) {
              let el = document.elementFromPoint(ev.clientX, ev.clientY) as HTMLElement | null;
              let targetId: string | null = null;
              while (el) {
                if (el.dataset && (el as any).dataset.componentId) { targetId = (el as any).dataset.componentId; break; }
                el = el.parentElement;
              }
              if (targetId && targetId !== comp.id) {
                onDropIntoComp(comp.id, targetId);
              } else {
                onDropIntoComp(comp.id, '__root');
              }
              if (p.ghost) { p.ghost.remove(); p.ghost = null; }
              onDragEndComp();
            }
            p.active = false; p.started = false;
            document.removeEventListener('pointermove', onMove);
            document.removeEventListener('pointerup', onUp);
          };
          document.addEventListener('pointermove', onMove);
          document.addEventListener('pointerup', onUp);
          try { (e.target as Element).setPointerCapture?.(e.pointerId); } catch {}
        }}
        style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 10px', background: isDragging ? '#eef6ff' : '#f9fafb', borderBottom: '1px solid #eee', borderTopLeftRadius: 8, borderTopRightRadius: 8, cursor: 'grab', userSelect: 'none' }}
      >
        <span className="drag-handle"
          role="button"
          aria-label="Drag to move"
          title="Drag to move"
          draggable={false}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: 36,
            height: 36,
            borderRadius: 6,
            marginRight: 8,
            color: '#6b7280',
            cursor: 'grab',
            userSelect: 'none',
          }}
        >
          ⋮⋮
        </span>
        <button
          className="btn-icon"
          draggable={false}
          onClick={() => setOpen(comp.id, !isOpen)}
          title={isOpen ? 'Collapse' : 'Expand'}
          aria-label={isOpen ? 'Collapse component editor' : 'Expand component editor'}
        >
          {isOpen ? '▾' : '▸'}
        </button>
        <div style={{ flex: 1, paddingLeft: 8, fontWeight: 600 }}>
          {/** Header badges: className, margin, padding, boxShadow, z-index */}
          {(() => {
            const badges: React.ReactNode[] = [];
            // class name
            if (comp.props?.className) {
              badges.push(
                <div key="cls" style={{ fontSize: 12, color: '#6b7280', background: '#f3f4f6', padding: '2px 6px', borderRadius: 6 }}>
                  {comp.props.className}
                </div>
              );
            }
            // margin
            const m = comp.props?.margin || {};
            if (m && (m.top || m.right || m.bottom || m.left)) {
              const mt = m.top ?? 0; const mr = m.right ?? 0; const mb = m.bottom ?? 0; const ml = m.left ?? 0;
              badges.push(<div key="m" style={{ fontSize: 12, color: '#374151', background: '#eef2ff', padding: '2px 6px', borderRadius: 6 }}>m:{mt} {mr} {mb} {ml}</div>);
            }
            // padding
            const p = comp.props?.padding || {};
            if (p && (p.top || p.right || p.bottom || p.left)) {
              const pt = p.top ?? 0; const pr = p.right ?? 0; const pb = p.bottom ?? 0; const pl = p.left ?? 0;
              badges.push(<div key="p" style={{ fontSize: 12, color: '#374151', background: '#f0fdf4', padding: '2px 6px', borderRadius: 6 }}>p:{pt} {pr} {pb} {pl}</div>);
            }
            // box shadow
            const bs = comp.props?.boxShadow || {};
            if (bs && ((bs.x && bs.x !== 0) || (bs.y && bs.y !== 0) || (bs.blur && bs.blur !== 0) || (bs.spread && bs.spread !== 0))) {
              const bx = bs.x ?? 0; const by = bs.y ?? 0; const bblur = bs.blur ?? 0; const bsp = bs.spread ?? 0;
              badges.push(<div key="bs" style={{ fontSize: 12, color: '#374151', background: '#fff7ed', padding: '2px 6px', borderRadius: 6 }}>bs:{bx} {by} {bblur} {bsp}</div>);
            }
            // z-index (from layout)
            const z = comp.layout?.zIndex;
            if (typeof z === 'number') {
              badges.push(<div key="z" style={{ fontSize: 12, color: '#374151', background: '#f8fafc', padding: '2px 6px', borderRadius: 6 }}>z:{z}</div>);
            }

            return (
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <div>{comp.type}</div>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>{badges}</div>
              </div>
            );
          })()}
        </div>
        <div className="component-actions" style={{ display: 'flex', gap: 6 }}>
          <button className="btn-icon" draggable={false} title="Move up" onClick={() => reorderById(comp.id, -1)}>↑</button>
          <button className="btn-icon" draggable={false} title="Move down" onClick={() => reorderById(comp.id, 1)}>↓</button>
          <button className="btn-icon" draggable={false} onClick={() => removeById(comp.id)} title="Delete component">×</button>
        </div>
      </div>
       {isOpen && (
        <div className="component-body" style={{ padding: 12, position: 'relative' }}>
          {canAcceptDrop && draggingId && draggingId !== comp.id && (
            <div
              onDragOver={(e) => { e.preventDefault(); try { (e.dataTransfer as any).dropEffect = 'move'; } catch {} }}
              onDrop={(e) => { e.preventDefault(); let sid = draggingId as string; try { sid = e.dataTransfer.getData('application/x-component-id') || e.dataTransfer.getData('text/plain') || draggingId as string; } catch {}; if (sid && sid !== comp.id) onDropIntoComp(sid, comp.id); }}
              style={{ position: 'absolute', inset: 0, zIndex: 1, border: '2px dashed #93c5fd', borderRadius: 8, background: 'rgba(239,246,255,0.6)' }}
            />
          )}
          {canAcceptDrop && draggingId && draggingId !== comp.id && (
            <div style={{ marginBottom: 8, padding: '6px 8px', background: '#eff6ff', color: '#1d4ed8', border: '1px dashed #93c5fd', borderRadius: 6 }}>
              Drop here to make dragged component a child
            </div>
          )}
          {/* Common properties for all components */}
          <div className="editor-group" style={{ marginBottom: 12 }}>
            <h5 style={{ margin: '6px 0 8px' }}>Common</h5>
            {/* Click Link */}
            <div className="editor-row" style={{ alignItems: 'center', gap: 8 }}>
              <label style={{ minWidth: 100 }}>Link (on click)</label>
              <input
                type="text"
                placeholder="https://example.com or /shop"
                value={String(comp.props?.onClickUrl ?? '')}
                onChange={(e) => updatePropsById(comp.id, { ...(comp.props || {}), onClickUrl: e.target.value })}
                style={{ flex: 1 }}
              />
              <label style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <input
                  type="checkbox"
                  checked={!!comp.props?.onClickNewTab}
                  onChange={(e) => updatePropsById(comp.id, { ...(comp.props || {}), onClickNewTab: e.target.checked })}
                />
                New tab
              </label>
            </div>
            {/* Opacity */}
            <div className="editor-row" style={{ alignItems: 'center' }}>
              <label style={{ minWidth: 100 }}>Opacity</label>
              <input
                type="range"
                min={0}
                max={100}
                step={1}
                value={Math.round(((comp.props?.opacity ?? 1) as number) * 100)}
                onChange={(e) => {
                  const pct = Number(e.target.value);
                  const val = Math.max(0, Math.min(100, pct)) / 100;
                  updatePropsById(comp.id, { ...(comp.props || {}), opacity: val });
                }}
                style={{ flex: 1, margin: '0 8px' }}
              />
              <div style={{ width: 42, textAlign: 'right', color: '#555' }}>{Math.round(((comp.props?.opacity ?? 1) as number) * 100)}%</div>
            </div>
            {/* Isolate opacity (don’t affect children) */}
            <div className="editor-row" style={{ alignItems: 'center', gap: 8, marginTop: 8 }}>
              <label style={{ minWidth: 100 }}>Isolate opacity</label>
              <label style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <input
                  type="checkbox"
                  checked={!!comp.props?.isolateOpacity}
                  onChange={(e) => updatePropsById(comp.id, { ...(comp.props || {}), isolateOpacity: e.target.checked })}
                />
                Don’t affect children
              </label>
            </div>

            {/* Class names: allow adding space-separated CSS classes for any component */}
            <div className="editor-row" style={{ alignItems: 'center', gap: 8, marginTop: 8 }}>
              <label style={{ minWidth: 100 }}>Class names</label>
              <input
                type="text"
                placeholder="e.g. hero large center"
                value={comp.props?.className ?? ''}
                onChange={(e) => updatePropsById(comp.id, { ...(comp.props || {}), className: e.target.value })}
                style={{ flex: 1 }}
              />
              <div style={{ fontSize: 12, color: '#6b7280', marginLeft: 8 }}>Space-separated</div>
            </div>

            {/* z-index */}
            <div className="editor-row" style={{ alignItems: 'center', gap: 8, marginTop: 8 }}>
              <label style={{ minWidth: 100 }}>z-index</label>
              <input
                type="number"
                value={typeof comp.layout?.zIndex === 'number' ? comp.layout.zIndex : 0}
                onChange={(e) => {
                  const v = Number(e.target.value) || 0;
                  updateComponentById(comp.id, (c) => ({ ...c, layout: { ...(c.layout || {}), zIndex: v } }));
                }}
                style={{ width: 120 }}
              />
              <div style={{ fontSize: 12, color: '#6b7280', marginLeft: 8 }}>Higher = on top</div>
            </div>

            {/* Position mode (normal vs absolute) to help z-index take effect */}
            <div className="editor-row" style={{ alignItems: 'center', gap: 8, marginTop: 8 }}>
              <label style={{ minWidth: 100 }}>Position</label>
              <select
                value={(comp.layout?.posMode as any) || 'normal'}
                onChange={(e) => updateComponentById(comp.id, (c) => ({ ...c, layout: { ...(c.layout || {}), posMode: e.target.value } }))}
                style={{ width: 160 }}
              >
                <option value="normal">Normal</option>
                <option value="absolute">Absolute</option>
              </select>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginLeft: 8 }}>
                <div style={{ fontSize: 12, color: '#6b7280' }}>Absolute lets z-index stack over siblings</div>
                <div title="Why doesn't z-index work? If a parent has transform, filter, or opacity it creates a new stacking context. Use Absolute positioning to reliably layer over siblings or move decorative transforms to inner elements." style={{ fontSize: 12, color: '#9ca3af', cursor: 'help' }}>❔</div>
              </div>
            </div>

            {/* Overlay / Portal option to render this component into a top-level overlay to escape stacking contexts */}
            <div className="editor-row" style={{ alignItems: 'center', gap: 8, marginTop: 8 }}>
              <label style={{ minWidth: 100 }}>Overlay</label>
              <label style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <input
                  type="checkbox"
                  checked={!!comp.layout?.portal}
                  onChange={(e) => updateComponentById(comp.id, (c) => ({ ...c, layout: { ...(c.layout || {}), portal: e.target.checked } }))}
                />
                Render in top-level overlay (escapes parent stacking contexts)
              </label>
            </div>

            {/* Absolute position coordinates */}
            {comp.layout?.posMode === 'absolute' && (
              <div className="editor-row" style={{ alignItems: 'center', gap: 8, marginTop: 8 }}>
                <label style={{ minWidth: 100 }}>X / Y (%)</label>
                <input type="number" value={typeof comp.layout?.x === 'number' ? comp.layout.x : 0} onChange={(e) => updateComponentById(comp.id, (c) => ({ ...c, layout: { ...(c.layout || {}), x: Number(e.target.value) } }))} style={{ width: 80 }} />
                <input type="number" value={typeof comp.layout?.y === 'number' ? comp.layout.y : 0} onChange={(e) => updateComponentById(comp.id, (c) => ({ ...c, layout: { ...(c.layout || {}), y: Number(e.target.value) } }))} style={{ width: 80 }} />
              </div>
            )}

            {/* Animation */}
            <div className="editor-row" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: 8, alignItems: 'center' }}>
              <div>
                <label>Animation</label>
                <select
                  value={comp.animation?.name || ''}
                  onChange={(e) => {
                    const name = e.target.value;
                    const curr = comp.animation || {};
                    const next = { name, duration: curr.duration ?? 0.6, delay: curr.delay ?? 0, iteration: curr.iteration ?? 1 };
                    updateComponentById(comp.id, (c) => ({ ...c, animation: next }));
                  }}
                  style={{ width: '100%' }}
                >
                  <option value="">None</option>
                  <option value="fadeIn">Fade In</option>
                  <option value="slideUp">Slide Up</option>
                  <option value="slideDown">Slide Down</option>
                  <option value="zoomIn">Zoom In</option>
                  <option value="bounceIn">Bounce In</option>
                  <option value="fadeInUp">Fade In Up</option>
                  <option value="fadeInDown">Fade In Down</option>
                  <option value="fadeInLeft">Fade In Left</option>
                  <option value="fadeInRight">Fade In Right</option>
                  <option value="slideLeft">Slide Left</option>
                  <option value="slideRight">Slide Right</option>
                  <option value="rotateIn">Rotate In</option>
                  <option value="flipInX">Flip In X</option>
                  <option value="flipInY">Flip In Y</option>
                  <option value="lightSpeedIn">Light Speed In</option>
                  <option value="rollIn">Roll In</option>
                  <option value="zoomOut">Zoom Out</option>
                  <option value="bounceInLeft">Bounce In Left</option>
                  <option value="bounceInRight">Bounce In Right</option>
                  <option value="bounceInUp">Bounce In Up</option>
                  <option value="bounceInDown">Bounce In Down</option>
                </select>
              </div>
              <div>
                <label>Duration (s)</label>
                <input
                  type="number"
                  min={0}
                  step={0.1}
                  value={typeof comp.animation?.duration === 'number' ? comp.animation.duration : 0.6}
                  onChange={(e) => {
                    const val = Number(e.target.value);
                    const curr = comp.animation || {};
                    const next = { ...curr, duration: isNaN(val) ? 0.6 : val };
                    updateComponentById(comp.id, (c) => ({ ...c, animation: next }));
                  }}
                />
              </div>
              <div>
                <label>Delay (s)</label>
                <input
                  type="number"
                  min={0}
                  step={0.1}
                  value={typeof comp.animation?.delay === 'number' ? comp.animation.delay : 0}
                  onChange={(e) => {
                    const val = Number(e.target.value);
                    const curr = comp.animation || {};
                    const next = { ...curr, delay: isNaN(val) ? 0 : val };
                    updateComponentById(comp.id, (c) => ({ ...c, animation: next }));
                  }}
                />
              </div>
              <div>
                <label>Iterations</label>
                <input
                  type="text"
                  value={String((comp.animation?.iteration ?? 1))}
                  onChange={(e) => {
                    const raw = e.target.value.trim();
                    const nextIter = raw.toLowerCase() === 'infinite' ? 'infinite' : (Number.isFinite(Number(raw)) ? Number(raw) : 1);
                    const curr = comp.animation || {};
                    const next = { ...curr, iteration: nextIter } as any;
                    updateComponentById(comp.id, (c) => ({ ...c, animation: next }));
                  }}
                  placeholder="1 or infinite"
                />
              </div>
              <div>
                <label>Engine</label>
                <select
                  value={comp.animation?.engine || ''}
                  onChange={(e) => {
                    const engine = e.target.value || undefined;
                    const curr = comp.animation || {};
                    const next = { ...curr, engine, engineConfig: curr.engineConfig || {} };
                    updateComponentById(comp.id, (c) => ({ ...c, animation: next }));
                  }}
                >
                  <option value="">Default (CSS/JS)</option>
                  <option value="framer-motion">Framer Motion</option>
                  <option value="react-spring">React Spring</option>
                  <option value="gsap">GSAP</option>
                  <option value="motionone">Motion One</option>
                  <option value="lottie">Lottie (Lottie files)</option>
                  <option value="animejs">anime.js</option>
                  <option value="react-transition-group">React Transition Group</option>
                </select>
              </div>
            </div>

            {/* Component animation triggers */}
            <div className="editor-row" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8, alignItems: 'center', marginTop: 8 }}>
              <div>
                <label>Trigger</label>
                <select
                  value={comp?.animation?.trigger || 'immediate'}
                  onChange={(e) => {
                    const curr = comp.animation || {};
                    const next = { ...curr, trigger: e.target.value };
                    updateComponentById(comp.id, (c) => ({ ...c, animation: next }));
                  }}
                >
                  <option value="none">None</option>
                  <option value="immediate">Immediate</option>
                  <option value="on-scroll-into-view">While scrolling into view</option>
                  <option value="once-on-visible">Once when visible</option>
                  <option value="hover">On mouse hover</option>
                </select>
              </div>
              <div>
                <label>Visibility Threshold</label>
                <input
                  type="number"
                  min={0}
                  max={1}
                  step={0.05}
                  value={typeof comp?.animation?.threshold === 'number' ? comp.animation.threshold : 0.2}
                  onChange={(e) => {
                    const curr = comp.animation || {};
                    const next = { ...curr, threshold: Number(e.target.value) };
                    updateComponentById(comp.id, (c) => ({ ...c, animation: next }));
                  }}
                />
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <input
                    type="checkbox"
                    checked={!!comp?.animation?.once}
                    onChange={(e) => {
                      const curr = comp.animation || {};
                      const next = { ...curr, once: e.target.checked };
                      updateComponentById(comp.id, (c) => ({ ...c, animation: next }));
                    }}
                  />
                  Play once
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <input
                    type="checkbox"
                    checked={!!comp?.animation?.hoverReset}
                    onChange={(e) => {
                      const curr = comp.animation || {};
                      const next = { ...curr, hoverReset: e.target.checked };
                      updateComponentById(comp.id, (c) => ({ ...c, animation: next }));
                    }}
                  />
                  Restart on hover
                </label>
              </div>
            </div>

            {/* While Hover Animation */}
            {comp?.animation?.engine === 'framer-motion' && (
              <div className="editor-group" style={{ marginTop: 8 }}>
                <h5 style={{ margin: '6px 0 8px' }}>While Hover (Framer Motion)</h5>
                <div className="editor-row" style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 8, alignItems: 'center' }}>
                  <div>
                    <label>Scale</label>
                    <input
                      type="number"
                      step={0.1}
                      min={0}
                      placeholder="1.0"
                      value={comp.animation?.whileHover?.scale ?? ''}
                      onChange={(e) => {
                        const curr = comp.animation || {};
                        const next = { ...curr, whileHover: { ...(curr.whileHover || {}), scale: e.target.value === '' ? undefined : Number(e.target.value) } };
                        updateComponentById(comp.id, (c) => ({ ...c, animation: next }));
                      }}
                    />
                  </div>
                  <div>
                    <label>Rotate</label>
                    <input
                      type="number"
                      step={1}
                      placeholder="0"
                      value={comp.animation?.whileHover?.rotate ?? ''}
                      onChange={(e) => {
                        const curr = comp.animation || {};
                        const next = { ...curr, whileHover: { ...(curr.whileHover || {}), rotate: e.target.value === '' ? undefined : Number(e.target.value) } };
                        updateComponentById(comp.id, (c) => ({ ...c, animation: next }));
                      }}
                    />
                  </div>
                  <div>
                    <label>X</label>
                    <input
                      type="number"
                      step={1}
                      placeholder="0"
                      value={comp.animation?.whileHover?.x ?? ''}
                      onChange={(e) => {
                        const curr = comp.animation || {};
                        const next = { ...curr, whileHover: { ...(curr.whileHover || {}), x: e.target.value === '' ? undefined : Number(e.target.value) } };
                        updateComponentById(comp.id, (c) => ({ ...c, animation: next }));
                      }}
                    />
                  </div>
                  <div>
                    <label>Y</label>
                    <input
                      type="number"
                      step={1}
                      placeholder="0"
                      value={comp.animation?.whileHover?.y ?? ''}
                      onChange={(e) => {
                        const curr = comp.animation || {};
                        const next = { ...curr, whileHover: { ...(curr.whileHover || {}), y: e.target.value === '' ? undefined : Number(e.target.value) } };
                        updateComponentById(comp.id, (c) => ({ ...c, animation: next }));
                      }}
                    />
                  </div>
                  <div>
                    <label>Opacity</label>
                    <input
                      type="number"
                      step={0.1}
                      min={0}
                      max={1}
                      placeholder="1.0"
                      value={comp.animation?.whileHover?.opacity ?? ''}
                      onChange={(e) => {
                        const curr = comp.animation || {};
                        const next = { ...curr, whileHover: { ...(curr.whileHover || {}), opacity: e.target.value === '' ? undefined : Number(e.target.value) } };
                        updateComponentById(comp.id, (c) => ({ ...c, animation: next }));
                      }}
                    />
                  </div>
                </div>
              </div>
            )}

            {/* While Tap Animation */}
            {comp?.animation?.engine === 'framer-motion' && (
              <div className="editor-group" style={{ marginTop: 8 }}>
                <h5 style={{ margin: '6px 0 8px' }}>While Tap (Framer Motion)</h5>
                <div className="editor-row" style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 8, alignItems: 'center' }}>
                  <div>
                    <label>Scale</label>
                    <input
                      type="number"
                      step={0.1}
                      min={0}
                      placeholder="1.0"
                      value={comp.animation?.whileTap?.scale ?? ''}
                      onChange={(e) => {
                        const curr = comp.animation || {};
                        const next = { ...curr, whileTap: { ...(curr.whileTap || {}), scale: e.target.value === '' ? undefined : Number(e.target.value) } };
                        updateComponentById(comp.id, (c) => ({ ...c, animation: next }));
                      }}
                    />
                  </div>
                  <div>
                    <label>Rotate</label>
                    <input
                      type="number"
                      step={1}
                      placeholder="0"
                      value={comp.animation?.whileTap?.rotate ?? ''}
                      onChange={(e) => {
                        const curr = comp.animation || {};
                        const next = { ...curr, whileTap: { ...(curr.whileTap || {}), rotate: e.target.value === '' ? undefined : Number(e.target.value) } };
                        updateComponentById(comp.id, (c) => ({ ...c, animation: next }));
                      }}
                    />
                  </div>
                  <div>
                    <label>X</label>
                    <input
                      type="number"
                      step={1}
                      placeholder="0"
                      value={comp.animation?.whileTap?.x ?? ''}
                      onChange={(e) => {
                        const curr = comp.animation || {};
                        const next = { ...curr, whileTap: { ...(curr.whileTap || {}), x: e.target.value === '' ? undefined : Number(e.target.value) } };
                        updateComponentById(comp.id, (c) => ({ ...c, animation: next }));
                      }}
                    />
                  </div>
                  <div>
                    <label>Y</label>
                    <input
                      type="number"
                      step={1}
                      placeholder="0"
                      value={comp.animation?.whileTap?.y ?? ''}
                      onChange={(e) => {
                        const curr = comp.animation || {};
                        const next = { ...curr, whileTap: { ...(curr.whileTap || {}), y: e.target.value === '' ? undefined : Number(e.target.value) } };
                        updateComponentById(comp.id, (c) => ({ ...c, animation: next }));
                      }}
                    />
                  </div>
                  <div>
                    <label>Opacity</label>
                    <input
                      type="number"
                      step={0.1}
                      min={0}
                      max={1}
                      placeholder="1.0"
                      value={comp.animation?.whileTap?.opacity ?? ''}
                      onChange={(e) => {
                        const curr = comp.animation || {};
                        const next = { ...curr, whileTap: { ...(curr.whileTap || {}), opacity: e.target.value === '' ? undefined : Number(e.target.value) } };
                        updateComponentById(comp.id, (c) => ({ ...c, animation: next }));
                      }}
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Engine-specific quick options (safe UI only - stored in animation.engineConfig) */}
            {comp?.animation?.engine && (
              <div className="editor-group" style={{ marginTop: 8 }}>
                <h5 style={{ margin: '6px 0 8px' }}>Engine: {comp.animation.engine}</h5>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8 }}>
                  <div>
                    <label>Easing / Curve</label>
                    <select
                      value={comp.animation?.engineConfig?.easing || ''}
                      onChange={(e) => updateComponentById(comp.id, (c) => ({ ...c, animation: { ...(c.animation || {}), engineConfig: { ...(c.animation?.engineConfig || {}), easing: e.target.value } } }))}
                    >
                      <option value="">Default</option>
                      <optgroup label="CSS Easing">
                        <option value="ease">ease</option>
                        <option value="ease-in">ease-in</option>
                        <option value="ease-out">ease-out</option>
                        <option value="ease-in-out">ease-in-out</option>
                        <option value="linear">linear</option>
                      </optgroup>
                      <optgroup label="Cubic Bezier">
                        <option value="cubic-bezier(0.25, 0.46, 0.45, 0.94)">easeOutBack</option>
                        <option value="cubic-bezier(0.68, -0.55, 0.265, 1.55)">easeInBack</option>
                        <option value="cubic-bezier(0.175, 0.885, 0.32, 1.275)">easeInOutBack</option>
                        <option value="cubic-bezier(0.6, -0.28, 0.735, 0.045)">easeInCirc</option>
                        <option value="cubic-bezier(0.075, 0.82, 0.165, 1)">easeOutCirc</option>
                        <option value="cubic-bezier(0.785, 0.135, 0.15, 0.86)">easeInOutCirc</option>
                      </optgroup>
                      <optgroup label="Power">
                        <option value="cubic-bezier(0.55, 0.055, 0.675, 0.19)">easeInCubic</option>
                        <option value="cubic-bezier(0.215, 0.61, 0.355, 1)">easeOutCubic</option>
                        <option value="cubic-bezier(0.645, 0.045, 0.355, 1)">easeInOutCubic</option>
                        <option value="cubic-bezier(0.895, 0.03, 0.685, 0.22)">easeInQuart</option>
                        <option value="cubic-bezier(0.165, 0.84, 0.44, 1)">easeOutQuart</option>
                        <option value="cubic-bezier(0.77, 0, 0.175, 1)">easeInOutQuart</option>
                      </optgroup>
                    </select>
                  </div>
                  <div>
                    <label>Damping</label>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <input
                        type="range"
                        min={0}
                        max={50}
                        step={1}
                        value={Number(comp.animation?.engineConfig?.damping) || 10}
                        onChange={(e) => updateComponentById(comp.id, (c) => ({ ...c, animation: { ...(c.animation || {}), engineConfig: { ...(c.animation?.engineConfig || {}), damping: e.target.value } } }))}
                        style={{ flex: 1 }}
                      />
                      <span style={{ minWidth: 30, textAlign: 'right' }}>{Number(comp.animation?.engineConfig?.damping) || 10}</span>
                    </div>
                  </div>
                  <div>
                    <label>Stiffness</label>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <input
                        type="range"
                        min={0}
                        max={500}
                        step={10}
                        value={Number(comp.animation?.engineConfig?.stiffness) || 100}
                        onChange={(e) => updateComponentById(comp.id, (c) => ({ ...c, animation: { ...(c.animation || {}), engineConfig: { ...(c.animation?.engineConfig || {}), stiffness: e.target.value } } }))}
                        style={{ flex: 1 }}
                      />
                      <span style={{ minWidth: 30, textAlign: 'right' }}>{Number(comp.animation?.engineConfig?.stiffness) || 100}</span>
                    </div>
                  </div>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8, marginTop: 8 }}>
                  <div>
                    <label>Mass</label>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <input
                        type="range"
                        min={0.1}
                        max={5}
                        step={0.1}
                        value={Number(comp.animation?.engineConfig?.mass) || 1}
                        onChange={(e) => updateComponentById(comp.id, (c) => ({ ...c, animation: { ...(c.animation || {}), engineConfig: { ...(c.animation?.engineConfig || {}), mass: e.target.value } } }))}
                        style={{ flex: 1 }}
                      />
                      <span style={{ minWidth: 30, textAlign: 'right' }}>{Number(comp.animation?.engineConfig?.mass) || 1}</span>
                    </div>
                  </div>
                  <div>
                    <label>Velocity</label>
                    <input
                      type="number"
                      min={0}
                      step={0.1}
                      placeholder="velocity"
                      value={comp.animation?.engineConfig?.velocity || ''}
                      onChange={(e) => updateComponentById(comp.id, (c) => ({ ...c, animation: { ...(c.animation || {}), engineConfig: { ...(c.animation?.engineConfig || {}), velocity: e.target.value } } }))}
                    />
                  </div>
                  <div>
                    <label>Loop</label>
                    <select value={String(comp.animation?.engineConfig?.loop ?? '')} onChange={(e) => updateComponentById(comp.id, (c) => ({ ...c, animation: { ...(c.animation || {}), engineConfig: { ...(c.animation?.engineConfig || {}), loop: e.target.value } } }))}>
                      <option value="">none</option>
                      <option value="true">true</option>
                      <option value="false">false</option>
                      <option value="infinite">infinite</option>
                    </select>
                  </div>
                </div>
                {comp.animation.engine === 'lottie' && (
                  <div style={{ marginTop: 8 }}>
                    <label>Lottie File URL</label>
                    <input
                      type="text"
                      placeholder="https://example.com/animation.json"
                      value={comp.animation?.engineConfig?.lottieFile || ''}
                      onChange={(e) => updateComponentById(comp.id, (c) => ({ ...c, animation: { ...(c.animation || {}), engineConfig: { ...(c.animation?.engineConfig || {}), lottieFile: e.target.value } } }))}
                    />
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Spacing: Margin & Padding */}
          <div className="editor-group" style={{ marginTop: 10 }}>
            <h5 style={{ margin: '6px 0 8px' }}>Spacing</h5>
            <div className="editor-row" style={{ display: 'grid', gridTemplateColumns: 'auto repeat(4, 1fr)', alignItems: 'center', gap: 8 }}>
              <label style={{ minWidth: 100 }}>Margin</label>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                <small>Top</small>
                <input
                  type="number"
                  placeholder="Top"
                  value={comp.props?.margin?.top ?? 0}
                  onChange={(e) => updatePropsById(comp.id, { ...(comp.props || {}), margin: { ...(comp.props?.margin || {}), top: Number(e.target.value) } })}
                />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                <small>Right</small>
                <input
                  type="number"
                  placeholder="Right"
                  value={comp.props?.margin?.right ?? 0}
                  onChange={(e) => updatePropsById(comp.id, { ...(comp.props || {}), margin: { ...(comp.props?.margin || {}), right: Number(e.target.value) } })}
                />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                <small>Bottom</small>
                <input
                  type="number"
                  placeholder="Bottom"
                  value={comp.props?.margin?.bottom ?? 0}
                  onChange={(e) => updatePropsById(comp.id, { ...(comp.props || {}), margin: { ...(comp.props?.margin || {}), bottom: Number(e.target.value) } })}
                />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                <small>Left</small>
                <input
                  type="number"
                  placeholder="Left"
                  value={comp.props?.margin?.left ?? 0}
                  onChange={(e) => updatePropsById(comp.id, { ...(comp.props || {}), margin: { ...(comp.props?.margin || {}), left: Number(e.target.value) } })}
                />
              </div>
            </div>
            <div className="editor-row" style={{ display: 'grid', gridTemplateColumns: 'auto repeat(4, 1fr)', alignItems: 'center', gap: 8, marginTop: 8 }}>
              <label style={{ minWidth: 100 }}>Padding</label>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                <small>Top</small>
                <input
                  type="number"
                  placeholder="Top"
                  value={comp.props?.padding?.top ?? 0}
                  onChange={(e) => updatePropsById(comp.id, { ...(comp.props || {}), padding: { ...(comp.props?.padding || {}), top: Number(e.target.value) } })}
                />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                <small>Right</small>
                <input
                  type="number"
                  placeholder="Right"
                  value={comp.props?.padding?.right ?? 0}
                  onChange={(e) => updatePropsById(comp.id, { ...(comp.props || {}), padding: { ...(comp.props?.padding || {}), right: Number(e.target.value) } })}
                />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                <small>Bottom</small>
                <input
                  type="number"
                  placeholder="Bottom"
                  value={comp.props?.padding?.bottom ?? 0}
                  onChange={(e) => updatePropsById(comp.id, { ...(comp.props || {}), padding: { ...(comp.props?.padding || {}), bottom: Number(e.target.value) } })}
                />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                <small>Left</small>
                <input
                  type="number"
                  placeholder="Left"
                  value={comp.props?.padding?.left ?? 0}
                  onChange={(e) => updatePropsById(comp.id, { ...(comp.props || {}), padding: { ...(comp.props?.padding || {}), left: Number(e.target.value) } })}
                />
              </div>
            </div>
          </div>

          {/* Corner Radius (skip here for container to avoid duplication with container background editor) */}
          {comp.type !== 'container' && (
            <div className="editor-group" style={{ marginTop: 10 }}>
              <h5 style={{ margin: '6px 0 8px' }}>Corner Radius</h5>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8 }}>
                <div>
                  <small>Top Left</small>
                  <input
                    type="number"
                    min={0}
                    max={128}
                    value={comp.props?.style?.borderRadius?.topLeft ?? 0}
                    onChange={(e) => updatePropsById(comp.id, { ...(comp.props || {}), style: { ...(comp.props?.style || {}), borderRadius: { ...(comp.props?.style?.borderRadius || {}), topLeft: Number(e.target.value) } } })}
                  />
                </div>
                <div>
                  <small>Top Right</small>
                  <input
                    type="number"
                    min={0}
                    max={128}
                    value={comp.props?.style?.borderRadius?.topRight ?? 0}
                    onChange={(e) => updatePropsById(comp.id, { ...(comp.props || {}), style: { ...(comp.props?.style || {}), borderRadius: { ...(comp.props?.style?.borderRadius || {}), topRight: Number(e.target.value) } } })}
                  />
                </div>
                <div>
                  <small>Bottom Right</small>
                  <input
                    type="number"
                    min={0}
                    max={128}
                    value={comp.props?.style?.borderRadius?.bottomRight ?? 0}
                    onChange={(e) => updatePropsById(comp.id, { ...(comp.props || {}), style: { ...(comp.props?.style || {}), borderRadius: { ...(comp.props?.style?.borderRadius || {}), bottomRight: Number(e.target.value) } } })}
                  />
                </div>
                <div>
                  <small>Bottom Left</small>
                  <input
                    type="number"
                    min={0}
                    max={128}
                    value={comp.props?.style?.borderRadius?.bottomLeft ?? 0}
                    onChange={(e) => updatePropsById(comp.id, { ...(comp.props || {}), style: { ...(comp.props?.style || {}), borderRadius: { ...(comp.props?.style?.borderRadius || {}), bottomLeft: Number(e.target.value) } } })}
                  />
                </div>
              </div>
            </div>
          )}

          {/* Box Shadow */}
            <div className="editor-group" style={{ marginTop: 10 }}>
            <h5 style={{ margin: '6px 0 8px' }}>Box Shadow</h5>
            <div className="editor-row" style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 8, alignItems: 'center' }}>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                <small>X</small>
                <input
                  type="number"
                  placeholder="X"
                  value={comp.props?.boxShadow?.x ?? 0}
                  onChange={(e) => updatePropsById(comp.id, { ...(comp.props || {}), boxShadow: { ...(comp.props?.boxShadow || {}), x: Number(e.target.value) } })}
                />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                <small>Y</small>
                <input
                  type="number"
                  placeholder="Y"
                  value={comp.props?.boxShadow?.y ?? 0}
                  onChange={(e) => updatePropsById(comp.id, { ...(comp.props || {}), boxShadow: { ...(comp.props?.boxShadow || {}), y: Number(e.target.value) } })}
                />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                <small>Blur</small>
                <input
                  type="number"
                  placeholder="Blur"
                  value={comp.props?.boxShadow?.blur ?? 0}
                  onChange={(e) => updatePropsById(comp.id, { ...(comp.props || {}), boxShadow: { ...(comp.props?.boxShadow || {}), blur: Number(e.target.value) } })}
                />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                <small>Spread</small>
                <input
                  type="number"
                  placeholder="Spread"
                  value={comp.props?.boxShadow?.spread ?? 0}
                  onChange={(e) => updatePropsById(comp.id, { ...(comp.props || {}), boxShadow: { ...(comp.props?.boxShadow || {}), spread: Number(e.target.value) } })}
                />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                <small>Color</small>
                <ColorWithAlpha value={comp.props?.boxShadow?.color || '#000000'} onChange={(v) => updatePropsById(comp.id, { ...(comp.props || {}), boxShadow: { ...(comp.props?.boxShadow || {}), color: v } })} />
              </div>
            </div>
          </div>

          {/* Backdrop Filter */}
          <div className="editor-group" style={{ marginTop: 10 }}>
            <h5 style={{ margin: '6px 0 8px' }}>Backdrop Filter</h5>
            <div className="editor-row" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <input
                  type="checkbox"
                  checked={!!comp.props?.backdrop?.enabled}
                  onChange={(e) => updatePropsById(comp.id, { ...(comp.props || {}), backdrop: { ...(comp.props?.backdrop || {}), enabled: e.target.checked } })}
                />
                Enable
              </label>
            </div>
            <div className="editor-row" style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8, marginTop: 8 }}>
              <div>
                <label>Blur (px)</label>
                <input
                  type="number"
                  min={0}
                  value={comp.props?.backdrop?.blur ?? 0}
                  onChange={(e) => updatePropsById(comp.id, { ...(comp.props || {}), backdrop: { ...(comp.props?.backdrop || {}), blur: Number(e.target.value) } })}
                />
              </div>
              <div>
                <label>Brightness (%)</label>
                <input
                  type="number"
                  min={0}
                  value={comp.props?.backdrop?.brightness ?? 100}
                  onChange={(e) => updatePropsById(comp.id, { ...(comp.props || {}), backdrop: { ...(comp.props?.backdrop || {}), brightness: Number(e.target.value) } })}
                />
              </div>
              <div>
                <label>Contrast (%)</label>
                <input
                  type="number"
                  min={0}
                  value={comp.props?.backdrop?.contrast ?? 100}
                  onChange={(e) => updatePropsById(comp.id, { ...(comp.props || {}), backdrop: { ...(comp.props?.backdrop || {}), contrast: Number(e.target.value) } })}
                />
              </div>
              <div>
                <label>Saturate (%)</label>
                <input
                  type="number"
                  min={0}
                  value={comp.props?.backdrop?.saturate ?? 100}
                  onChange={(e) => updatePropsById(comp.id, { ...(comp.props || {}), backdrop: { ...(comp.props?.backdrop || {}), saturate: Number(e.target.value) } })}
                />
              </div>
            </div>
          </div>

          {/* Border */}
          <div className="editor-group" style={{ marginTop: 10 }}>
            <h5 style={{ margin: '6px 0 8px' }}>Border</h5>
            <div className="editor-row" style={{ display: 'grid', gridTemplateColumns: 'auto 1fr 1fr', gap: 8, alignItems: 'center' }}>
              <label style={{ minWidth: 100 }}>Width (px)</label>
              <input
                type="number"
                min={0}
                value={comp.props?.border?.width ?? 0}
                onChange={(e) => updatePropsById(comp.id, { ...(comp.props || {}), border: { ...(comp.props?.border || {}), width: Number(e.target.value) } })}
              />
              <select
                value={comp.props?.border?.style || 'solid'}
                onChange={(e) => updatePropsById(comp.id, { ...(comp.props || {}), border: { ...(comp.props?.border || {}), style: e.target.value } })}
              >
                <option value="none">none</option>
                <option value="solid">solid</option>
                <option value="dashed">dashed</option>
                <option value="dotted">dotted</option>
                <option value="double">double</option>
              </select>
            </div>
            <div className="editor-row" style={{ display: 'grid', gridTemplateColumns: 'auto 1fr', gap: 8, alignItems: 'center', marginTop: 8 }}>
              <label style={{ minWidth: 100 }}>Color</label>
              <div>
                <ColorWithAlpha value={comp.props?.border?.color || '#000000'} onChange={(v) => updatePropsById(comp.id, { ...(comp.props || {}), border: { ...(comp.props?.border || {}), color: v } })} />
              </div>
            </div>
          </div>

          {/* Size (Width/Height) */}
          <div className="editor-row" style={{ display: 'grid', gridTemplateColumns: 'auto 1fr auto 1fr', gap: 8, alignItems: 'center', marginTop: 8 }}>
            <label style={{ minWidth: 100 }}>Width</label>
            <div style={{ display: 'flex', gap: 6 }}>
              <input
                type="number"
                min={0}
                value={typeof comp.layout?.width === 'number' ? comp.layout.width : 0}
                onChange={(e) => updateComponentById(comp.id, (c) => ({
                  ...c,
                  layout: { ...(c.layout || {}), width: Number(e.target.value) }
                }))}
                style={{ width: 90 }}
              />
              <select
                value={comp.layout?.widthUnit || '%'}
                onChange={(e) => updateComponentById(comp.id, (c) => ({
                  ...c,
                  layout: { ...(c.layout || {}), widthUnit: (e.target.value as any) }
                }))}
              >
                <option value="%">%</option>
                <option value="px">px</option>
                <option value="auto">auto</option>
              </select>
            </div>

            <label style={{ minWidth: 100 }}>Height</label>
            <div style={{ display: 'flex', gap: 6 }}>
              <input
                type="number"
                min={0}
                value={typeof comp.layout?.height === 'number' ? comp.layout.height : 0}
                onChange={(e) => updateComponentById(comp.id, (c) => ({
                  ...c,
                  layout: { ...(c.layout || {}), height: Number(e.target.value) }
                }))}
                style={{ width: 90 }}
              />
              <select
                value={comp.layout?.heightUnit || 'px'}
                onChange={(e) => updateComponentById(comp.id, (c) => ({
                  ...c,
                  layout: { ...(c.layout || {}), heightUnit: (e.target.value as any) }
                }))}
              >
                <option value="px">px</option>
                <option value="auto">auto</option>
                <option value="%">%</option>
              </select>
            </div>
          </div>

          {comp.type === 'container' ? (
            <>
              <div className="editor-group">
                <h5 style={{ margin: '6px 0 8px' }}>Container Layout</h5>
                <SectionLayoutEditor
                  value={comp.props?.layout || {}}
                  onChange={(layoutVal) => updatePropsById(comp.id, { ...(comp.props || {}), layout: layoutVal })}
                />
              </div>

              <div className="editor-group">
                <h5 style={{ margin: '6px 0 8px' }}>Container Background</h5>
                <BackgroundEditor
                  value={comp.props?.background || { mode: 'color', color: '#ffffff', image: null }}
                  onChange={(bg) => updatePropsById(comp.id, { ...(comp.props || {}), background: bg })}
                />
                <div className="editor-field" style={{ marginTop: 8 }}>
                  <label>Corner Radius (px)</label>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                    <div>
                      <small>Top Left</small>
                      <input type="number" min={0} max={64} value={comp.props?.style?.borderRadius?.topLeft ?? 0} onChange={(e) => updatePropsById(comp.id, { ...(comp.props || {}), style: { ...(comp.props?.style || {}), borderRadius: { ...(comp.props?.style?.borderRadius || {}), topLeft: Number(e.target.value) } } })} />
                    </div>
                    <div>
                      <small>Top Right</small>
                      <input type="number" min={0} max={64} value={comp.props?.style?.borderRadius?.topRight ?? 0} onChange={(e) => updatePropsById(comp.id, { ...(comp.props || {}), style: { ...(comp.props?.style || {}), borderRadius: { ...(comp.props?.style?.borderRadius || {}), topRight: Number(e.target.value) } } })} />
                    </div>
                    <div>
                      <small>Bottom Right</small>
                      <input type="number" min={0} max={64} value={comp.props?.style?.borderRadius?.bottomRight ?? 0} onChange={(e) => updatePropsById(comp.id, { ...(comp.props || {}), style: { ...(comp.props?.style || {}), borderRadius: { ...(comp.props?.style?.borderRadius || {}), bottomRight: Number(e.target.value) } } })} />
                    </div>
                    <div>
                      <small>Bottom Left</small>
                      <input type="number" min={0} max={64} value={comp.props?.style?.borderRadius?.bottomLeft ?? 0} onChange={(e) => updatePropsById(comp.id, { ...(comp.props || {}), style: { ...(comp.props?.style || {}), borderRadius: { ...(comp.props?.style?.borderRadius || {}), bottomLeft: Number(e.target.value) } } })} />
                    </div>
                  </div>
                </div>
              </div>

              <div className="editor-group">
                <h5 style={{ margin: '10px 0 8px' }}>Children</h5>
                {(Array.isArray(comp.children) ? comp.children : []).map((child: any, cidx: number) => (
                  <ComponentEditor
                    key={child.id}
                    comp={child}
                    index={cidx}
                    isOpen={getIsOpen(child.id)}
                    getIsOpen={getIsOpen}
                    setOpen={(id, open) => setOpen(id, open)}
                    reorderById={reorderById}
                    removeById={removeById}
                    updatePropsById={updatePropsById}
                    updateComponentById={updateComponentById}
                    setChildChooserFor={setChildChooserFor}
                    draggingId={draggingId}
                    onDragStartComp={onDragStartComp}
                    onDragEndComp={onDragEndComp}
                    onDropIntoComp={onDropIntoComp}
                  />
                ))}
                {/* Optional explicit drop area at end of children list */}
                {canAcceptDrop && draggingId && draggingId !== comp.id && (
                  <div
                    onDragOver={(e) => { e.preventDefault(); try { (e.dataTransfer as any).dropEffect = 'move'; } catch {} }}
                    onDrop={(e) => { e.preventDefault(); let sid = draggingId as string; try { sid = e.dataTransfer.getData('application/x-component-id') || e.dataTransfer.getData('text/plain') || draggingId as string; } catch {}; if (sid && sid !== comp.id) onDropIntoComp(sid, comp.id); }}
                    style={{ marginTop: 6, padding: '10px', border: '2px dashed #93c5fd', borderRadius: 6, textAlign: 'center', color: '#1d4ed8' }}
                  >
                    Drop to add as last child
                  </div>
                )}
                <button
                  className="btn-secondary"
                  style={{ width: '100%', marginTop: 8 }}
                  onClick={() => setChildChooserFor(comp.id)}
                >
                  + Add Child Component
                </button>
              </div>
            </>
          ) : (
            <GenericEditor
              type={comp.type}
              value={comp.props || {}}
              onChange={(value) => updatePropsById(comp.id, value)}
              onAddChild={() => setChildChooserFor(comp.id)}
            />
          )}
        </div>
      )}
    </div>
  );
};

// A simplified editor focused on common tasks
const QuickEditor: React.FC<QuickEditorProps> = ({ section, onUpdate, onSave }) => {
  const [showComponentChooser, setShowComponentChooser] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState<null | { kind: 'success' | 'error'; message?: string }>(null);
  const [openComponents, setOpenComponents] = useState<Record<string, boolean>>({});
  const [childChooserFor, setChildChooserFor] = useState<string | null>(null);
  // Drag state
  const [draggingId, setDraggingId] = useState<string | null>(null);

  // Helpers for tree operations
  const isAncestor = (list: any[], ancestorId: string, nodeId: string): boolean => {
    const walk = (arr: any[], parentFound: boolean): boolean => {
      for (const c of arr || []) {
        if (c.id === nodeId && parentFound) return true;
        const foundParent = parentFound || c.id === ancestorId;
        if (Array.isArray(c.children) && c.children.length) {
          if (walk(c.children, foundParent)) return true;
        }
      }
      return false;
    };
    return walk(list || [], false);
  };

  const extractById = (list: any[], targetId: string): { list: any[]; node: any | null } => {
    let extracted: any | null = null;
    const recur = (arr: any[]): any[] => {
      const next: any[] = [];
      for (const c of arr || []) {
        if (c.id === targetId) {
          extracted = c;
          continue;
        }
        if (Array.isArray(c.children) && c.children.length) {
          const res = recur(c.children);
          next.push({ ...c, children: res });
        } else {
          next.push(c);
        }
      }
      return next;
    };
    const newList = recur(list || []);
    return { list: newList, node: extracted };
  };

  const insertAsChild = (list: any[], parentId: string, child: any): any[] => {
    return (list || []).map((c: any) => {
      if (c.id === parentId) {
        const children = Array.isArray(c.children) ? c.children : [];
        return { ...c, children: [...children, child] };
      }
      if (Array.isArray(c.children) && c.children.length) {
        return { ...c, children: insertAsChild(c.children, parentId, child) };
      }
      return c;
    });
  };

  const moveAsChild = (childId: string, newParentId: string) => {
    if (!childId || !newParentId || childId === newParentId) return;
    // prevent cycles: can't move a node into its own descendant
    if (isAncestor(section.components || [], childId, newParentId)) return;
    const { list: withoutChild, node } = extractById(section.components || [], childId);
    if (!node) return;
    const withInserted = insertAsChild(withoutChild, newParentId, node);
    onUpdate({ components: withInserted });
  };

  const moveToRoot = (childId: string) => {
    if (!childId) return;
    const { list: withoutChild, node } = extractById(section.components || [], childId);
    if (!node) return;
    onUpdate({ components: [...(withoutChild || []), node] });
  };

  const addComponent = (type: string, variant?: string, parentId?: string | null) => {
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
        className: '',
        // common default for all components
        opacity: 1,
        onClickUrl: '',
        onClickNewTab: false,
        isolateOpacity: false,
        margin: { top: 0, right: 0, bottom: 0, left: 0 },
        padding: { top: 0, right: 0, bottom: 0, left: 0 },
  boxShadow: { x: 0, y: 0, blur: 0, spread: 0, color: 'rgba(0,0,0,0.2)' },
  border: { width: 0, color: '#000000', style: 'solid' },
        backdrop: { enabled: false, blur: 0, brightness: 100, contrast: 100, saturate: 100 },
        style: { ...(defaultProps?.style || {}), borderRadius: { topLeft: 0, topRight: 0, bottomRight: 0, bottomLeft: 0 } },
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

    if (parentId) {
      // Add as child of container with id = parentId
      const addChild = (list: any[]): any[] => list.map(comp => {
        if (comp.id === parentId) {
          const children = Array.isArray(comp.children) ? comp.children : [];
          return { ...comp, children: [...children, newComponent] };
        }
        if (Array.isArray(comp.children) && comp.children.length) {
          return { ...comp, children: addChild(comp.children) };
        }
        return comp;
      });
      onUpdate({ components: addChild(section.components || []) });
      setChildChooserFor(null);
    } else {
      onUpdate({
        components: [...(section.components || []), newComponent]
      });
      setShowComponentChooser(false);
    }
  };

  const removeComponentById = (targetId: string) => {
    const removeRec = (list: any[]): any[] => {
      return (list || []).filter(Boolean).map((comp: any) => ({ ...comp })).filter((comp: any) => comp.id !== targetId).map((comp: any) => {
        if (Array.isArray(comp.children) && comp.children.length) {
          return { ...comp, children: removeRec(comp.children) };
        }
        return comp;
      });
    };
    onUpdate({ components: removeRec(section.components || []) });
    setOpenComponents(prev => {
      const next = { ...prev };
      delete next[targetId];
      return next;
    });
  };

  const updatePropsById = (targetId: string, newProps: Record<string, any>) => {
    updateComponentById(targetId, (comp) => ({ ...comp, props: newProps }));
  };

  const updateComponentById = (targetId: string, updater: (c: any) => any) => {
    const updateRec = (list: any[]): any[] => (list || []).map((comp: any) => {
      if (comp.id === targetId) return updater(comp);
      if (Array.isArray(comp.children) && comp.children.length) return { ...comp, children: updateRec(comp.children) };
      return comp;
    });
    onUpdate({ components: updateRec(section.components || []) });
  };

  const reorderById = (targetId: string, dir: -1 | 1) => {
    const reorder = (list: any[]): any[] => {
      const idx = list.findIndex(c => c.id === targetId);
      if (idx !== -1) {
        const ni = idx + dir;
        if (ni < 0 || ni >= list.length) return list;
        const next = [...list];
        const [item] = next.splice(idx, 1);
        next.splice(ni, 0, item);
        return next;
      }
      return list.map(c => Array.isArray(c.children) && c.children.length
        ? { ...c, children: reorder(c.children) }
        : c
      );
    };
    onUpdate({ components: reorder(section.components || []) });
  };

  // No longer mapping; containers store section-like layout/background/style directly under props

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

      {/* Section Animation Controls */}
      <div className="editor-group">
        <h4>Section Animation</h4>
        <div className="editor-row" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: 8 }}>
          <div>
            <label>Animation</label>
            <select
              value={section?.animation?.name || ''}
              onChange={(e) => onUpdate({ animation: { ...(section.animation || {}), name: e.target.value } })}
            >
              <option value="">None</option>
              <option value="fadeIn">Fade In</option>
              <option value="slideUp">Slide Up</option>
              <option value="slideDown">Slide Down</option>
              <option value="zoomIn">Zoom In</option>
              <option value="bounceIn">Bounce In</option>
              <option value="fadeInUp">Fade In Up</option>
              <option value="fadeInDown">Fade In Down</option>
              <option value="fadeInLeft">Fade In Left</option>
              <option value="fadeInRight">Fade In Right</option>
              <option value="slideLeft">Slide Left</option>
              <option value="slideRight">Slide Right</option>
              <option value="rotateIn">Rotate In</option>
              <option value="flipInX">Flip In X</option>
              <option value="flipInY">Flip In Y</option>
              <option value="lightSpeedIn">Light Speed In</option>
              <option value="rollIn">Roll In</option>
              <option value="zoomOut">Zoom Out</option>
              <option value="bounceInLeft">Bounce In Left</option>
              <option value="bounceInRight">Bounce In Right</option>
              <option value="bounceInUp">Bounce In Up</option>
              <option value="bounceInDown">Bounce In Down</option>
            </select>
          </div>
          <div>
            <label>Engine</label>
            <select
              value={section?.animation?.engine || ''}
              onChange={(e) => onUpdate({ animation: { ...(section.animation || {}), engine: e.target.value || undefined, engineConfig: section.animation?.engineConfig || {} } })}
            >
              <option value="">Default (CSS/JS)</option>
              <option value="framer-motion">Framer Motion</option>
              <option value="react-spring">React Spring</option>
              <option value="gsap">GSAP</option>
              <option value="motionone">Motion One</option>
              <option value="lottie">Lottie (Lottie files)</option>
              <option value="animejs">anime.js</option>
              <option value="react-transition-group">React Transition Group</option>
            </select>
          </div>
          <div>
            <label>Duration (s)</label>
            <input
              type="number"
              min={0}
              step={0.1}
              value={typeof section?.animation?.duration === 'number' ? section.animation.duration : 0.6}
              onChange={(e) => onUpdate({ animation: { ...(section.animation || {}), duration: Number(e.target.value) } })}
            />
          </div>
          <div>
            <label>Delay (s)</label>
            <input
              type="number"
              min={0}
              step={0.1}
              value={typeof section?.animation?.delay === 'number' ? section.animation.delay : 0}
              onChange={(e) => onUpdate({ animation: { ...(section.animation || {}), delay: Number(e.target.value) } })}
            />
          </div>
          <div>
            <label>Iterations</label>
            <input
              type="text"
              placeholder="1 or infinite"
              value={String(section?.animation?.iteration ?? 1)}
              onChange={(e) => {
                const raw = e.target.value.trim();
                const iter = raw.toLowerCase() === 'infinite' ? 'infinite' : (Number.isFinite(Number(raw)) ? Number(raw) : 1);
                onUpdate({ animation: { ...(section.animation || {}), iteration: iter } });
              }}
            />
          </div>
        </div>

        <div className="editor-row" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8, marginTop: 8 }}>
          <div>
            <label>Trigger</label>
            <select
              value={section?.animation?.trigger || 'immediate'}
              onChange={(e) => onUpdate({ animation: { ...(section.animation || {}), trigger: e.target.value } })}
            >
              <option value="none">None</option>
              <option value="immediate">Immediate</option>
              <option value="on-scroll-into-view">While scrolling into view</option>
              <option value="once-on-visible">Once when visible</option>
              <option value="hover">On mouse hover</option>
            </select>
          </div>
          <div>
            <label>Visibility Threshold</label>
            <input type="number" min={0} max={1} step={0.05} value={typeof section?.animation?.threshold === 'number' ? section.animation.threshold : 0.2}
              onChange={(e) => onUpdate({ animation: { ...(section.animation || {}), threshold: Number(e.target.value) } })} />
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <input type="checkbox" checked={!!section?.animation?.once} onChange={(e) => onUpdate({ animation: { ...(section.animation || {}), once: e.target.checked } })} />
              Play once
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <input type="checkbox" checked={!!section?.animation?.hoverReset} onChange={(e) => onUpdate({ animation: { ...(section.animation || {}), hoverReset: e.target.checked } })} />
              Restart on hover
            </label>
          </div>
        </div>

        {/* Section While Hover Animation */}
        {section?.animation?.engine === 'framer-motion' && (
          <div className="editor-group" style={{ marginTop: 8 }}>
            <h5 style={{ margin: '6px 0 8px' }}>While Hover (Framer Motion)</h5>
            <div className="editor-row" style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 8, alignItems: 'center' }}>
              <div>
                <label>Scale</label>
                <input
                  type="number"
                  step={0.1}
                  min={0}
                  placeholder="1.0"
                  value={section.animation?.whileHover?.scale ?? ''}
                  onChange={(e) => onUpdate({ animation: { ...(section.animation || {}), whileHover: { ...(section.animation?.whileHover || {}), scale: e.target.value === '' ? undefined : Number(e.target.value) } } })}
                />
              </div>
              <div>
                <label>Rotate</label>
                <input
                  type="number"
                  step={1}
                  placeholder="0"
                  value={section.animation?.whileHover?.rotate ?? ''}
                  onChange={(e) => onUpdate({ animation: { ...(section.animation || {}), whileHover: { ...(section.animation?.whileHover || {}), rotate: e.target.value === '' ? undefined : Number(e.target.value) } } })}
                />
              </div>
              <div>
                <label>X</label>
                <input
                  type="number"
                  step={1}
                  placeholder="0"
                  value={section.animation?.whileHover?.x ?? ''}
                  onChange={(e) => onUpdate({ animation: { ...(section.animation || {}), whileHover: { ...(section.animation?.whileHover || {}), x: e.target.value === '' ? undefined : Number(e.target.value) } } })}
                />
              </div>
              <div>
                <label>Y</label>
                <input
                  type="number"
                  step={1}
                  placeholder="0"
                  value={section.animation?.whileHover?.y ?? ''}
                  onChange={(e) => onUpdate({ animation: { ...(section.animation || {}), whileHover: { ...(section.animation?.whileHover || {}), y: e.target.value === '' ? undefined : Number(e.target.value) } } })}
                />
              </div>
              <div>
                <label>Opacity</label>
                <input
                  type="number"
                  step={0.1}
                  min={0}
                  max={1}
                  placeholder="1.0"
                  value={section.animation?.whileHover?.opacity ?? ''}
                  onChange={(e) => onUpdate({ animation: { ...(section.animation || {}), whileHover: { ...(section.animation?.whileHover || {}), opacity: e.target.value === '' ? undefined : Number(e.target.value) } } })}
                />
              </div>
            </div>
          </div>
        )}

        {/* Section While Tap Animation */}
        {section?.animation?.engine === 'framer-motion' && (
          <div className="editor-group" style={{ marginTop: 8 }}>
            <h5 style={{ margin: '6px 0 8px' }}>While Tap (Framer Motion)</h5>
            <div className="editor-row" style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 8, alignItems: 'center' }}>
              <div>
                <label>Scale</label>
                <input
                  type="number"
                  step={0.1}
                  min={0}
                  placeholder="1.0"
                  value={section.animation?.whileTap?.scale ?? ''}
                  onChange={(e) => onUpdate({ animation: { ...(section.animation || {}), whileTap: { ...(section.animation?.whileTap || {}), scale: e.target.value === '' ? undefined : Number(e.target.value) } } })}
                />
              </div>
              <div>
                <label>Rotate</label>
                <input
                  type="number"
                  step={1}
                  placeholder="0"
                  value={section.animation?.whileTap?.rotate ?? ''}
                  onChange={(e) => onUpdate({ animation: { ...(section.animation || {}), whileTap: { ...(section.animation?.whileTap || {}), rotate: e.target.value === '' ? undefined : Number(e.target.value) } } })}
                />
              </div>
              <div>
                <label>X</label>
                <input
                  type="number"
                  step={1}
                  placeholder="0"
                  value={section.animation?.whileTap?.x ?? ''}
                  onChange={(e) => onUpdate({ animation: { ...(section.animation || {}), whileTap: { ...(section.animation?.whileTap || {}), x: e.target.value === '' ? undefined : Number(e.target.value) } } })}
                />
              </div>
              <div>
                <label>Y</label>
                <input
                  type="number"
                  step={1}
                  placeholder="0"
                  value={section.animation?.whileTap?.y ?? ''}
                  onChange={(e) => onUpdate({ animation: { ...(section.animation || {}), whileTap: { ...(section.animation?.whileTap || {}), y: e.target.value === '' ? undefined : Number(e.target.value) } } })}
                />
              </div>
              <div>
                <label>Opacity</label>
                <input
                  type="number"
                  step={0.1}
                  min={0}
                  max={1}
                  placeholder="1.0"
                  value={section.animation?.whileTap?.opacity ?? ''}
                  onChange={(e) => onUpdate({ animation: { ...(section.animation || {}), whileTap: { ...(section.animation?.whileTap || {}), opacity: e.target.value === '' ? undefined : Number(e.target.value) } } })}
                />
              </div>
            </div>
          </div>
        )}
        {section?.animation?.engine && (
          <div className="editor-group" style={{ marginTop: 8 }}>
            <h5 style={{ margin: '6px 0 8px' }}>Engine: {section.animation.engine}</h5>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8 }}>
              <div>
                <label>Easing / Curve</label>
                <select
                  value={section.animation?.engineConfig?.easing || ''}
                  onChange={(e) => onUpdate({ animation: { ...(section.animation || {}), engineConfig: { ...(section.animation?.engineConfig || {}), easing: e.target.value } } })}
                >
                  <option value="">Default</option>
                  <optgroup label="CSS Easing">
                    <option value="ease">ease</option>
                    <option value="ease-in">ease-in</option>
                    <option value="ease-out">ease-out</option>
                    <option value="ease-in-out">ease-in-out</option>
                    <option value="linear">linear</option>
                  </optgroup>
                  <optgroup label="Cubic Bezier">
                    <option value="cubic-bezier(0.25, 0.46, 0.45, 0.94)">easeOutBack</option>
                    <option value="cubic-bezier(0.68, -0.55, 0.265, 1.55)">easeInBack</option>
                    <option value="cubic-bezier(0.175, 0.885, 0.32, 1.275)">easeInOutBack</option>
                    <option value="cubic-bezier(0.6, -0.28, 0.735, 0.045)">easeInCirc</option>
                    <option value="cubic-bezier(0.075, 0.82, 0.165, 1)">easeOutCirc</option>
                    <option value="cubic-bezier(0.785, 0.135, 0.15, 0.86)">easeInOutCirc</option>
                  </optgroup>
                  <optgroup label="Power">
                    <option value="cubic-bezier(0.55, 0.055, 0.675, 0.19)">easeInCubic</option>
                    <option value="cubic-bezier(0.215, 0.61, 0.355, 1)">easeOutCubic</option>
                    <option value="cubic-bezier(0.645, 0.045, 0.355, 1)">easeInOutCubic</option>
                    <option value="cubic-bezier(0.895, 0.03, 0.685, 0.22)">easeInQuart</option>
                    <option value="cubic-bezier(0.165, 0.84, 0.44, 1)">easeOutQuart</option>
                    <option value="cubic-bezier(0.77, 0, 0.175, 1)">easeInOutQuart</option>
                  </optgroup>
                </select>
              </div>
              <div>
                <label>Damping</label>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <input
                    type="range"
                    min={0}
                    max={50}
                    step={1}
                    value={Number(section.animation?.engineConfig?.damping) || 10}
                    onChange={(e) => onUpdate({ animation: { ...(section.animation || {}), engineConfig: { ...(section.animation?.engineConfig || {}), damping: e.target.value } } })}
                    style={{ flex: 1 }}
                  />
                  <span style={{ minWidth: 30, textAlign: 'right' }}>{Number(section.animation?.engineConfig?.damping) || 10}</span>
                </div>
              </div>
              <div>
                <label>Stiffness</label>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <input
                    type="range"
                    min={0}
                    max={500}
                    step={10}
                    value={Number(section.animation?.engineConfig?.stiffness) || 100}
                    onChange={(e) => onUpdate({ animation: { ...(section.animation || {}), engineConfig: { ...(section.animation?.engineConfig || {}), stiffness: e.target.value } } })}
                    style={{ flex: 1 }}
                  />
                  <span style={{ minWidth: 30, textAlign: 'right' }}>{Number(section.animation?.engineConfig?.stiffness) || 100}</span>
                </div>
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8, marginTop: 8 }}>
              <div>
                <label>Mass</label>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <input
                    type="range"
                    min={0.1}
                    max={5}
                    step={0.1}
                    value={Number(section.animation?.engineConfig?.mass) || 1}
                    onChange={(e) => onUpdate({ animation: { ...(section.animation || {}), engineConfig: { ...(section.animation?.engineConfig || {}), mass: e.target.value } } })}
                    style={{ flex: 1 }}
                  />
                  <span style={{ minWidth: 30, textAlign: 'right' }}>{Number(section.animation?.engineConfig?.mass) || 1}</span>
                </div>
              </div>
              <div>
                <label>Velocity</label>
                <input
                  type="number"
                  min={0}
                  step={0.1}
                  placeholder="velocity"
                  value={section.animation?.engineConfig?.velocity || ''}
                  onChange={(e) => onUpdate({ animation: { ...(section.animation || {}), engineConfig: { ...(section.animation?.engineConfig || {}), velocity: e.target.value } } })}
                />
              </div>
              <div>
                <label>Loop</label>
                <select value={String(section.animation?.engineConfig?.loop ?? '')} onChange={(e) => onUpdate({ animation: { ...(section.animation || {}), engineConfig: { ...(section.animation?.engineConfig || {}), loop: e.target.value } } })}>
                  <option value="">none</option>
                  <option value="true">true</option>
                  <option value="false">false</option>
                  <option value="infinite">infinite</option>
                </select>
              </div>
            </div>
            {section.animation.engine === 'lottie' && (
              <div style={{ marginTop: 8 }}>
                <label>Lottie File URL</label>
                <input
                  type="text"
                  placeholder="https://example.com/animation.json"
                  value={section.animation?.engineConfig?.lottieFile || ''}
                  onChange={(e) => onUpdate({ animation: { ...(section.animation || {}), engineConfig: { ...(section.animation?.engineConfig || {}), lottieFile: e.target.value } } })}
                />
              </div>
            )}
          </div>
        )}
      </div>

      {/* Section Corner Radius */}
      <div className="editor-group">
        <h4>Corners</h4>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
          <div className="editor-row">
            <label>Top Left</label>
            <input
              type="number"
              min={0}
              max={64}
              value={section?.style?.borderRadius?.topLeft ?? 0}
              onChange={(e) => onUpdate({ style: { ...(section.style || {}), borderRadius: { ...(section.style?.borderRadius || {}), topLeft: Number(e.target.value) } } })}
            />
          </div>
          <div className="editor-row">
            <label>Top Right</label>
            <input
              type="number"
              min={0}
              max={64}
              value={section?.style?.borderRadius?.topRight ?? 0}
              onChange={(e) => onUpdate({ style: { ...(section.style || {}), borderRadius: { ...(section.style?.borderRadius || {}), topRight: Number(e.target.value) } } })}
            />
          </div>
          <div className="editor-row">
            <label>Bottom Right</label>
            <input
              type="number"
              min={0}
              max={64}
              value={section?.style?.borderRadius?.bottomRight ?? 0}
              onChange={(e) => onUpdate({ style: { ...(section.style || {}), borderRadius: { ...(section.style?.borderRadius || {}), bottomRight: Number(e.target.value) } } })}
            />
          </div>
          <div className="editor-row">
            <label>Bottom Left</label>
            <input
              type="number"
              min={0}
              max={64}
              value={section?.style?.borderRadius?.bottomLeft ?? 0}
              onChange={(e) => onUpdate({ style: { ...(section.style || {}), borderRadius: { ...(section.style?.borderRadius || {}), bottomLeft: Number(e.target.value) } } })}
            />
          </div>
        </div>
      </div>

      {/* Background Controls */}
      <div className="editor-group">
        <h4>Background</h4>
        <BackgroundEditor
          value={section.background || {}}
          onChange={(background) => onUpdate({ background })}
        />
      </div>

      {/* Section Common Styling */}
      <div className="editor-group">
        <h4>Section Styling</h4>
        <div className="editor-row" style={{ alignItems: 'center', gap: 8 }}>
          <label style={{ minWidth: 100 }}>Height Mode</label>
          <select
            value={section?.heightMode || (typeof section?.height === 'number' ? (section.height === 0 ? 'auto' : (section.height === -1 ? 'full' : 'fixed')) : 'fixed')}
            onChange={(e) => onUpdate({ heightMode: e.target.value as any })}
            style={{ width: 160 }}
          >
            <option value="auto">Auto (content-driven)</option>
            <option value="fixed">Fixed (px)</option>
            <option value="full">Full (100vh)</option>
          </select>
        </div>

        {((section?.heightMode || (typeof section?.height === 'number' ? (section.height === 0 ? 'auto' : (section.height === -1 ? 'full' : 'fixed')) : 'fixed')) === 'fixed') && (
          <div className="editor-row" style={{ alignItems: 'center', gap: 8, marginTop: 8 }}>
            <label style={{ minWidth: 100 }}>Height (px)</label>
            <input
              type="number"
              value={typeof section?.height === 'number' ? section.height : 720}
              onChange={(e) => onUpdate({ height: Number(e.target.value) })}
              min={0}
              max={2000}
              style={{ width: 120 }}
            />
          </div>
        )}
        {/* Section Margin */}
        <div className="editor-row" style={{ display: 'grid', gridTemplateColumns: 'auto repeat(4, 1fr)', alignItems: 'center', gap: 8 }}>
          <label style={{ minWidth: 100 }}>Margin</label>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <small>Top</small>
            <input type="number" placeholder="Top" value={section?.margin?.top ?? 0} onChange={(e) => onUpdate({ margin: { ...(section.margin || {}), top: Number(e.target.value) } })} />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <small>Right</small>
            <input type="number" placeholder="Right" value={section?.margin?.right ?? 0} onChange={(e) => onUpdate({ margin: { ...(section.margin || {}), right: Number(e.target.value) } })} />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <small>Bottom</small>
            <input type="number" placeholder="Bottom" value={section?.margin?.bottom ?? 0} onChange={(e) => onUpdate({ margin: { ...(section.margin || {}), bottom: Number(e.target.value) } })} />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <small>Left</small>
            <input type="number" placeholder="Left" value={section?.margin?.left ?? 0} onChange={(e) => onUpdate({ margin: { ...(section.margin || {}), left: Number(e.target.value) } })} />
          </div>
        </div>
        {/* Section Border */}
        <div className="editor-group" style={{ marginTop: 10 }}>
          <h5 style={{ margin: '6px 0 8px' }}>Border</h5>
          <div className="editor-row" style={{ display: 'grid', gridTemplateColumns: 'auto 1fr 1fr', gap: 8, alignItems: 'center' }}>
            <label style={{ minWidth: 100 }}>Width (px)</label>
            <input type="number" min={0} value={section?.style?.border?.width ?? 0} onChange={(e) => onUpdate({ style: { ...(section.style || {}), border: { ...(section.style?.border || {}), width: Number(e.target.value) } } })} />
            <select value={section?.style?.border?.style || 'solid'} onChange={(e) => onUpdate({ style: { ...(section.style || {}), border: { ...(section.style?.border || {}), style: e.target.value } } })}>
              <option value="none">none</option>
              <option value="solid">solid</option>
              <option value="dashed">dashed</option>
              <option value="dotted">dotted</option>
              <option value="double">double</option>
            </select>
          </div>
          <div className="editor-row" style={{ display: 'grid', gridTemplateColumns: 'auto 1fr', gap: 8, alignItems: 'center', marginTop: 8 }}>
            <label style={{ minWidth: 100 }}>Color</label>
            <div>
              <ColorWithAlpha value={section?.style?.border?.color || '#000000'} onChange={(v) => onUpdate({ style: { ...(section.style || {}), border: { ...(section.style?.border || {}), color: v } } })} />
            </div>
          </div>
        </div>
        {/* Section Box Shadow */}
        <div className="editor-group" style={{ marginTop: 10 }}>
          <h5 style={{ margin: '6px 0 8px' }}>Box Shadow</h5>
          <div className="editor-row" style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 8, alignItems: 'center' }}>
            <input type="number" placeholder="X" value={section?.boxShadow?.x ?? 0} onChange={(e) => onUpdate({ boxShadow: { ...(section.boxShadow || {}), x: Number(e.target.value) } })} />
            <input type="number" placeholder="Y" value={section?.boxShadow?.y ?? 0} onChange={(e) => onUpdate({ boxShadow: { ...(section.boxShadow || {}), y: Number(e.target.value) } })} />
            <input type="number" placeholder="Blur" value={section?.boxShadow?.blur ?? 0} onChange={(e) => onUpdate({ boxShadow: { ...(section.boxShadow || {}), blur: Number(e.target.value) } })} />
            <input type="number" placeholder="Spread" value={section?.boxShadow?.spread ?? 0} onChange={(e) => onUpdate({ boxShadow: { ...(section.boxShadow || {}), spread: Number(e.target.value) } })} />
            <ColorWithAlpha value={section?.boxShadow?.color || '#000000'} onChange={(v) => onUpdate({ boxShadow: { ...(section.boxShadow || {}), color: v } })} />
          </div>
        </div>
        {/* Section Backdrop Filter */}
        <div className="editor-group" style={{ marginTop: 10 }}>
          <h5 style={{ margin: '6px 0 8px' }}>Backdrop Filter</h5>
          <div className="editor-row" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <input type="checkbox" checked={!!section?.backdrop?.enabled} onChange={(e) => onUpdate({ backdrop: { ...(section.backdrop || {}), enabled: e.target.checked } })} />
              Enable
            </label>
          </div>
          <div className="editor-row" style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8, marginTop: 8 }}>
            <div>
              <label>Blur (px)</label>
              <input type="number" min={0} value={section?.backdrop?.blur ?? 0} onChange={(e) => onUpdate({ backdrop: { ...(section.backdrop || {}), blur: Number(e.target.value) } })} />
            </div>
            <div>
              <label>Brightness (%)</label>
              <input type="number" min={0} value={section?.backdrop?.brightness ?? 100} onChange={(e) => onUpdate({ backdrop: { ...(section.backdrop || {}), brightness: Number(e.target.value) } })} />
            </div>
            <div>
              <label>Contrast (%)</label>
              <input type="number" min={0} value={section?.backdrop?.contrast ?? 100} onChange={(e) => onUpdate({ backdrop: { ...(section.backdrop || {}), contrast: Number(e.target.value) } })} />
            </div>
            <div>
              <label>Saturate (%)</label>
              <input type="number" min={0} value={section?.backdrop?.saturate ?? 100} onChange={(e) => onUpdate({ backdrop: { ...(section.backdrop || {}), saturate: Number(e.target.value) } })} />
            </div>
          </div>
        </div>
      </div>

      {/* Components */}
      <div className="editor-group">
        <h4>Components</h4>
        {/* Root drop zone for moving a component back to top level */}
        {draggingId && (
          <div
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => { e.preventDefault(); moveToRoot(draggingId); setDraggingId(null); }}
            style={{ padding: '10px', border: '2px dashed #60a5fa', borderRadius: 6, color: '#1d4ed8', textAlign: 'center', marginBottom: 8 }}
          >
            Drop here to move to top level
          </div>
        )}
        {/** helper ensures future components are collapsible by default (first open) */}
        {/** if a component has no explicit state yet, default to false except first one */}
        {/** consumers will use getIsOpen(id) */}
        {/** this keeps behavior consistent across nested trees */}
        {/** and avoids inheriting parent's open state */}
        {(section.components || []).map((c: any, idx: number) => (
          <ComponentEditor
            key={c.id}
            comp={c}
            index={idx}
            isOpen={openComponents[c.id] ?? (idx === 0)}
            getIsOpen={(id) => (openComponents[id] ?? false)}
            setOpen={(id, open) => setOpenComponents(prev => ({ ...prev, [id]: open }))}
            reorderById={reorderById}
            removeById={removeComponentById}
            updatePropsById={updatePropsById}
            updateComponentById={updateComponentById}
            setChildChooserFor={(id) => setChildChooserFor(id)}
            draggingId={draggingId}
            onDragStartComp={(id) => setDraggingId(id)}
            onDragEndComp={() => setDraggingId(null)}
            onDropIntoComp={(sourceId, targetId) => { if (!sourceId) return; if (targetId === '__root') { moveToRoot(sourceId); } else { moveAsChild(sourceId, targetId); } setDraggingId(null); }}
          />
        ))}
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
          onSelect={(t, v) => addComponent(t, v, null)}
          onCancel={() => setShowComponentChooser(false)}
        />
      )}

      {childChooserFor && (
        <ComponentChooser
          onSelect={(t, v) => addComponent(t, v, childChooserFor)}
          onCancel={() => setChildChooserFor(null)}
        />
      )}
    </div>
  );
};

export default QuickEditor;