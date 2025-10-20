import React from 'react';
import type { ComponentDefinition } from '../registry';

const createHeroBannerRenderer = (props: any) => {
  const style: React.CSSProperties = {
    position: 'relative',
    width: '100%',
    height: props.height || 600,
    overflow: 'hidden',
    display: 'flex',
    alignItems: props.contentVerticalAlign || 'center',
    justifyContent: props.contentHorizontalAlign || 'center',
    opacity: props.opacity ?? 1
  };

  const bgStyle: React.CSSProperties = {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: props.backgroundColor || 'transparent'
  };

  if (props.backgroundImage) {
    Object.assign(bgStyle, {
      backgroundImage: `url(${props.backgroundImage})`,
      backgroundSize: props.backgroundSize || 'cover',
      backgroundPosition: props.backgroundPosition || 'center',
      filter: props.backgroundFilter ? `brightness(${props.backgroundFilter}%)` : undefined
    });
  }

  const contentStyle: React.CSSProperties = {
    position: 'relative',
    zIndex: 1,
    padding: '20px',
    maxWidth: props.contentMaxWidth || 800,
    textAlign: props.contentAlign || 'center' as const
  };

  const overlayStyle: React.CSSProperties = props.overlay ? {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: props.overlayColor || 'rgba(0,0,0,0.4)',
    zIndex: 1
  } : {};

  return (
    <div style={style}>
      <div style={bgStyle} />
      {props.overlay && <div style={overlayStyle} />}
      <div style={contentStyle}>
        {props.children || (
          <div style={{ color: props.textColor || '#ffffff' }}>
            {props.title && <h1 style={{ 
              fontSize: props.titleSize || 48,
              fontWeight: props.titleWeight || 700,
              marginBottom: '20px',
              fontFamily: props.titleFont || 'inherit'
            }}>{props.title}</h1>}
            {props.subtitle && <p style={{
              fontSize: props.subtitleSize || 20,
              fontWeight: props.subtitleWeight || 400,
              marginBottom: '30px',
              fontFamily: props.subtitleFont || 'inherit'
            }}>{props.subtitle}</p>}
          </div>
        )}
      </div>
    </div>
  );
};

export const heroBannerComponent: ComponentDefinition = {
  type: 'hero-banner',
  label: 'Hero Banner',
  category: 'Layout',
  properties: [
    { name: 'height', type: 'number', label: 'Height', defaultValue: 600, min: 200, max: 1200 },
    { name: 'backgroundImage', type: 'text', label: 'Background Image URL', defaultValue: '' },
    { name: 'backgroundColor', type: 'color', label: 'Background Color', defaultValue: '#000000' },
    { name: 'backgroundSize', type: 'select', label: 'Background Size', defaultValue: 'cover', options: [
      { label: 'Cover', value: 'cover' },
      { label: 'Contain', value: 'contain' },
      { label: 'Auto', value: 'auto' }
    ]},
    { name: 'backgroundPosition', type: 'select', label: 'Background Position', defaultValue: 'center', options: [
      { label: 'Center', value: 'center' },
      { label: 'Top', value: 'top' },
      { label: 'Bottom', value: 'bottom' }
    ]},
    { name: 'backgroundFilter', type: 'number', label: 'Background Brightness', defaultValue: 100, min: 0, max: 200 },
    { name: 'overlay', type: 'boolean', label: 'Show Overlay', defaultValue: false },
    { name: 'overlayColor', type: 'color', label: 'Overlay Color', defaultValue: 'rgba(0,0,0,0.4)' },
    { name: 'title', type: 'text', label: 'Title', defaultValue: 'Welcome to DrinkAll' },
    { name: 'titleSize', type: 'number', label: 'Title Size', defaultValue: 48, min: 20, max: 120 },
    { name: 'titleWeight', type: 'select', label: 'Title Weight', defaultValue: '700', options: [
      { label: 'Regular', value: '400' },
      { label: 'Medium', value: '500' },
      { label: 'Semi Bold', value: '600' },
      { label: 'Bold', value: '700' }
    ]},
    { name: 'titleFont', type: 'select', label: 'Title Font', defaultValue: '', options: [
      { label: 'Default', value: '' },
      { label: 'Inter', value: 'Inter' },
      { label: 'Poppins', value: 'Poppins' },
      { label: 'Montserrat', value: 'Montserrat' }
    ]},
    { name: 'subtitle', type: 'text', label: 'Subtitle', defaultValue: 'Discover our premium collection' },
    { name: 'subtitleSize', type: 'number', label: 'Subtitle Size', defaultValue: 20, min: 14, max: 48 },
    { name: 'subtitleWeight', type: 'select', label: 'Subtitle Weight', defaultValue: '400', options: [
      { label: 'Regular', value: '400' },
      { label: 'Medium', value: '500' },
      { label: 'Semi Bold', value: '600' }
    ]},
    { name: 'subtitleFont', type: 'select', label: 'Subtitle Font', defaultValue: '', options: [
      { label: 'Default', value: '' },
      { label: 'Inter', value: 'Inter' },
      { label: 'Poppins', value: 'Poppins' },
      { label: 'Montserrat', value: 'Montserrat' }
    ]},
    { name: 'textColor', type: 'color', label: 'Text Color', defaultValue: '#ffffff' },
    { name: 'contentMaxWidth', type: 'number', label: 'Content Max Width', defaultValue: 800, min: 400, max: 1600 },
    { name: 'contentAlign', type: 'select', label: 'Content Text Align', defaultValue: 'center', options: [
      { label: 'Left', value: 'left' },
      { label: 'Center', value: 'center' },
      { label: 'Right', value: 'right' }
    ]},
    { name: 'contentVerticalAlign', type: 'select', label: 'Vertical Align', defaultValue: 'center', options: [
      { label: 'Top', value: 'flex-start' },
      { label: 'Center', value: 'center' },
      { label: 'Bottom', value: 'flex-end' }
    ]},
    { name: 'contentHorizontalAlign', type: 'select', label: 'Horizontal Align', defaultValue: 'center', options: [
      { label: 'Left', value: 'flex-start' },
      { label: 'Center', value: 'center' },
      { label: 'Right', value: 'flex-end' }
    ]},
    { name: 'opacity', type: 'range', label: 'Opacity', defaultValue: 1, min: 0, max: 1, step: 0.1 }
  ],
  preview: createHeroBannerRenderer,
  render: createHeroBannerRenderer
};