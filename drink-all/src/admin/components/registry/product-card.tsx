import React from 'react';
import type { ComponentDefinition } from '../registry';

const createProductCardRenderer = (props: any) => {
  const product = props.product || null;
  const formatPrice = (v?: number) => {
    if (typeof v !== 'number' || Number.isNaN(v)) return '₱0.00';
    try { return v.toLocaleString('en-PH', { style: 'currency', currency: 'PHP', minimumFractionDigits: 2 }); } catch { return `₱${(v || 0).toFixed(2)}`; }
  };
  const cardStyle: React.CSSProperties = {
    backgroundColor: props.backgroundColor || '#ffffff',
    borderRadius: props.borderRadius || 8,
    overflow: 'hidden',
    boxShadow: props.showShadow ? '0 2px 8px rgba(0,0,0,0.1)' : 'none',
    border: props.borderWidth ? `${props.borderWidth}px solid ${props.borderColor || '#e5e7eb'}` : 'none',
    display: 'flex',
    flexDirection: 'column',
    opacity: props.opacity ?? 1
  };

  const imageStyle: React.CSSProperties = {
    width: '100%',
    aspectRatio: '1',
    objectFit: 'cover',
    backgroundColor: '#f3f4f6'
  };

  const contentStyle: React.CSSProperties = {
    padding: props.contentPadding || 16,
    display: 'flex',
    flexDirection: 'column',
    gap: 8
  };

  const titleStyle: React.CSSProperties = {
    fontSize: props.titleSize || 16,
    fontWeight: props.titleWeight || '600',
    color: props.titleColor || '#111827',
    margin: 0,
    fontFamily: props.fontFamily || 'inherit'
  };

  const priceStyle: React.CSSProperties = {
    fontSize: props.priceSize || 18,
    fontWeight: props.priceWeight || '700',
    color: props.priceColor || '#111827',
    margin: 0
  };

  const buttonStyle: React.CSSProperties = {
    backgroundColor: props.buttonColor || '#4f46e5',
    color: props.buttonTextColor || '#ffffff',
    padding: '8px 16px',
    borderRadius: 4,
    border: 'none',
    cursor: 'pointer',
    fontSize: 14,
    fontWeight: 500,
    textAlign: 'center',
    textDecoration: 'none',
    display: 'inline-block',
    marginTop: 'auto'
  };

  const handleView = (e: React.MouseEvent) => {
    e.preventDefault();
    // Fire a custom event that public LandingPage can listen for to open modal
    if (product && product._id) {
      try {
        const detail = { productId: product._id, product };
        window.dispatchEvent(new CustomEvent('openProductModalById', { detail }));
      } catch {}
    }
  };

  return (
    <div style={cardStyle}>
      {props.showImage && (
        product?.image ? (<img src={product.image} alt={product.name} style={imageStyle} />) : (<div style={imageStyle} />)
      )}
      <div style={contentStyle}>
        <h3 style={titleStyle}>{product?.name || 'Product Name'}</h3>
  {props.showPrice && <div style={priceStyle}>{typeof product?.price === 'number' ? formatPrice(product.price) : '₱99.99'}</div>}
        {props.showButton && (
          <a href="#" style={buttonStyle} onClick={handleView}>
            {props.buttonText || 'View Product'}
          </a>
        )}
      </div>
    </div>
  );
};

export const productCardComponent: ComponentDefinition = {
  type: 'product-card',
  label: 'Product Card',
  category: 'Commerce',
  properties: [
    { name: 'productId', type: 'text', label: 'Product ID', defaultValue: '' },
    { name: 'backgroundColor', type: 'color', label: 'Background Color', defaultValue: '#ffffff' },
    { name: 'borderRadius', type: 'number', label: 'Border Radius', defaultValue: 8, min: 0, max: 32 },
    { name: 'showShadow', type: 'boolean', label: 'Show Shadow', defaultValue: true },
    { name: 'borderWidth', type: 'number', label: 'Border Width', defaultValue: 0, min: 0, max: 10 },
    { name: 'borderColor', type: 'color', label: 'Border Color', defaultValue: '#e5e7eb' },
    { name: 'contentPadding', type: 'number', label: 'Content Padding', defaultValue: 16, min: 0, max: 48 },
    { name: 'showImage', type: 'boolean', label: 'Show Image', defaultValue: true },
    { name: 'titleSize', type: 'number', label: 'Title Size', defaultValue: 16, min: 12, max: 32 },
    { name: 'titleWeight', type: 'select', label: 'Title Weight', defaultValue: '600', options: [
      { label: 'Regular', value: '400' },
      { label: 'Medium', value: '500' },
      { label: 'Semi Bold', value: '600' },
      { label: 'Bold', value: '700' }
    ]},
    { name: 'titleColor', type: 'color', label: 'Title Color', defaultValue: '#111827' },
    { name: 'showPrice', type: 'boolean', label: 'Show Price', defaultValue: true },
    { name: 'priceSize', type: 'number', label: 'Price Size', defaultValue: 18, min: 12, max: 32 },
    { name: 'priceWeight', type: 'select', label: 'Price Weight', defaultValue: '700', options: [
      { label: 'Regular', value: '400' },
      { label: 'Medium', value: '500' },
      { label: 'Semi Bold', value: '600' },
      { label: 'Bold', value: '700' }
    ]},
    { name: 'priceColor', type: 'color', label: 'Price Color', defaultValue: '#111827' },
    { name: 'fontFamily', type: 'select', label: 'Font Family', defaultValue: '', options: [
      { label: 'Default', value: '' },
      { label: 'Inter', value: 'Inter' },
      { label: 'Poppins', value: 'Poppins' },
      { label: 'Montserrat', value: 'Montserrat' }
    ]},
    { name: 'showButton', type: 'boolean', label: 'Show Button', defaultValue: true },
    { name: 'buttonText', type: 'text', label: 'Button Text', defaultValue: 'View Product' },
    { name: 'buttonColor', type: 'color', label: 'Button Color', defaultValue: '#4f46e5' },
    { name: 'buttonTextColor', type: 'color', label: 'Button Text Color', defaultValue: '#ffffff' },
    { name: 'opacity', type: 'range', label: 'Opacity', defaultValue: 1, min: 0, max: 1, step: 0.1 }
  ],
  preview: createProductCardRenderer,
  render: createProductCardRenderer
};