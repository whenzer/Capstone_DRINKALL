import React from 'react';

export interface PropertyDefinition {
  name: string;
  type: 'text' | 'number' | 'color' | 'select' | 'boolean' | 'range';
  label: string;
  defaultValue?: any;
  options?: Array<{ label: string; value: any }>;
  min?: number;
  max?: number;
  step?: number;
}

export interface ComponentDefinition {
  type: string;
  label: string;
  category?: string;
  properties: PropertyDefinition[];
  preview: (props: any) => React.ReactNode;
  render: (props: any) => React.ReactNode;
  defaultProps?: Record<string, any>;
}

class ComponentRegistry {
  private components: Map<string, ComponentDefinition> = new Map();

  register(definition: ComponentDefinition) {
    this.components.set(definition.type, definition);
  }

  get(type: string): ComponentDefinition | undefined {
    return this.components.get(type);
  }

  getAll(): ComponentDefinition[] {
    return Array.from(this.components.values());
  }

  getByCategory(): Record<string, ComponentDefinition[]> {
    const categories: Record<string, ComponentDefinition[]> = {};
    
    this.components.forEach(def => {
      const cat = def.category || 'Other';
      if (!categories[cat]) categories[cat] = [];
      categories[cat].push(def);
    });

    return categories;
  }
}

// Create and configure the registry
const registry = new ComponentRegistry();

// Utility function to create text component renderer
const createTextRenderer = (props: any) => {
  const Tag = props.variant || 'p';
  const style = {
    color: props.color || '#111111',
    fontSize: `${props.size || 16}px`,
    textAlign: props.align || 'left',
    fontFamily: props.fontFamily || 'inherit',
    fontWeight: props.weight || '400',
    lineHeight: props.lineHeight || 1.5,
    opacity: props.opacity ?? 1
  } as const;
  
  return React.createElement(Tag, { style }, props.text || 'New text');
};

// Register built-in components
registry.register({
  type: 'text',
  label: 'Text',
  category: 'Basic',
  properties: [
    { name: 'text', type: 'text', label: 'Content', defaultValue: 'New text' },
    { name: 'variant', type: 'select', label: 'Style', defaultValue: 'p', options: [
      { label: 'Paragraph', value: 'p' },
      { label: 'Heading 1', value: 'h1' },
      { label: 'Heading 2', value: 'h2' },
      { label: 'Heading 3', value: 'h3' }
    ]},
    { name: 'color', type: 'color', label: 'Color', defaultValue: '#111111' },
    { name: 'size', type: 'number', label: 'Font Size', defaultValue: 16, min: 8, max: 96 },
    { name: 'align', type: 'select', label: 'Alignment', defaultValue: 'left', options: [
      { label: 'Left', value: 'left' },
      { label: 'Center', value: 'center' },
      { label: 'Right', value: 'right' }
    ]},
    { name: 'fontFamily', type: 'select', label: 'Font', defaultValue: '', options: [
      { label: 'Default', value: '' },
      { label: 'Inter', value: 'Inter' },
      { label: 'Poppins', value: 'Poppins' },
      { label: 'Montserrat', value: 'Montserrat' },
      { label: 'Roboto', value: 'Roboto' },
      { label: 'Open Sans', value: 'Open Sans' }
    ]},
    { name: 'weight', type: 'select', label: 'Weight', defaultValue: '400', options: [
      { label: 'Regular', value: '400' },
      { label: 'Medium', value: '500' },
      { label: 'Semi Bold', value: '600' },
      { label: 'Bold', value: '700' }
    ]},
    { name: 'lineHeight', type: 'number', label: 'Line Height', defaultValue: 1.5, min: 0.8, max: 3, step: 0.1 }
  ],
  preview: createTextRenderer,
  render: createTextRenderer
});

// Utility function to create shape renderer
const createShapeRenderer = (props: any) => {
  if (props.shapeType === 'circle') {
    return React.createElement('div', {
      style: {
        width: props.width || 100,
        height: props.height || 100,
        backgroundColor: props.color || '#3b82f6',
        border: props.borderWidth ? `${props.borderWidth}px solid ${props.borderColor || '#2563eb'}` : 'none',
        borderRadius: '50%',
        transform: props.rotate ? `rotate(${props.rotate}deg)` : undefined,
        opacity: props.opacity ?? 1
      }
    });
  }

  if (props.shapeType === 'triangle') {
    return React.createElement('div', {
      style: {
        width: props.width || 100,
        height: props.height || 100,
        position: 'relative',
        transform: props.rotate ? `rotate(${props.rotate}deg)` : undefined,
      },
      children: React.createElement('div', {
        style: {
          width: 0,
          height: 0,
          borderLeft: `${(props.width || 100) / 2}px solid transparent`,
          borderRight: `${(props.width || 100) / 2}px solid transparent`,
          borderBottom: `${props.height || 100}px solid ${props.color || '#3b82f6'}`,
          opacity: props.opacity ?? 1
        }
      })
    });
  }

  return React.createElement('div', {
    style: {
      width: props.width || 100,
      height: props.height || 100,
      backgroundColor: props.color || '#3b82f6',
      border: props.borderWidth ? `${props.borderWidth}px solid ${props.borderColor || '#2563eb'}` : 'none',
      transform: props.rotate ? `rotate(${props.rotate}deg)` : undefined,
      opacity: props.opacity ?? 1
    }
  });
};

registry.register({
  type: 'shape',
  label: 'Shape',
  category: 'Basic',
  properties: [
    { name: 'shapeType', type: 'select', label: 'Type', defaultValue: 'rectangle', options: [
      { label: 'Rectangle', value: 'rectangle' },
      { label: 'Circle', value: 'circle' },
      { label: 'Triangle', value: 'triangle' }
    ]},
    { name: 'width', type: 'number', label: 'Width', defaultValue: 100, min: 10, max: 500 },
    { name: 'height', type: 'number', label: 'Height', defaultValue: 100, min: 10, max: 500 },
    { name: 'color', type: 'color', label: 'Fill Color', defaultValue: '#3b82f6' },
    { name: 'borderColor', type: 'color', label: 'Border Color', defaultValue: '#2563eb' },
    { name: 'borderWidth', type: 'number', label: 'Border Width', defaultValue: 0, min: 0, max: 20 },
    { name: 'rotate', type: 'number', label: 'Rotation', defaultValue: 0, min: 0, max: 360 },
    { name: 'opacity', type: 'range', label: 'Opacity', defaultValue: 1, min: 0, max: 1, step: 0.1 }
  ],
  preview: createShapeRenderer,
  render: createShapeRenderer
});

const createDividerRenderer = (props: any) => {
  return React.createElement('div', {
    style: {
      width: props.width || 140,
      height: props.height || 4,
      backgroundColor: props.color || '#111111',
      opacity: props.opacity ?? 1
    }
  });
};

registry.register({
  type: 'divider',
  label: 'Divider',
  category: 'Basic',
  properties: [
    { name: 'width', type: 'number', label: 'Width', defaultValue: 140, min: 1, max: 1200 },
    { name: 'height', type: 'number', label: 'Height', defaultValue: 4, min: 1, max: 100 },
    { name: 'color', type: 'color', label: 'Color', defaultValue: '#111111' },
    { name: 'opacity', type: 'range', label: 'Opacity', defaultValue: 1, min: 0, max: 1, step: 0.1 }
  ],
  preview: createDividerRenderer,
  render: createDividerRenderer
});

const createProductsRenderer = (props: any) => {
  return React.createElement('div', {
    style: {
      padding: '1rem',
      backgroundColor: '#f9fafb',
      borderRadius: '0.5rem',
      opacity: props.opacity ?? 1
    },
    children: [
      React.createElement('div', { key: 'title', style: { marginBottom: '0.5rem' } }, 
        `${props.source === 'featured' ? 'Featured' : props.category} Products`
      ),
      React.createElement('div', { key: 'count' }, 
        `Showing ${props.limit} products`
      )
    ]
  });
};

registry.register({
  type: 'products',
  label: 'Products',
  category: 'Content',
  properties: [
    { name: 'source', type: 'select', label: 'Source', defaultValue: 'featured', options: [
      { label: 'Featured Products', value: 'featured' },
      { label: 'Category Products', value: 'category' }
    ]},
    { name: 'category', type: 'text', label: 'Category Name' },
    { name: 'limit', type: 'number', label: 'Number of Products', defaultValue: 4, min: 1, max: 12 }
  ],
  preview: createProductsRenderer,
  render: createProductsRenderer
});

const createImageRenderer = (props: any) => {
  const style = {
    display: 'block',
    width: '100%',
    height: '100%',
    objectFit: props.fit || 'cover',
    opacity: props.opacity ?? 1
  } as const;

  if (!props.src) {
    return React.createElement('div', {
      style: {
        ...style,
        backgroundColor: '#f3f4f6',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: '#9ca3af',
        fontSize: '14px'
      }
    }, 'No image selected');
  }

  return React.createElement('img', {
    src: props.src,
    alt: props.alt || '',
    style
  });
};

registry.register({
  type: 'image',
  label: 'Image',
  category: 'Media',
  properties: [
    { name: 'src', type: 'text', label: 'Image URL', defaultValue: '' },
    { name: 'alt', type: 'text', label: 'Alt Text', defaultValue: '' },
    { name: 'fit', type: 'select', label: 'Object Fit', defaultValue: 'cover', options: [
      { label: 'Cover', value: 'cover' },
      { label: 'Contain', value: 'contain' },
      { label: 'Fill', value: 'fill' }
    ]},
    { name: 'opacity', type: 'range', label: 'Opacity', defaultValue: 1, min: 0, max: 1, step: 0.1 }
  ],
  preview: createImageRenderer,
  render: createImageRenderer
});

// Function to register a new component type at runtime
export const registerComponent = (definition: ComponentDefinition) => {
  registry.register(definition);
};

// Container component for nested layouts
registry.register({
  type: 'container',
  label: 'Container',
  category: 'Layout',
  properties: [
    // Left intentionally simple; Container is edited via QuickEditor using section-like layout/background/style
  ],
  preview: (props) => {
    // Normalize layout similar to sections
    const layout = {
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
      ...(props?.layout || {})
    } as any;

    const mapAlign = (val?: string): React.CSSProperties['justifyContent'] => {
      if (!val) return 'flex-start';
      if (val === 'start') return 'flex-start';
      if (val === 'end') return 'flex-end';
      return val as any;
    };

    const isImg = props?.background?.mode === 'image' && props?.background?.image;

    const style: React.CSSProperties = {
      width: '100%',
      height: '100%',
      border: '1px dashed #ccc',
      display: layout.type === 'grid' ? 'grid' : 'flex',
      flexDirection: layout.direction === 'vertical' ? 'column' : 'row',
      justifyContent: mapAlign(layout.justifyContent),
      alignItems: mapAlign(layout.alignItems) as any,
      gap: `${layout.gap}px`,
      paddingTop: layout.padding.top,
      paddingRight: layout.padding.right,
      paddingBottom: layout.padding.bottom,
      paddingLeft: layout.padding.left,
      gridTemplateColumns: layout.type === 'grid' ? `repeat(${layout.gridColumns}, 1fr)` : undefined,
      gridTemplateRows: layout.type === 'grid' ? `repeat(${layout.gridRows}, auto)` : undefined,
      maxWidth: layout.containerWidth === 'narrow' ? '800px' : (layout.containerWidth === 'contained' ? '1200px' : '100%'),
      margin: '0 auto',
      position: 'relative',
    };

    // Per-corner radii via style.borderRadius
    const br = props?.style?.borderRadius || {};
    (style as any).borderTopLeftRadius = typeof br.topLeft === 'number' ? `${br.topLeft}px` : undefined;
    (style as any).borderTopRightRadius = typeof br.topRight === 'number' ? `${br.topRight}px` : undefined;
    (style as any).borderBottomRightRadius = typeof br.bottomRight === 'number' ? `${br.bottomRight}px` : undefined;
    (style as any).borderBottomLeftRadius = typeof br.bottomLeft === 'number' ? `${br.bottomLeft}px` : undefined;
    if (br.topLeft || br.topRight || br.bottomRight || br.bottomLeft) {
      (style as any).overflow = 'hidden';
    }

    // Background layer behind content; avoids opacity cascading to children
    const isolate = !!(props as any)?.isolateOpacity;
    const ownOpacity = typeof (props as any)?.opacity === 'number' ? (props as any).opacity : 1;
    const bgLayer: React.CSSProperties = {
      position: 'absolute',
      inset: 0,
      zIndex: 0,
      pointerEvents: 'none',
      background: !isImg ? (props?.background?.color || 'transparent') : undefined,
      backgroundImage: isImg ? `url(${props.background.image})` : undefined,
      backgroundSize: isImg ? 'cover' : undefined,
      backgroundPosition: isImg ? 'center' : undefined,
      backgroundRepeat: isImg ? 'no-repeat' : undefined,
      opacity: isolate ? ownOpacity : 1,
    };

    // Show placeholder for children
    // If not isolating, apply opacity to wrapper to also affect children
    if (!isolate && ownOpacity < 1) {
      (style as any).opacity = ownOpacity;
    }

    return React.createElement('div', { style }, [
      React.createElement('div', { key: 'bg', style: bgLayer }),
      React.createElement('div', { 
        key: 'placeholder',
        style: { 
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          color: '#666',
          fontSize: '14px',
          textAlign: 'center'
        }
      }, 'Drop components here'),
      props.children
    ]);
  },
  render: (props) => {
    const layout = {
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
      ...(props?.layout || {})
    } as any;

    const mapAlign = (val?: string): React.CSSProperties['justifyContent'] => {
      if (!val) return 'flex-start';
      if (val === 'start') return 'flex-start';
      if (val === 'end') return 'flex-end';
      return val as any;
    };

    const isImg = props?.background?.mode === 'image' && props?.background?.image;

    const style: React.CSSProperties = {
      width: '100%',
      height: '100%',
      display: layout.type === 'grid' ? 'grid' : 'flex',
      flexDirection: layout.direction === 'vertical' ? 'column' : 'row',
      justifyContent: mapAlign(layout.justifyContent),
      alignItems: mapAlign(layout.alignItems) as any,
      gap: `${layout.gap}px`,
      paddingTop: layout.padding.top,
      paddingRight: layout.padding.right,
      paddingBottom: layout.padding.bottom,
      paddingLeft: layout.padding.left,
      gridTemplateColumns: layout.type === 'grid' ? `repeat(${layout.gridColumns}, 1fr)` : undefined,
      gridTemplateRows: layout.type === 'grid' ? `repeat(${layout.gridRows}, auto)` : undefined,
      maxWidth: layout.containerWidth === 'narrow' ? '800px' : (layout.containerWidth === 'contained' ? '1200px' : '100%'),
      margin: '0 auto',
      position: 'relative',
    };

    const br = props?.style?.borderRadius || {};
    (style as any).borderTopLeftRadius = typeof br.topLeft === 'number' ? `${br.topLeft}px` : undefined;
    (style as any).borderTopRightRadius = typeof br.topRight === 'number' ? `${br.topRight}px` : undefined;
    (style as any).borderBottomRightRadius = typeof br.bottomRight === 'number' ? `${br.bottomRight}px` : undefined;
    (style as any).borderBottomLeftRadius = typeof br.bottomLeft === 'number' ? `${br.bottomLeft}px` : undefined;
    if (br.topLeft || br.topRight || br.bottomRight || br.bottomLeft) {
      (style as any).overflow = 'hidden';
    }

    // Background layer behind content; avoids opacity cascading to children
    const isolate = !!(props as any)?.isolateOpacity;
    const ownOpacity = typeof (props as any)?.opacity === 'number' ? (props as any).opacity : 1;
    const bgLayer: React.CSSProperties = {
      position: 'absolute',
      inset: 0,
      zIndex: 0,
      pointerEvents: 'none',
      background: !isImg ? (props?.background?.color || 'transparent') : undefined,
      backgroundImage: isImg ? `url(${props.background.image})` : undefined,
      backgroundSize: isImg ? 'cover' : undefined,
      backgroundPosition: isImg ? 'center' : undefined,
      backgroundRepeat: isImg ? 'no-repeat' : undefined,
      opacity: isolate ? ownOpacity : 1,
    };

    // If not isolating, apply opacity to wrapper to also affect children
    if (!isolate && ownOpacity < 1) {
      (style as any).opacity = ownOpacity;
    }

    return React.createElement('div', { 
      style,
      className: 'container-component',
      'data-type': 'container'
    }, [
      React.createElement('div', { key: 'bg', style: bgLayer }),
      ...(Array.isArray(props.children) ? props.children : [props.children])
    ]);
  }
});

// Register all wine shop components
import { buttonComponent } from './registry/button';
import { heroBannerComponent } from './registry/hero-banner';
import { productCardComponent } from './registry/product-card';
import { featureBoxComponent } from './registry/feature-box';

registry.register(buttonComponent);
registry.register(heroBannerComponent);
registry.register(productCardComponent);
registry.register(featureBoxComponent);

// Export the registry instance
export default registry;