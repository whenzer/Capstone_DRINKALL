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
    lineHeight: props.lineHeight || 1.5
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
      borderRadius: '0.5rem'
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
  const sizeMap = {
    small: { maxWidth: '200px', maxHeight: '200px' },
    medium: { maxWidth: '400px', maxHeight: '400px' },
    large: { maxWidth: '800px', maxHeight: '800px' }
  };

  const style = {
    display: 'block',
    width: '100%',
    height: '100%',
    objectFit: props.fit || 'cover',
    opacity: props.opacity ?? 1,
    ...(sizeMap[props.size as keyof typeof sizeMap] || sizeMap.medium)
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
    { name: 'size', type: 'select', label: 'Size', defaultValue: 'medium', options: [
      { label: 'Small', value: 'small' },
      { label: 'Medium', value: 'medium' },
      { label: 'Large', value: 'large' }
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
    { 
      name: 'layoutType', 
      type: 'select', 
      label: 'Layout Type', 
      defaultValue: 'flex',
      options: [
        { label: 'Flex Layout', value: 'flex' },
        { label: 'Grid Layout', value: 'grid' },
        { label: 'Absolute Position', value: 'absolute' }
      ]
    },
    { 
      name: 'direction', 
      type: 'select', 
      label: 'Direction', 
      defaultValue: 'vertical',
      options: [
        { label: 'Vertical', value: 'vertical' },
        { label: 'Horizontal', value: 'horizontal' }
      ]
    },
    { 
      name: 'justifyContent', 
      type: 'select', 
      label: 'Justify Content', 
      defaultValue: 'start',
      options: [
        { label: 'Start', value: 'start' },
        { label: 'Center', value: 'center' },
        { label: 'End', value: 'end' },
        { label: 'Space Between', value: 'space-between' },
        { label: 'Space Around', value: 'space-around' },
        { label: 'Space Evenly', value: 'space-evenly' }
      ]
    },
    { 
      name: 'alignItems', 
      type: 'select', 
      label: 'Align Items', 
      defaultValue: 'start',
      options: [
        { label: 'Start', value: 'start' },
        { label: 'Center', value: 'center' },
        { label: 'End', value: 'end' },
        { label: 'Stretch', value: 'stretch' }
      ]
    },
    { name: 'gap', type: 'number', label: 'Gap', defaultValue: 16, min: 0, max: 100 },
    { name: 'paddingTop', type: 'number', label: 'Padding Top', defaultValue: 0, min: 0, max: 200 },
    { name: 'paddingRight', type: 'number', label: 'Padding Right', defaultValue: 0, min: 0, max: 200 },
    { name: 'paddingBottom', type: 'number', label: 'Padding Bottom', defaultValue: 0, min: 0, max: 200 },
    { name: 'paddingLeft', type: 'number', label: 'Padding Left', defaultValue: 0, min: 0, max: 200 },
    { 
      name: 'gridColumns', 
      type: 'number', 
      label: 'Grid Columns', 
      defaultValue: 3, 
      min: 1, 
      max: 12 
    },
    { 
      name: 'gridRows', 
      type: 'number', 
      label: 'Grid Rows', 
      defaultValue: 1, 
      min: 1, 
      max: 12 
    },
    { 
      name: 'containerWidth', 
      type: 'select', 
      label: 'Container Width', 
      defaultValue: 'contained',
      options: [
        { label: 'Full Width', value: 'full' },
        { label: 'Contained', value: 'contained' },
        { label: 'Narrow', value: 'narrow' }
      ]
    },
    { 
      name: 'verticalAlignment', 
      type: 'select', 
      label: 'Vertical Alignment', 
      defaultValue: 'top',
      options: [
        { label: 'Top', value: 'top' },
        { label: 'Center', value: 'center' },
        { label: 'Bottom', value: 'bottom' }
      ]
    },
    { 
      name: 'horizontalAlignment', 
      type: 'select', 
      label: 'Horizontal Alignment', 
      defaultValue: 'left',
      options: [
        { label: 'Left', value: 'left' },
        { label: 'Center', value: 'center' },
        { label: 'Right', value: 'right' }
      ]
    }
  ],
  preview: (props) => {
    const style = {
      width: '100%',
      minHeight: '100px',
      border: '1px dashed #ccc',
      display: props.layoutType === 'grid' ? 'grid' : 'flex',
      flexDirection: props.direction === 'vertical' ? 'column' : 'row',
      justifyContent: props.justifyContent || 'start',
      alignItems: props.alignItems || 'start',
      gap: `${props.gap || 16}px`,
      paddingTop: props.paddingTop || 0,
      paddingRight: props.paddingRight || 0,
      paddingBottom: props.paddingBottom || 0,
      paddingLeft: props.paddingLeft || 0,
      gridTemplateColumns: props.layoutType === 'grid' ? `repeat(${props.gridColumns || 3}, 1fr)` : undefined,
      gridTemplateRows: props.layoutType === 'grid' ? `repeat(${props.gridRows || 1}, auto)` : undefined,
      maxWidth: props.containerWidth === 'narrow' ? '800px' : (props.containerWidth === 'contained' ? '1200px' : '100%'),
      margin: '0 auto',
      position: 'relative'
    };

    // Show placeholder for children
    return React.createElement('div', { style }, [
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
    const style = {
      width: '100%',
      minHeight: '100px',
      display: props.layoutType === 'grid' ? 'grid' : 'flex',
      flexDirection: props.direction === 'vertical' ? 'column' : 'row',
      justifyContent: props.justifyContent || 'start',
      alignItems: props.alignItems || 'start',
      gap: `${props.gap || 16}px`,
      paddingTop: props.paddingTop || 0,
      paddingRight: props.paddingRight || 0,
      paddingBottom: props.paddingBottom || 0,
      paddingLeft: props.paddingLeft || 0,
      gridTemplateColumns: props.layoutType === 'grid' ? `repeat(${props.gridColumns || 3}, 1fr)` : undefined,
      gridTemplateRows: props.layoutType === 'grid' ? `repeat(${props.gridRows || 1}, auto)` : undefined,
      maxWidth: props.containerWidth === 'narrow' ? '800px' : (props.containerWidth === 'contained' ? '1200px' : '100%'),
      margin: '0 auto',
      position: 'relative'
    };

    return React.createElement('div', { 
      style,
      className: 'container-component',
      'data-type': 'container'
    }, props.children);
  }
});

// Export the registry instance
export default registry;