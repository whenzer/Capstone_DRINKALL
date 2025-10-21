import React from 'react';
import type { ComponentDefinition } from '../registry';

const createFeatureBoxRenderer = (props: any) => {
  const containerStyle: React.CSSProperties = {
    backgroundColor: props.backgroundColor || '#ffffff',
    borderRadius: props.borderRadius || 8,
    padding: props.padding || 24,
    border: props.borderWidth ? `${props.borderWidth}px solid ${props.borderColor || '#e5e7eb'}` : 'none',
    boxShadow: props.showShadow ? '0 2px 8px rgba(0,0,0,0.1)' : 'none',
    display: 'flex',
    flexDirection: props.layout || 'column',
    alignItems: props.layout === 'row' ? 'center' : 'flex-start',
    gap: props.gap || 16,
    opacity: props.opacity ?? 1
  };

  const iconStyle: React.CSSProperties = {
    width: props.iconSize || 48,
    height: props.iconSize || 48,
    backgroundColor: props.iconBackground || '#f3f4f6',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: props.iconColor || '#4f46e5',
    fontSize: (props.iconSize || 48) * 0.5
  };

  const textContainerStyle: React.CSSProperties = {
    flex: 1
  };

  const titleStyle: React.CSSProperties = {
    fontSize: props.titleSize || 20,
    fontWeight: props.titleWeight || '600',
    color: props.titleColor || '#111827',
    margin: 0,
    marginBottom: 8,
    fontFamily: props.fontFamily || 'inherit'
  };

  const descriptionStyle: React.CSSProperties = {
    fontSize: props.descriptionSize || 16,
    color: props.descriptionColor || '#6b7280',
    margin: 0,
    lineHeight: 1.5,
    fontFamily: props.fontFamily || 'inherit'
  };

  return (
    <div style={containerStyle}>
      {props.showIcon && (
        <div style={iconStyle}>
          <span>★</span>
        </div>
      )}
      <div style={textContainerStyle}>
        <h3 style={titleStyle}>{props.title || 'Feature Title'}</h3>
        <p style={descriptionStyle}>
          {props.description || 'Feature description goes here. Explain the benefit or feature in detail.'}
        </p>
      </div>
    </div>
  );
};

export const featureBoxComponent: ComponentDefinition = {
  type: 'feature-box',
  label: 'Feature Box',
  category: 'Content',
  properties: [
    { name: 'layout', type: 'select', label: 'Layout', defaultValue: 'column', options: [
      { label: 'Vertical', value: 'column' },
      { label: 'Horizontal', value: 'row' }
    ]},
    { name: 'title', type: 'text', label: 'Title', defaultValue: 'Feature Title' },
    { name: 'description', type: 'text', label: 'Description', defaultValue: 'Feature description goes here. Explain the benefit or feature in detail.' },
    { name: 'backgroundColor', type: 'color', label: 'Background Color', defaultValue: '#ffffff' },
    { name: 'padding', type: 'number', label: 'Padding', defaultValue: 24, min: 0, max: 48 },
    { name: 'gap', type: 'number', label: 'Gap', defaultValue: 16, min: 0, max: 48 },
    { name: 'borderRadius', type: 'number', label: 'Border Radius', defaultValue: 8, min: 0, max: 32 },
    { name: 'showShadow', type: 'boolean', label: 'Show Shadow', defaultValue: false },
    { name: 'borderWidth', type: 'number', label: 'Border Width', defaultValue: 0, min: 0, max: 10 },
    { name: 'borderColor', type: 'color', label: 'Border Color', defaultValue: '#e5e7eb' },
    { name: 'showIcon', type: 'boolean', label: 'Show Icon', defaultValue: true },
    { name: 'iconSize', type: 'number', label: 'Icon Size', defaultValue: 48, min: 24, max: 96 },
    { name: 'iconBackground', type: 'color', label: 'Icon Background', defaultValue: '#f3f4f6' },
    { name: 'iconColor', type: 'color', label: 'Icon Color', defaultValue: '#4f46e5' },
    { name: 'titleSize', type: 'number', label: 'Title Size', defaultValue: 20, min: 16, max: 32 },
    { name: 'titleWeight', type: 'select', label: 'Title Weight', defaultValue: '600', options: [
      { label: 'Regular', value: '400' },
      { label: 'Medium', value: '500' },
      { label: 'Semi Bold', value: '600' },
      { label: 'Bold', value: '700' }
    ]},
    { name: 'titleColor', type: 'color', label: 'Title Color', defaultValue: '#111827' },
    { name: 'descriptionSize', type: 'number', label: 'Description Size', defaultValue: 16, min: 12, max: 24 },
    { name: 'descriptionColor', type: 'color', label: 'Description Color', defaultValue: '#6b7280' },
    { name: 'fontFamily', type: 'select', label: 'Font Family', defaultValue: '', options: [
      { label: 'Default', value: '' },
      { label: 'Inter', value: 'Inter' },
      { label: 'Poppins', value: 'Poppins' },
      { label: 'Montserrat', value: 'Montserrat' }
    ]},
    { name: 'opacity', type: 'range', label: 'Opacity', defaultValue: 1, min: 0, max: 1, step: 0.1 }
  ],
  preview: createFeatureBoxRenderer,
  render: createFeatureBoxRenderer
};