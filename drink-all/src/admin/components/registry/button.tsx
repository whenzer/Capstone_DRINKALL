import React from 'react';
import type { ComponentDefinition } from '../registry';

const createButtonRenderer = (props: any) => {
  const style: React.CSSProperties = {
    display: 'inline-block',
    padding: `${props.paddingY || 12}px ${props.paddingX || 24}px`,
    backgroundColor: props.backgroundColor || '#111111',
    color: props.textColor || '#ffffff',
    fontSize: `${props.fontSize || 16}px`,
    fontFamily: props.fontFamily || 'inherit',
    fontWeight: props.fontWeight || '500',
    borderRadius: props.borderRadius || 4,
    border: props.borderWidth ? `${props.borderWidth}px solid ${props.borderColor || '#000000'}` : 'none',
    cursor: 'pointer',
    textDecoration: 'none',
    textAlign: 'center',
    transition: 'all 0.2s ease',
    opacity: props.opacity ?? 1,
    minWidth: props.minWidth || 120
  };

  const content = (
    <div style={style}>
      {props.text || 'Click me'}
    </div>
  );

  if (props.url) {
    return (
      <a 
        href={props.url}
        target={props.openInNewTab ? '_blank' : '_self'}
        rel={props.openInNewTab ? 'noopener noreferrer' : undefined}
        style={{ textDecoration: 'none' }}
      >
        {content}
      </a>
    );
  }

  return content;
};

export const buttonComponent: ComponentDefinition = {
  type: 'button',
  label: 'Button',
  category: 'Interactive',
  properties: [
    { name: 'text', type: 'text', label: 'Button Text', defaultValue: 'Click me' },
    { name: 'url', type: 'text', label: 'Link URL', defaultValue: '' },
    { name: 'openInNewTab', type: 'boolean', label: 'Open in New Tab', defaultValue: false },
    { name: 'backgroundColor', type: 'color', label: 'Background Color', defaultValue: '#111111' },
    { name: 'textColor', type: 'color', label: 'Text Color', defaultValue: '#ffffff' },
    { name: 'fontSize', type: 'number', label: 'Font Size', defaultValue: 16, min: 12, max: 48 },
    { name: 'fontFamily', type: 'select', label: 'Font', defaultValue: '', options: [
      { label: 'Default', value: '' },
      { label: 'Inter', value: 'Inter' },
      { label: 'Poppins', value: 'Poppins' },
      { label: 'Montserrat', value: 'Montserrat' },
      { label: 'Roboto', value: 'Roboto' }
    ]},
    { name: 'fontWeight', type: 'select', label: 'Weight', defaultValue: '500', options: [
      { label: 'Regular', value: '400' },
      { label: 'Medium', value: '500' },
      { label: 'Semi Bold', value: '600' },
      { label: 'Bold', value: '700' }
    ]},
    { name: 'borderRadius', type: 'number', label: 'Border Radius', defaultValue: 4, min: 0, max: 50 },
    { name: 'borderWidth', type: 'number', label: 'Border Width', defaultValue: 0, min: 0, max: 10 },
    { name: 'borderColor', type: 'color', label: 'Border Color', defaultValue: '#000000' },
    { name: 'paddingX', type: 'number', label: 'Horizontal Padding', defaultValue: 24, min: 8, max: 100 },
    { name: 'paddingY', type: 'number', label: 'Vertical Padding', defaultValue: 12, min: 4, max: 50 },
    { name: 'minWidth', type: 'number', label: 'Min Width', defaultValue: 120, min: 0, max: 500 },
    { name: 'opacity', type: 'range', label: 'Opacity', defaultValue: 1, min: 0, max: 1, step: 0.1 }
  ],
  preview: createButtonRenderer,
  render: createButtonRenderer
};