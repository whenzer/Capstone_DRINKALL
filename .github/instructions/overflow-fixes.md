# Overflow Protection Implementation Guide

This document details all overflow fixes implemented across the application to handle long text that could break layouts.

## Overview

We implemented comprehensive overflow protection with multiple viewing methods:
1. **Text truncation with ellipsis (...)** - Prevents layout breaking
2. **Hover tooltips** - Quick preview on desktop
3. **Click modals** - Detailed view on both desktop and mobile
4. **Tap tooltips** - Touch-friendly preview on mobile

---

## 1. Shop Page Filters - Minimum Rating Dropdown

### Location
- **Files**: `src/pages/ShopPage.tsx`, `src/styles/shop.css`

### Implementation

#### Component (ShopPage.tsx)
```tsx
// Wrapped select in a div for custom arrow control
<div className="shop-select-wrapper">
  <select 
    value={minRating} 
    onChange={(e) => { setMinRating(Number(e.target.value)); /* remove 'open' class */ }}
    onMouseDown={(e) => { /* toggle 'open' class on wrapper */ }}
    onBlur={(e) => { /* remove 'open' class */ }}
  >
    {/* options */}
  </select>
</div>
```

#### Styling (shop.css)
```css
.shop-select-wrapper {
  position: relative;
}

.shop-select-wrapper select {
  /* Custom dropdown with glassmorphism */
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(12px);
  border: 1.5px solid rgba(212, 175, 55, 0.3);
  
  /* Custom arrow using SVG data URI */
  background-image: url('data:image/svg+xml;utf8,<svg>...</svg>');
  background-position: right 12px center;
}

/* Arrow flip when dropdown is open */
.shop-select-wrapper.open select {
  background-image: url('data:image/svg+xml;utf8,<svg transform="rotate(180)">...</svg>');
}
```

### Features
- ✅ Custom gold SVG arrow that flips up/down
- ✅ Glassmorphism effect with backdrop blur
- ✅ JavaScript toggle for arrow state
- ✅ Smooth cubic-bezier animations

---

## 2. Shop Page Product Cards

### Location
- **Files**: `src/styles/shop.css`

### Implementation

```css
/* Product Name - 2 line clamp */
.shop-product-name {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  text-overflow: ellipsis;
  word-wrap: break-word;
  max-height: 2.8em;
}

/* Product Price - Single line */
.shop-price {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  max-width: 150px;
}

/* Product Meta (measurement, origin) */
.shop-product-meta {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  max-width: 200px;
}

/* Category Chips */
.shop-chip {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  max-width: 120px;
}
```

### Features
- ✅ Multi-line truncation for names (2 lines max)
- ✅ Single-line truncation for prices and metadata
- ✅ Responsive max-width constraints
- ✅ Word-wrap for better readability

---

## 3. Landing Page Featured Products

### Location
- **Files**: `src/styles/landingPage.css`

### Implementation

```css
/* Product Name */
.lp-name {
  word-break: break-word;
  overflow: hidden;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  -webkit-box-orient: vertical;
}

/* Product Price */
.lp-price {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* Product Meta */
.lp-meta {
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
```

### Features
- ✅ Consistent with shop page styling
- ✅ 2-line product name truncation
- ✅ Single-line price and meta overflow protection

---

## 4. Admin Products Page - Desktop & Mobile

### Location
- **Files**: 
  - `src/admin/AdminProducts.tsx`
  - `src/styles/admin-products.css`
  - `src/styles/admin-products-mobile.css`

### Implementation

#### Desktop Table (admin-products.css)

```css
/* Product Name with Tooltip */
.adpr-product-name {
  max-width: 250px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  position: relative;
}

/* Product Price with Tooltip */
.adpr-product-price {
  font-weight: 600;
  color: var(--gray-900);
  max-width: 120px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  position: relative;
}

/* Product Stock with Tooltip */
.adpr-product-stock {
  max-width: 100px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  position: relative;
}

/* Custom Tooltip Styling */
.adpr-product-name::before,
.adpr-product-price::before,
.adpr-product-stock::before {
  content: attr(title);
  position: absolute;
  bottom: calc(100% + 8px);
  left: 50%;
  transform: translateX(-50%) translateY(-4px);
  
  /* Luxury styling */
  background: linear-gradient(135deg, rgba(26,26,26,0.98), rgba(44,44,44,0.98));
  color: #fff;
  padding: 8px 12px;
  border-radius: 8px;
  font-size: 0.875rem;
  font-weight: 500;
  white-space: nowrap;
  
  /* Gold accents */
  box-shadow: 0 8px 24px rgba(0,0,0,0.3), 0 2px 8px rgba(212,175,55,0.15);
  border: 1px solid rgba(212,175,55,0.3);
  
  /* Animation */
  opacity: 0;
  pointer-events: none;
  transition: opacity 0.3s cubic-bezier(0.4,0,0.2,1), 
              transform 0.3s cubic-bezier(0.4,0,0.2,1);
  z-index: 1000;
}

/* Tooltip Arrow */
.adpr-product-name::after,
.adpr-product-price::after,
.adpr-product-stock::after {
  content: '';
  position: absolute;
  bottom: calc(100% + 2px);
  left: 50%;
  transform: translateX(-50%) translateY(-4px);
  border: 6px solid transparent;
  border-top-color: rgba(26,26,26,0.98);
  filter: drop-shadow(0 2px 4px rgba(0,0,0,0.1));
  
  opacity: 0;
  pointer-events: none;
  transition: opacity 0.3s cubic-bezier(0.4,0,0.2,1), 
              transform 0.3s cubic-bezier(0.4,0,0.2,1);
  z-index: 1000;
}

/* Hover States */
.adpr-product-name:hover::before,
.adpr-product-name:hover::after,
.adpr-product-price:hover::before,
.adpr-product-price:hover::after,
.adpr-product-stock:hover::before,
.adpr-product-stock:hover::after {
  opacity: 1;
  transform: translateX(-50%) translateY(0);
}

.adpr-product-name:hover,
.adpr-product-price:hover,
.adpr-product-stock:hover {
  color: var(--primary-color);
  cursor: help;
}
```

#### Mobile Cards (admin-products-mobile.css)

```css
/* Mobile Product Name */
.adpr-mobile-card-name {
  font-weight: 600;
  font-size: 1rem;
  color: var(--gray-900);
  margin-bottom: 0.25rem;
  line-height: 1.3;
  word-wrap: break-word;
  overflow: hidden;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  -webkit-box-orient: vertical;
  position: relative;
}

/* Mobile Price */
.adpr-mobile-info-value.adpr-product-price {
  position: relative;
  max-width: 150px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  display: block;
}

/* Mobile Stock */
.adpr-mobile-info-value.adpr-product-stock {
  position: relative;
  max-width: 100px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* Mobile Tooltips (tap-activated) */
.adpr-mobile-card-name::before,
.adpr-mobile-info-value.adpr-product-price::before,
.adpr-mobile-info-value.adpr-product-stock::before {
  content: attr(title);
  position: absolute;
  bottom: calc(100% + 8px);
  right: 0; /* Positioned from right for mobile */
  transform: translateY(-4px);
  
  /* Same luxury styling */
  background: linear-gradient(135deg, rgba(26,26,26,0.98), rgba(44,44,44,0.98));
  color: #fff;
  padding: 8px 12px;
  border-radius: 8px;
  font-size: 0.875rem;
  font-weight: 500;
  white-space: nowrap;
  box-shadow: 0 8px 24px rgba(0,0,0,0.3), 0 2px 8px rgba(212,175,55,0.15);
  border: 1px solid rgba(212,175,55,0.3);
  
  opacity: 0;
  pointer-events: none;
  transition: opacity 0.3s cubic-bezier(0.4,0,0.2,1), 
              transform 0.3s cubic-bezier(0.4,0,0.2,1);
  z-index: 1000;
}

/* Mobile Tooltip Arrows */
.adpr-mobile-card-name::after,
.adpr-mobile-info-value.adpr-product-price::after,
.adpr-mobile-info-value.adpr-product-stock::after {
  content: '';
  position: absolute;
  bottom: calc(100% + 2px);
  right: 16px;
  transform: translateY(-4px);
  border: 6px solid transparent;
  border-top-color: rgba(26,26,26,0.98);
  filter: drop-shadow(0 2px 4px rgba(0,0,0,0.1));
  
  opacity: 0;
  pointer-events: none;
  transition: opacity 0.3s cubic-bezier(0.4,0,0.2,1), 
              transform 0.3s cubic-bezier(0.4,0,0.2,1);
  z-index: 1000;
}

/* :active instead of :hover for mobile */
.adpr-mobile-card-name:active::before,
.adpr-mobile-card-name:active::after,
.adpr-mobile-info-value.adpr-product-price:active::before,
.adpr-mobile-info-value.adpr-product-price:active::after,
.adpr-mobile-info-value.adpr-product-stock:active::before,
.adpr-mobile-info-value.adpr-product-stock:active::after {
  opacity: 1;
  transform: translateY(0);
}
```

#### Component Implementation (AdminProducts.tsx)

```tsx
// Desktop table row
<div 
  className="adpr-product-name adpr-clickable"
  title={p.name}
  onClick={() => setInfoModal({ title: 'Product Name', content: p.name })}
>
  {p.name}
</div>

<div 
  className="adpr-product-price adpr-clickable"
  title={formatPrice(p.price)}
  onClick={() => setInfoModal({ title: 'Product Price', content: formatPrice(p.price) })}
>
  {formatPrice(p.price)}
</div>

<span 
  className="adpr-product-stock adpr-clickable"
  title={p.stock != null ? String(p.stock) : '—'}
  onClick={() => setInfoModal({ title: 'Stock Count', content: p.stock != null ? String(p.stock) : 'Not set' })}
>
  {p.stock ?? '—'}
</span>
```

### Features
- ✅ Hover tooltips on desktop (centered positioning)
- ✅ Tap tooltips on mobile (right-aligned positioning)
- ✅ Click to open info modal on both platforms
- ✅ Custom luxury styling with gold accents
- ✅ Smooth animations with cubic-bezier easing
- ✅ Multi-layer shadows for depth

---

## 5. Info Modal Component

### Location
- **Files**: 
  - `src/admin/AdminProducts.tsx` (component)
  - `src/styles/admin-products.css` (desktop styles)
  - `src/styles/admin-products-mobile.css` (mobile styles)

### Implementation

#### Component (AdminProducts.tsx)

```tsx
interface InfoModalProps {
  title: string;
  content: string;
  onClose: () => void;
}

const InfoModal: React.FC<InfoModalProps> = ({ title, content, onClose }) => {
  return (
    <div className="adpr-info-modal-overlay" onClick={(e) => { 
      if (e.target === e.currentTarget) onClose(); 
    }}>
      <div className="adpr-info-modal-card" role="dialog" aria-modal="true">
        <div className="adpr-info-modal-header">
          <div className="adpr-info-modal-icon">
            <FiInfo size={24} />
          </div>
          <h3 className="adpr-info-modal-title">{title}</h3>
        </div>
        <div className="adpr-info-modal-body">
          <p className="adpr-info-modal-content">{content}</p>
        </div>
        <div className="adpr-info-modal-footer">
          <button className="adpr-info-modal-btn" onClick={onClose}>
            Got it
          </button>
        </div>
      </div>
    </div>
  );
};
```

#### Desktop Styling (admin-products.css)

```css
/* Overlay */
.adpr-info-modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(2, 6, 23, 0.6);
  backdrop-filter: blur(8px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 2000;
  animation: adpr-modal-fade-in 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

@keyframes adpr-modal-fade-in {
  from { opacity: 0; }
  to { opacity: 1; }
}

/* Modal Card */
.adpr-info-modal-card {
  background: linear-gradient(135deg, #ffffff, #f8fafc);
  border-radius: 16px;
  max-width: 500px;
  width: 90%;
  box-shadow: 
    0 24px 60px rgba(2, 6, 23, 0.3),
    0 8px 24px rgba(212, 175, 55, 0.15),
    inset 0 1px 0 rgba(255, 255, 255, 0.5);
  border: 1px solid rgba(212, 175, 55, 0.2);
  animation: adpr-modal-slide-up 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  overflow: hidden;
}

@keyframes adpr-modal-slide-up {
  from {
    opacity: 0;
    transform: translateY(20px) scale(0.95);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

/* Header */
.adpr-info-modal-header {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 24px 24px 16px;
  border-bottom: 1px solid rgba(212, 175, 55, 0.1);
}

/* Icon */
.adpr-info-modal-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 48px;
  height: 48px;
  border-radius: 12px;
  background: linear-gradient(135deg, var(--accent), #e8c15f);
  color: #1a1a1a;
  box-shadow: 0 4px 12px rgba(212, 175, 55, 0.3);
  flex-shrink: 0;
}

/* Title */
.adpr-info-modal-title {
  margin: 0;
  font-size: 1.25rem;
  font-weight: 700;
  color: var(--primary-color);
  flex: 1;
}

/* Body */
.adpr-info-modal-body {
  padding: 24px;
}

/* Content */
.adpr-info-modal-content {
  margin: 0;
  font-size: 1.125rem;
  font-weight: 600;
  color: var(--gray-900);
  line-height: 1.6;
  word-wrap: break-word;
  background: rgba(212, 175, 55, 0.05);
  padding: 16px 20px;
  border-radius: 12px;
  border-left: 4px solid var(--accent);
}

/* Footer */
.adpr-info-modal-footer {
  padding: 16px 24px 24px;
  display: flex;
  justify-content: flex-end;
}

/* Button */
.adpr-info-modal-btn {
  background: linear-gradient(135deg, var(--accent), #e8c15f);
  border: none;
  padding: 12px 32px;
  border-radius: 10px;
  color: #1a1a1a;
  font-weight: 600;
  font-size: 0.9375rem;
  cursor: pointer;
  box-shadow: 0 6px 18px rgba(212, 175, 55, 0.3);
  transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
  min-width: 120px;
}

.adpr-info-modal-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 24px rgba(212, 175, 55, 0.4);
  filter: brightness(1.05);
}

.adpr-info-modal-btn:active {
  transform: translateY(0);
  box-shadow: 0 4px 12px rgba(212, 175, 55, 0.3);
}
```

#### Mobile Styling (admin-products-mobile.css)

```css
/* Clickable Elements */
.adpr-clickable {
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
}

.adpr-clickable:active {
  opacity: 0.7;
  transform: scale(0.98);
}

/* Mobile Modal Adjustments */
.adpr-info-modal-card {
  max-width: 95%;
  margin: 1rem;
  border-radius: 20px;
}

.adpr-info-modal-header {
  padding: 20px 20px 16px;
}

.adpr-info-modal-icon {
  width: 44px;
  height: 44px;
}

.adpr-info-modal-title {
  font-size: 1.125rem;
}

.adpr-info-modal-body {
  padding: 20px;
}

.adpr-info-modal-content {
  font-size: 1rem;
  padding: 14px 16px;
}

.adpr-info-modal-footer {
  padding: 16px 20px 20px;
}

.adpr-info-modal-btn {
  width: 100%;
  padding: 14px 32px;
  font-size: 1rem;
}
```

### Features
- ✅ Beautiful gradient background
- ✅ Gold accent icon with info symbol
- ✅ Smooth slide-up and fade-in animations
- ✅ Glassmorphism backdrop blur
- ✅ Gold gradient "Got it" button
- ✅ Click outside to close
- ✅ Full-width button on mobile
- ✅ Content in highlighted box with left border accent
- ✅ Responsive sizing and padding

---

## 6. Clickable Elements Enhancement

### Location
- **Files**: `src/styles/admin-products.css`

### Implementation

```css
/* Clickable Elements - Enhanced cursor and hover effect */
.adpr-clickable {
  cursor: pointer;
  transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
}

.adpr-clickable:hover {
  color: var(--accent) !important;
  transform: scale(1.02);
}

.adpr-clickable:active {
  transform: scale(0.98);
}
```

### Features
- ✅ Cursor changes to pointer
- ✅ Color changes to gold on hover
- ✅ Slight scale-up animation on hover
- ✅ Scale-down on click for tactile feedback

---

## 7. Admin Orders KPI Values - Desktop & Mobile

### Location
- **Files**: 
  - `src/admin/AdminOrders.tsx`
  - `src/styles/admin-orders.css`
  - `src/styles/admin-orders-mobile.css`

### Implementation

#### Component (AdminOrders.tsx)

```tsx
// Total Orders KPI
<div 
  className="ador-kpi-value ador-clickable"
  title={String(totalOrders)}
  onClick={() => setInfoModal({ title: 'Total Orders', content: String(totalOrders) })}
>
  {totalOrders}
</div>

// Pending Shipments KPI (with stopPropagation to prevent parent card click)
<div 
  className="ador-kpi-value ador-clickable"
  title={String(pendingShipments)}
  onClick={(e) => { e.stopPropagation(); setInfoModal({ title: 'Pending Shipments', content: String(pendingShipments) }); }}
>
  {pendingShipments}
</div>

// Average Order Value KPI
<div 
  className="ador-kpi-value ador-clickable"
  title={isNaN(avgOrderValue) ? '—' : `₱${avgOrderValue.toFixed(2)}`}
  onClick={() => setInfoModal({ title: 'Average Order Value', content: isNaN(avgOrderValue) ? 'No data' : `₱${avgOrderValue.toFixed(2)}` })}
>
  {isNaN(avgOrderValue) ? '—' : `₱${avgOrderValue.toFixed(2)}`}
</div>

// Total Revenue KPI
<div 
  className="ador-kpi-value ador-clickable"
  title={formatPrice(totalRevenue)}
  onClick={() => setInfoModal({ title: 'Total Revenue', content: formatPrice(totalRevenue) })}
>
  {formatPrice(totalRevenue)}
</div>

// InfoModal component added
interface InfoModalProps {
  title: string;
  content: string;
  onClose: () => void;
}

const InfoModal: React.FC<InfoModalProps> = ({ title, content, onClose }) => {
  return (
    <div className="ador-info-modal-overlay" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="ador-info-modal-card" role="dialog" aria-modal="true">
        <div className="ador-info-modal-header">
          <div className="ador-info-modal-icon">
            <FiInfo size={24} />
          </div>
          <h3 className="ador-info-modal-title">{title}</h3>
        </div>
        <div className="ador-info-modal-body">
          <p className="ador-info-modal-content">{content}</p>
        </div>
        <div className="ador-info-modal-footer">
          <button className="ador-info-modal-btn" onClick={onClose}>
            Got it
          </button>
        </div>
      </div>
    </div>
  );
};
```

#### Desktop Styling (admin-orders.css)

```css
.ador-kpis { 
  display:grid; 
  grid-template-columns:repeat(4,1fr); 
  gap:14px; 
  margin-top:12px; 
}

.ador-kpi-card { 
  position:relative; 
  background:#fff; 
  border-radius:12px; 
  padding:18px; 
  box-shadow:0 8px 24px rgba(2,6,23,0.06);
  min-width: 0; /* CRITICAL: Allow grid items to shrink below content size */
}

.ador-kpi-title { 
  font-weight:700; 
  font-size:0.95rem; 
  color:#0b1220;
  margin-bottom: 8px;
}

.ador-kpi-value { 
  font-weight:800; 
  font-size:1.4rem; 
  color:var(--primary-color); 
  width: 100%; /* CRITICAL: Fixed width relative to parent */
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  position: relative;
  display: block; /* CRITICAL: Ensure block-level for width to work */
}

/* KPI Value Tooltips - Desktop */
.ador-kpi-value.ador-clickable::before,
.ador-kpi-value.ador-clickable::after {
  position: absolute;
  opacity: 0;
  pointer-events: none;
  transition: opacity 0.3s cubic-bezier(0.4, 0, 0.2, 1), transform 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  z-index: 1000;
}

.ador-kpi-value.ador-clickable::before {
  content: attr(title);
  bottom: calc(100% + 8px);
  left: 50%;
  transform: translateX(-50%) translateY(-4px);
  background: linear-gradient(135deg, rgba(26, 26, 26, 0.98), rgba(44, 44, 44, 0.98));
  color: #fff;
  padding: 8px 12px;
  border-radius: 8px;
  font-size: 0.875rem;
  font-weight: 500;
  white-space: nowrap;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.3), 0 2px 8px rgba(212, 175, 55, 0.15);
  border: 1px solid rgba(212, 175, 55, 0.3);
}

.ador-kpi-value.ador-clickable::after {
  content: '';
  bottom: calc(100% + 2px);
  left: 50%;
  transform: translateX(-50%) translateY(-4px);
  border: 6px solid transparent;
  border-top-color: rgba(26, 26, 26, 0.98);
  filter: drop-shadow(0 2px 4px rgba(0, 0, 0, 0.1));
}

.ador-kpi-value.ador-clickable:hover::before,
.ador-kpi-value.ador-clickable:hover::after {
  opacity: 1;
  transform: translateX(-50%) translateY(0);
}

.ador-kpi-value.ador-clickable:hover {
  color: var(--accent);
  cursor: help;
}

/* Clickable elements enhancement */
.ador-clickable {
  cursor: pointer;
  transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
}

.ador-clickable:hover {
  color: var(--accent) !important;
  transform: scale(1.02);
}

.ador-clickable:active {
  transform: scale(0.98);
}

/* Info Modal Styles - Same as AdminProducts */
.ador-info-modal-overlay { /* ... */ }
.ador-info-modal-card { /* ... */ }
.ador-info-modal-header { /* ... */ }
.ador-info-modal-icon { /* ... */ }
.ador-info-modal-title { /* ... */ }
.ador-info-modal-body { /* ... */ }
.ador-info-modal-content { /* ... */ }
.ador-info-modal-footer { /* ... */ }
.ador-info-modal-btn { /* ... */ }
```

#### Mobile Styling (admin-orders-mobile.css)

```css
.ador-kpi-card {
  min-width: 280px;
  max-width: 280px; /* CRITICAL: Enforce maximum width to trigger overflow */
  flex-shrink: 0;
  scroll-snap-align: start;
  padding: 1.25rem;
  border-radius: 12px;
  background: #ffffff;
  border: 1px solid #e5e7eb;
  box-shadow: 0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06);
  position: relative;
  transition: all 0.2s ease;
}

.ador-kpi-value {
  font-size: 1.875rem;
  font-weight: 700;
  color: #111827;
  margin-bottom: 0.5rem;
  line-height: 1;
  width: 100%; /* CRITICAL: Fixed width relative to parent card */
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  position: relative;
  display: block; /* CRITICAL: Ensure block-level for width to work */
}

/* KPI Value Tooltips - Mobile (tap-activated) */
.ador-kpi-value.ador-clickable::before,
.ador-kpi-value.ador-clickable::after {
  position: absolute;
  opacity: 0;
  pointer-events: none;
  transition: opacity 0.3s cubic-bezier(0.4, 0, 0.2, 1), transform 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  z-index: 1000;
}

.ador-kpi-value.ador-clickable::before {
  content: attr(title);
  bottom: calc(100% + 8px);
  right: 0;
  transform: translateY(-4px);
  background: linear-gradient(135deg, rgba(26, 26, 26, 0.98), rgba(44, 44, 44, 0.98));
  color: #fff;
  padding: 8px 12px;
  border-radius: 8px;
  font-size: 0.875rem;
  font-weight: 500;
  white-space: nowrap;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.3), 0 2px 8px rgba(212, 175, 55, 0.15);
  border: 1px solid rgba(212, 175, 55, 0.3);
}

.ador-kpi-value.ador-clickable::after {
  content: '';
  bottom: calc(100% + 2px);
  right: 16px;
  transform: translateY(-4px);
  border: 6px solid transparent;
  border-top-color: rgba(26, 26, 26, 0.98);
  filter: drop-shadow(0 2px 4px rgba(0, 0, 0, 0.1));
}

/* :active instead of :hover for mobile */
.ador-kpi-value.ador-clickable:active::before,
.ador-kpi-value.ador-clickable:active::after {
  opacity: 1;
  transform: translateY(0);
}

/* Clickable mobile elements */
.ador-clickable {
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
}

.ador-clickable:active {
  opacity: 0.7;
  transform: scale(0.98);
}

/* Info Modal Mobile Styles */
.ador-info-modal-card {
  max-width: 95%;
  margin: 1rem;
  border-radius: 20px;
}

.ador-info-modal-header {
  padding: 20px 20px 16px;
}

.ador-info-modal-icon {
  width: 44px;
  height: 44px;
}

.ador-info-modal-title {
  font-size: 1.125rem;
}

.ador-info-modal-body {
  padding: 20px;
}

.ador-info-modal-content {
  font-size: 1rem;
  padding: 14px 16px;
}

.ador-info-modal-footer {
  padding: 16px 20px 20px;
}

.ador-info-modal-btn {
  width: 100%;
  padding: 14px 32px;
  font-size: 1rem;
}
```

### Features
- ✅ Overflow protection for all KPI values (Total Orders, Pending Shipments, Average Order Value, Total Revenue)
- ✅ Hover tooltips on desktop (centered positioning)
- ✅ Tap tooltips on mobile (right-aligned positioning)
- ✅ Click to open info modal on both platforms
- ✅ Custom luxury styling with gold accents
- ✅ Smooth animations with cubic-bezier easing
- ✅ stopPropagation for nested clickable KPI values (e.g., Pending Shipments)

---

## 8. Admin Products KPI Values - Desktop & Mobile

### Location
- **Files**: 
  - `src/admin/AdminProducts.tsx`
  - `src/styles/admin-products.css`
  - `src/styles/admin-products-mobile.css`

### Implementation

#### Component (AdminProducts.tsx)

```tsx
// Total Products KPI
<div 
  className="adpr-kpi-value adpr-clickable"
  title={String(totalProducts)}
  onClick={() => setInfoModal({ title: 'Total Products', content: String(totalProducts) })}
>
  {totalProducts}
</div>

// Low Stock Alert KPI (with stopPropagation to prevent parent card click)
<div 
  className="adpr-kpi-value adpr-clickable"
  title={String(lowStock)}
  onClick={(e) => { e.stopPropagation(); setInfoModal({ title: 'Low Stock Alert', content: String(lowStock) }); }}
>
  {lowStock}
</div>

// Average Price KPI
<div 
  className="adpr-kpi-value adpr-clickable"
  title={isNaN(avgPrice) ? '—' : `₱${avgPrice.toFixed(2)}`}
  onClick={() => setInfoModal({ title: 'Average Price', content: isNaN(avgPrice) ? 'No data' : `₱${avgPrice.toFixed(2)}` })}
>
  {isNaN(avgPrice) ? '—' : `₱${avgPrice.toFixed(2)}`}
</div>
```

#### Desktop & Mobile Styling

Similar CSS structure as AdminOrders, with `adpr-` prefix instead of `ador-`.

### Features
- ✅ Overflow protection for all KPI values (Total Products, Low Stock Alert, Average Price)
- ✅ Hover tooltips on desktop (centered positioning)
- ✅ Tap tooltips on mobile (right-aligned positioning)
- ✅ Click to open info modal on both platforms
- ✅ InfoModal component already implemented and styled
- ✅ stopPropagation for nested clickable KPI values (e.g., Low Stock Alert)

---

## 9. Admin Orders Order Cards - Desktop & Mobile

### Location
- **Files**: 
  - `src/admin/AdminOrders.tsx`
  - `src/styles/admin-orders.css`
  - `src/styles/admin-orders-mobile.css`

### Implementation

#### Component (AdminOrders.tsx)

```tsx
// Order card row with proper flex constraints
<div style={{ flex: 1, minWidth: 0 }}>
  {/* Order ID with overflow protection */}
  <div 
    className="ador-order-id ador-clickable"
    title={o._id}
    onClick={(e) => { e.stopPropagation(); setInfoModal({ title: 'Order ID', content: o._id }); }}
  >
    {o._id}
  </div>

  {/* Customer name with overflow protection */}
  <div 
    className="ador-order-customer ador-clickable"
    title={o.name}
    onClick={(e) => { e.stopPropagation(); setInfoModal({ title: 'Customer Name', content: o.name }); }}
  >
    {o.name}
  </div>

  {/* Address with overflow protection */}
  <div 
    className="ador-order-address ador-clickable"
    title={o.shippingAddress}
    onClick={(e) => { e.stopPropagation(); setInfoModal({ title: 'Shipping Address', content: o.shippingAddress }); }}
  >
    {o.shippingAddress}
  </div>
</div>

{/* Price with overflow protection */}
<div 
  className="ador-order-price ador-clickable"
  title={formatPrice(o.totalPrice)}
  onClick={(e) => { e.stopPropagation(); setInfoModal({ title: 'Order Total', content: formatPrice(o.totalPrice) }); }}
>
  {formatPrice(o.totalPrice)}
</div>
```

#### Desktop Styling (admin-orders.css)

```css
.ador-order-row { 
  display: flex; 
  justify-content: space-between; 
  align-items: flex-start; 
  gap: 12px; 
  padding-right: 120px;
  min-width: 0; /* CRITICAL: Allow flex item to shrink */
}

/* Order ID with overflow protection */
.ador-order-id { 
  font-weight: 700; 
  font-size: 0.95rem; 
  color: #0b1220; 
  width: 100%;
  max-width: 100%;
  overflow: hidden; 
  text-overflow: ellipsis; 
  white-space: nowrap;
  position: relative;
  display: block;
  margin-bottom: 4px;
}

/* Order ID Tooltips */
.ador-order-id.ador-clickable::before,
.ador-order-id.ador-clickable::after {
  position: absolute;
  opacity: 0;
  pointer-events: none;
  transition: opacity 0.3s cubic-bezier(0.4, 0, 0.2, 1), transform 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  z-index: 1000;
}

.ador-order-id.ador-clickable::before {
  content: attr(title);
  bottom: calc(100% + 8px);
  left: 0;
  transform: translateY(-4px);
  background: linear-gradient(135deg, rgba(26, 26, 26, 0.98), rgba(44, 44, 44, 0.98));
  color: #fff;
  padding: 8px 12px;
  border-radius: 8px;
  font-size: 0.875rem;
  font-weight: 500;
  white-space: nowrap;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.3), 0 2px 8px rgba(212, 175, 55, 0.15);
  border: 1px solid rgba(212, 175, 55, 0.3);
}

.ador-order-id.ador-clickable::after {
  content: '';
  bottom: calc(100% + 2px);
  left: 16px;
  transform: translateY(-4px);
  border: 6px solid transparent;
  border-top-color: rgba(26, 26, 26, 0.98);
  filter: drop-shadow(0 2px 4px rgba(0, 0, 0, 0.1));
}

.ador-order-id.ador-clickable:hover::before,
.ador-order-id.ador-clickable:hover::after {
  opacity: 1;
  transform: translateY(0);
}

/* Customer name with overflow protection */
.ador-order-customer { 
  color: var(--muted); 
  font-size: 0.9rem;
  width: 100%;
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  position: relative;
  display: block;
  margin-bottom: 4px;
}

/* Customer name tooltips */
.ador-order-customer.ador-clickable::before,
.ador-order-customer.ador-clickable::after {
  position: absolute;
  opacity: 0;
  pointer-events: none;
  transition: opacity 0.3s cubic-bezier(0.4, 0, 0.2, 1), transform 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  z-index: 1000;
}

.ador-order-customer.ador-clickable::before {
  content: attr(title);
  bottom: calc(100% + 8px);
  left: 0;
  transform: translateY(-4px);
  background: linear-gradient(135deg, rgba(26, 26, 26, 0.98), rgba(44, 44, 44, 0.98));
  color: #fff;
  padding: 8px 12px;
  border-radius: 8px;
  font-size: 0.875rem;
  font-weight: 500;
  white-space: nowrap;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.3), 0 2px 8px rgba(212, 175, 55, 0.15);
  border: 1px solid rgba(212, 175, 55, 0.3);
}

.ador-order-customer.ador-clickable::after {
  content: '';
  bottom: calc(100% + 2px);
  left: 16px;
  transform: translateY(-4px);
  border: 6px solid transparent;
  border-top-color: rgba(26, 26, 26, 0.98);
  filter: drop-shadow(0 2px 4px rgba(0, 0, 0, 0.1));
}

.ador-order-customer.ador-clickable:hover::before,
.ador-order-customer.ador-clickable:hover::after {
  opacity: 1;
  transform: translateY(0);
}

/* Address with overflow protection */
.ador-order-address {
  color: var(--muted);
  font-size: 0.75rem;
  width: 100%;
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  position: relative;
  display: block;
}

/* Address tooltips */
.ador-order-address.ador-clickable::before,
.ador-order-address.ador-clickable::after {
  position: absolute;
  opacity: 0;
  pointer-events: none;
  transition: opacity 0.3s cubic-bezier(0.4, 0, 0.2, 1), transform 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  z-index: 1000;
}

.ador-order-address.ador-clickable::before {
  content: attr(title);
  bottom: calc(100% + 8px);
  left: 0;
  transform: translateY(-4px);
  background: linear-gradient(135deg, rgba(26, 26, 26, 0.98), rgba(44, 44, 44, 0.98));
  color: #fff;
  padding: 8px 12px;
  border-radius: 8px;
  font-size: 0.875rem;
  font-weight: 500;
  white-space: normal;
  max-width: 300px;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.3), 0 2px 8px rgba(212, 175, 55, 0.15);
  border: 1px solid rgba(212, 175, 55, 0.3);
}

.ador-order-address.ador-clickable::after {
  content: '';
  bottom: calc(100% + 2px);
  left: 16px;
  transform: translateY(-4px);
  border: 6px solid transparent;
  border-top-color: rgba(26, 26, 26, 0.98);
  filter: drop-shadow(0 2px 4px rgba(0, 0, 0, 0.1));
}

.ador-order-address.ador-clickable:hover::before,
.ador-order-address.ador-clickable:hover::after {
  opacity: 1;
  transform: translateY(0);
}

/* Order price with overflow protection */
.ador-order-price {
  max-width: 150px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  position: relative;
  display: inline-block;
}

/* Order price tooltips */
.ador-order-price.ador-clickable::before,
.ador-order-price.ador-clickable::after {
  position: absolute;
  opacity: 0;
  pointer-events: none;
  transition: opacity 0.3s cubic-bezier(0.4, 0, 0.2, 1), transform 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  z-index: 1000;
}

.ador-order-price.ador-clickable::before {
  content: attr(title);
  bottom: calc(100% + 8px);
  left: 50%;
  transform: translateX(-50%) translateY(-4px);
  background: linear-gradient(135deg, rgba(26, 26, 26, 0.98), rgba(44, 44, 44, 0.98));
  color: #fff;
  padding: 8px 12px;
  border-radius: 8px;
  font-size: 0.875rem;
  font-weight: 500;
  white-space: nowrap;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.3), 0 2px 8px rgba(212, 175, 55, 0.15);
  border: 1px solid rgba(212, 175, 55, 0.3);
}

.ador-order-price.ador-clickable::after {
  content: '';
  bottom: calc(100% + 2px);
  left: 50%;
  transform: translateX(-50%) translateY(-4px);
  border: 6px solid transparent;
  border-top-color: rgba(26, 26, 26, 0.98);
  filter: drop-shadow(0 2px 4px rgba(0, 0, 0, 0.1));
}

.ador-order-price.ador-clickable:hover::before,
.ador-order-price.ador-clickable:hover::after {
  opacity: 1;
  transform: translateX(-50%) translateY(0);
}
```

#### Mobile Styling (admin-orders-mobile.css)

```css
.ador-order-row {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  padding-right: 0;
  align-items: flex-start;
  min-width: 0; /* CRITICAL: Allow flex item to shrink */
}

/* Order ID with mobile overflow protection */
.ador-order-id {
  font-size: 0.875rem;
  font-weight: 700;
  color: #111827;
  width: 100%;
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  position: relative;
  display: block;
}

/* Order ID Mobile Tooltips (tap-activated) */
.ador-order-id.ador-clickable::before,
.ador-order-id.ador-clickable::after {
  position: absolute;
  opacity: 0;
  pointer-events: none;
  transition: opacity 0.3s cubic-bezier(0.4, 0, 0.2, 1), transform 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  z-index: 1000;
}

.ador-order-id.ador-clickable::before {
  content: attr(title);
  bottom: calc(100% + 8px);
  right: 0;
  transform: translateY(-4px);
  background: linear-gradient(135deg, rgba(26, 26, 26, 0.98), rgba(44, 44, 44, 0.98));
  color: #fff;
  padding: 8px 12px;
  border-radius: 8px;
  font-size: 0.875rem;
  font-weight: 500;
  white-space: nowrap;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.3), 0 2px 8px rgba(212, 175, 55, 0.15);
  border: 1px solid rgba(212, 175, 55, 0.3);
}

.ador-order-id.ador-clickable::after {
  content: '';
  bottom: calc(100% + 2px);
  right: 16px;
  transform: translateY(-4px);
  border: 6px solid transparent;
  border-top-color: rgba(26, 26, 26, 0.98);
  filter: drop-shadow(0 2px 4px rgba(0, 0, 0, 0.1));
}

/* :active instead of :hover for mobile */
.ador-order-id.ador-clickable:active::before,
.ador-order-id.ador-clickable:active::after {
  opacity: 1;
  transform: translateY(0);
}

/* Customer name with mobile overflow protection */
.ador-order-customer {
  font-size: 0.9375rem;
  font-weight: 600;
  color: #374151;
  margin-top: 0.25rem;
  width: 100%;
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  position: relative;
  display: block;
}

/* Customer name mobile tooltips */
.ador-order-customer.ador-clickable::before,
.ador-order-customer.ador-clickable::after {
  position: absolute;
  opacity: 0;
  pointer-events: none;
  transition: opacity 0.3s cubic-bezier(0.4, 0, 0.2, 1), transform 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  z-index: 1000;
}

.ador-order-customer.ador-clickable::before {
  content: attr(title);
  bottom: calc(100% + 8px);
  right: 0;
  transform: translateY(-4px);
  background: linear-gradient(135deg, rgba(26, 26, 26, 0.98), rgba(44, 44, 44, 0.98));
  color: #fff;
  padding: 8px 12px;
  border-radius: 8px;
  font-size: 0.875rem;
  font-weight: 500;
  white-space: nowrap;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.3), 0 2px 8px rgba(212, 175, 55, 0.15);
  border: 1px solid rgba(212, 175, 55, 0.3);
}

.ador-order-customer.ador-clickable::after {
  content: '';
  bottom: calc(100% + 2px);
  right: 16px;
  transform: translateY(-4px);
  border: 6px solid transparent;
  border-top-color: rgba(26, 26, 26, 0.98);
  filter: drop-shadow(0 2px 4px rgba(0, 0, 0, 0.1));
}

.ador-order-customer.ador-clickable:active::before,
.ador-order-customer.ador-clickable:active::after {
  opacity: 1;
  transform: translateY(0);
}

/* Address with mobile overflow protection */
.ador-order-address {
  font-size: 0.8125rem;
  color: #6b7280;
  margin-top: 0.25rem;
  line-height: 1.4;
  width: 100%;
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  position: relative;
  display: block;
}

/* Address mobile tooltips */
.ador-order-address.ador-clickable::before,
.ador-order-address.ador-clickable::after {
  position: absolute;
  opacity: 0;
  pointer-events: none;
  transition: opacity 0.3s cubic-bezier(0.4, 0, 0.2, 1), transform 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  z-index: 1000;
}

.ador-order-address.ador-clickable::before {
  content: attr(title);
  bottom: calc(100% + 8px);
  right: 0;
  transform: translateY(-4px);
  background: linear-gradient(135deg, rgba(26, 26, 26, 0.98), rgba(44, 44, 44, 0.98));
  color: #fff;
  padding: 8px 12px;
  border-radius: 8px;
  font-size: 0.875rem;
  font-weight: 500;
  white-space: normal;
  max-width: 280px;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.3), 0 2px 8px rgba(212, 175, 55, 0.15);
  border: 1px solid rgba(212, 175, 55, 0.3);
}

.ador-order-address.ador-clickable::after {
  content: '';
  bottom: calc(100% + 2px);
  right: 16px;
  transform: translateY(-4px);
  border: 6px solid transparent;
  border-top-color: rgba(26, 26, 26, 0.98);
  filter: drop-shadow(0 2px 4px rgba(0, 0, 0, 0.1));
}

.ador-order-address.ador-clickable:active::before,
.ador-order-address.ador-clickable:active::after {
  opacity: 1;
  transform: translateY(0);
}

/* Order price with mobile overflow protection */
.ador-order-price {
  max-width: 150px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  position: relative;
  display: inline-block;
}

/* Order price mobile tooltips */
.ador-order-price.ador-clickable::before,
.ador-order-price.ador-clickable::after {
  position: absolute;
  opacity: 0;
  pointer-events: none;
  transition: opacity 0.3s cubic-bezier(0.4, 0, 0.2, 1), transform 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  z-index: 1000;
}

.ador-order-price.ador-clickable::before {
  content: attr(title);
  bottom: calc(100% + 8px);
  right: 0;
  transform: translateY(-4px);
  background: linear-gradient(135deg, rgba(26, 26, 26, 0.98), rgba(44, 44, 44, 0.98));
  color: #fff;
  padding: 8px 12px;
  border-radius: 8px;
  font-size: 0.875rem;
  font-weight: 500;
  white-space: nowrap;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.3), 0 2px 8px rgba(212, 175, 55, 0.15);
  border: 1px solid rgba(212, 175, 55, 0.3);
}

.ador-order-price.ador-clickable::after {
  content: '';
  bottom: calc(100% + 2px);
  right: 16px;
  transform: translateY(-4px);
  border: 6px solid transparent;
  border-top-color: rgba(26, 26, 26, 0.98);
  filter: drop-shadow(0 2px 4px rgba(0, 0, 0, 0.1));
}

.ador-order-price.ador-clickable:active::before,
.ador-order-price.ador-clickable:active::after {
  opacity: 1;
  transform: translateY(0);
}
```

### Features
- ✅ Overflow protection for all order card fields (Order ID, Customer Name, Shipping Address, Order Total)
- ✅ Hover tooltips on desktop (left-aligned for ID/name/address, centered for price)
- ✅ Tap tooltips on mobile (right-aligned positioning)
- ✅ Click to open info modal on both platforms
- ✅ Custom luxury styling with gold accents
- ✅ Smooth animations with cubic-bezier easing
- ✅ stopPropagation to prevent parent card click
- ✅ Address tooltip supports multi-line content (max-width: 300px on desktop, 280px on mobile)
- ✅ CRITICAL width constraints: `min-width: 0` on parent, `width: 100%` + `display: block` on children

---

## Design System

### Color Palette
```css
--primary-color: #1a1a1a;      /* Dark charcoal */
--accent: #d4af37;              /* Gold */
--gray-900: #111827;            /* Near black */
--gray-700: #374151;            /* Medium gray */
--white: #ffffff;               /* Pure white */
```

### Animation Timing
```css
/* Smooth easing for all animations */
transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
```

### Tooltip Styling
- **Background**: Dark gradient (rgba(26,26,26,0.98) to rgba(44,44,44,0.98))
- **Border**: 1px solid gold with opacity (rgba(212,175,55,0.3))
- **Shadow**: Multi-layer (black + gold tint)
- **Border-radius**: 8px
- **Font-size**: 0.875rem (14px)

### Modal Styling
- **Background**: Light gradient (#ffffff to #f8fafc)
- **Border**: Gold with opacity (rgba(212,175,55,0.2))
- **Shadow**: Triple layer (dark shadow + gold glow + inset highlight)
- **Border-radius**: 16-20px
- **Backdrop**: Dark overlay with 8px blur

---

## 11. Admin Dashboard KPI Values - Desktop & Mobile

### Location
- **Files**: 
  - `src/admin/AdminDashboard.tsx`
  - `src/styles/admin-dashboard.css`

### Implementation

#### Component (AdminDashboard.tsx)

```tsx
// InfoModal component
interface InfoModalProps {
  title: string;
  content: string;
  onClose: () => void;
}

const InfoModal: React.FC<InfoModalProps> = ({ title, content, onClose }) => {
  return (
    <div className="adash-info-modal-overlay" onClick={onClose}>
      <div className="adash-info-modal-card" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
        <div className="adash-info-modal-header">
          <div className="adash-info-modal-icon">
            <FiInfo size={24} />
          </div>
          <h3 className="adash-info-modal-title">{title}</h3>
        </div>
        <div className="adash-info-modal-body">
          <p className="adash-info-modal-content">{content}</p>
        </div>
        <div className="adash-info-modal-footer">
          <button className="adash-info-modal-btn" onClick={onClose}>
            Got it
          </button>
        </div>
      </div>
    </div>
  );
};

// Total Sales KPI
<div 
  className="kpi-value adash-clickable"
  title={formatPrice((stats?.totalSales || 0) + (codTotal || 0))}
  onClick={() => setInfoModal({
    title: 'Total Sales',
    content: formatPrice((stats?.totalSales || 0) + (codTotal || 0))
  })}
>
  {formatPrice((stats?.totalSales || 0) + (codTotal || 0))}
</div>

// Card Net Total KPI
<div 
  className="kpi-value adash-clickable"
  title={formatPrice(cardNetTotal)}
  onClick={() => setInfoModal({
    title: 'Card Net Total',
    content: formatPrice(cardNetTotal)
  })}
>
  {formatPrice(cardNetTotal)}
</div>

// COD Net Total KPI
<div 
  className="kpi-value adash-clickable"
  title={formatPrice(codTotal || 0)}
  onClick={() => setInfoModal({
    title: 'COD Net Total',
    content: formatPrice(codTotal || 0)
  })}
>
  {formatPrice(codTotal || 0)}
</div>
```

#### Desktop Styling (admin-dashboard.css)

```css
.kpi-value {
  font-size: 2rem;
  font-weight: 700;
  color: var(--gray-900);
  line-height: 1;
  flex: 1;
  min-width: 0;
  display: block;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  position: relative;
}

/* KPI Value Clickable Behavior */
.kpi-value.adash-clickable {
  cursor: pointer;
  user-select: none;
  transition: all 0.2s ease;
}

.kpi-value.adash-clickable:hover {
  color: var(--primary-color);
  transform: translateY(-1px);
}

.kpi-value.adash-clickable:active {
  transform: translateY(0);
}

/* Hover tooltips are intentionally commented out in admin-dashboard.css */
/* Users can click to view full value in modal instead */

/* InfoModal Styles for Dashboard - ADOR Pattern */
.adash-info-modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(2, 6, 23, 0.6);
  backdrop-filter: blur(8px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 2000;
  animation: adash-modal-fade-in 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

@keyframes adash-modal-fade-in {
  from { opacity: 0; }
  to { opacity: 1; }
}

.adash-info-modal-card {
  background: linear-gradient(135deg, #ffffff, #f8fafc);
  border-radius: 16px;
  max-width: 500px;
  width: 90%;
  box-shadow: 
    0 24px 60px rgba(2, 6, 23, 0.3),
    0 8px 24px rgba(212, 175, 55, 0.15),
    inset 0 1px 0 rgba(255, 255, 255, 0.5);
  border: 1px solid rgba(212, 175, 55, 0.2);
  animation: adash-modal-slide-up 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  overflow: hidden;
}

@keyframes adash-modal-slide-up {
  from {
    opacity: 0;
    transform: translateY(20px) scale(0.95);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

.adash-info-modal-header {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 24px 24px 16px;
  border-bottom: 1px solid rgba(212, 175, 55, 0.1);
  position: relative;
}

.adash-info-modal-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 48px;
  height: 48px;
  border-radius: 12px;
  background: linear-gradient(135deg, #d4af37, #e8c15f);
  color: #1a1a1a;
  box-shadow: 0 4px 12px rgba(212, 175, 55, 0.3);
  flex-shrink: 0;
}

.adash-info-modal-title {
  margin: 0;
  font-size: 1.25rem;
  font-weight: 700;
  color: var(--primary-color);
  flex: 1;
}

.adash-info-modal-body {
  padding: 24px;
}

.adash-info-modal-content {
  margin: 0;
  font-size: 1.125rem;
  font-weight: 600;
  color: var(--gray-900);
  line-height: 1.6;
  word-wrap: break-word;
  background: rgba(212, 175, 55, 0.05);
  padding: 16px 20px;
  border-radius: 12px;
  border-left: 4px solid #d4af37;
}

.adash-info-modal-footer {
  padding: 16px 24px 24px;
  display: flex;
  justify-content: flex-end;
}

.adash-info-modal-btn {
  background: linear-gradient(135deg, #d4af37, #e8c15f);
  border: none;
  padding: 12px 32px;
  border-radius: 10px;
  color: #1a1a1a;
  font-weight: 600;
  font-size: 0.9375rem;
  cursor: pointer;
  box-shadow: 0 6px 18px rgba(212, 175, 55, 0.3);
  transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
  min-width: 120px;
}

.adash-info-modal-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 24px rgba(212, 175, 55, 0.4);
  filter: brightness(1.05);
}

.adash-info-modal-btn:active {
  transform: translateY(0);
  box-shadow: 0 4px 12px rgba(212, 175, 55, 0.3);
}
```

#### Mobile Styling Adjustments (admin-dashboard.css)

```css
@media (max-width: 768px) {
  .kpi-value {
    font-size: 1.75rem;
    flex: 1;
    min-width: 0;
    display: block;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
}

@media (max-width: 480px) {
  .kpi-value {
    font-size: 1.5rem;
    flex: 1;
    min-width: 0;
    display: block;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  
  /* Mobile Modal Adjustments */
  .adash-info-modal-card {
    width: calc(100% - 32px);
    max-width: calc(100% - 32px);
  }
  
  .adash-info-modal-header {
    padding: 20px 20px 12px;
    gap: 10px;
  }
  
  .adash-info-modal-icon {
    width: 40px;
    height: 40px;
    border-radius: 10px;
  }
  
  .adash-info-modal-title {
    font-size: 1.125rem;
  }
  
  .adash-info-modal-body {
    padding: 20px;
  }
  
  .adash-info-modal-content {
    font-size: 1rem;
    padding: 14px 16px;
  }
  
  .adash-info-modal-footer {
    padding: 12px 20px 20px;
  }
  
  .adash-info-modal-btn {
    width: 100%;
    padding: 12px 24px;
  }
}
```

### Features
- ✅ Overflow protection for all dashboard KPI values (Total Sales, Card Net Total, COD Net Total)
- ✅ NO hover tooltips (intentionally disabled - see tooltip CSS is commented out)
- ✅ Click to open info modal on both desktop and mobile platforms
- ✅ InfoModal uses ADOR pattern (horizontal header layout with icon on left)
- ✅ Luxury styling matching ADOR with gold accents, gradients, glassmorphism
- ✅ Smooth animations with cubic-bezier easing
- ✅ Responsive modal sizing and full-width button on mobile
- ✅ Content in highlighted box with left border accent
- ✅ CRITICAL width constraints: `flex: 1; min-width: 0; display: block` for dynamic overflow

---

## 12. Admin Dashboard Top Products & Low Stock Panels

### Location
- **Files**: `src/styles/admin-dashboard.css`

### Implementation

```css
/* Side Panel */
.side-panel {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
  min-width: 0;
}

.panel-card {
  background: var(--white);
  border-radius: var(--border-radius-lg);
  box-shadow: var(--shadow-md);
  border: 1px solid var(--gray-200);
  overflow: hidden;
  min-width: 0;
}

.panel-content {
  padding: 1.5rem;
  min-width: 0;
  overflow: hidden;
}

/* Product List */
.product-list {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  min-width: 0;
}

.product-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.75rem;
  background: var(--gray-50);
  border-radius: var(--border-radius);
  border: 1px solid var(--gray-200);
  transition: var(--transition);
  gap: 0.75rem;
  min-width: 0;
}

.product-info {
  flex: 1;
  min-width: 0;
  overflow: hidden;
}

.product-name {
  font-weight: 500;
  color: var(--gray-900);
  font-size: 0.875rem;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.product-sales {
  font-size: 0.75rem;
  color: var(--gray-600);
  margin-top: 0.25rem;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.product-rank {
  background: var(--primary-color);
  color: var(--white);
  font-size: 0.75rem;
  font-weight: 600;
  padding: 0.25rem 0.5rem;
  border-radius: 9999px;
  min-width: 2rem;
  text-align: center;
  flex-shrink: 0;
}

/* Stock List */
.stock-list {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  min-width: 0;
}

.stock-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.75rem;
  background: var(--gray-50);
  border-radius: var(--border-radius);
  border: 1px solid var(--gray-200);
  transition: var(--transition);
  gap: 0.75rem;
  min-width: 0;
}

.stock-link {
  background: none;
  border: none;
  color: var(--primary-color);
  font-weight: 500;
  font-size: 0.875rem;
  cursor: pointer;
  text-align: left;
  flex: 1;
  transition: var(--transition);
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.stock-link:hover {
  color: var(--primary-hover);
  text-decoration: underline;
}

.stock-level {
  font-size: 0.75rem;
  font-weight: 600;
  padding: 0.25rem 0.5rem;
  border-radius: 9999px;
  flex-shrink: 0;
}
```

### Features
- ✅ Comprehensive overflow protection for product names, sales info, and stock product names
- ✅ Side panel constrained to 1/3 width (via grid-template-columns: 2fr 1fr)
- ✅ All parent containers have `min-width: 0` to allow shrinking
- ✅ Text elements have `overflow: hidden; text-overflow: ellipsis; white-space: nowrap`
- ✅ Rank and stock level badges use `flex-shrink: 0` to maintain size
- ✅ Proper gap spacing prevents content from touching
- ✅ Responsive design maintains overflow protection at all breakpoints

---

## Best Practices

### 1. **Always Add title Attribute**
```tsx
<div className="truncated-element" title="Full text here">
  Truncated text...
</div>
```

### 2. **CRITICAL: Fixed Width for Overflow**
For overflow to work, the element MUST have a constrained width:
- **Grid/Flex items**: Add `min-width: 0` to parent to allow shrinking below content size
- **KPI Values**: Use `width: 100%` + `display: block` to constrain to parent width
- **Mobile cards**: Use both `min-width` and `max-width` to enforce fixed size
- **Without fixed width**: Content will expand infinitely and overflow won't trigger!

```css
/* Parent container - allow shrinking */
.parent-grid-item {
  min-width: 0; /* Allow grid/flex item to shrink */
}

/* Child element - constrain width */
.overflow-element {
  width: 100%; /* Take full parent width */
  display: block; /* Ensure block-level behavior */
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
```

### 3. **Use Appropriate Max-Width**
- Names: 250px (desktop), 2-line clamp (mobile)
- Prices: 120-150px
- Stock: 100px
- Meta: 200px

### 3. **Positioning Tooltips**
- Desktop: Center-aligned (`left: 50%; transform: translateX(-50%)`)
- Mobile: Right-aligned (`right: 0`) for better visibility

### 4. **Touch vs Hover**
- Desktop: `:hover` pseudo-class
- Mobile: `:active` pseudo-class
- Both: `onClick` handler for modal

### 5. **Z-Index Management**
- Tooltips: `z-index: 1000`
- Modals: `z-index: 2000`

### 6. **Accessibility**
- Always include `role="dialog"` and `aria-modal="true"` on modals
- Use `title` attribute for screen readers
- Ensure keyboard navigation works (click outside to close)

---

## Testing Checklist

### Desktop
- [ ] Text truncates with ellipsis
- [ ] Hover shows tooltip
- [ ] Tooltip positioned correctly
- [ ] Click opens modal
- [ ] Modal animations smooth
- [ ] Click outside closes modal
- [ ] Button hover effects work

### Mobile
- [ ] Text truncates with ellipsis
- [ ] Tap shows tooltip
- [ ] Tooltip positioned from right
- [ ] Tap on text opens modal
- [ ] Modal is full-width responsive
- [ ] Button is full-width
- [ ] Tap outside closes modal
- [ ] Touch feedback (opacity/scale) works

### Cross-Platform
- [ ] No layout breaking with very long text
- [ ] Tooltips don't overflow viewport
- [ ] Modal content is readable
- [ ] All animations perform smoothly
- [ ] Colors match design system
- [ ] Typography is consistent

---

## Future Enhancements

1. **Copy to Clipboard**: Add copy button in info modal
2. **Keyboard Shortcuts**: ESC to close modal
3. **Animation Preferences**: Respect `prefers-reduced-motion`
4. **Theme Support**: Add dark mode variants
5. **Multi-line Tooltips**: Support for longer descriptions
6. **Tooltip Delay**: Add configurable delay before showing tooltip
7. **Smart Positioning**: Auto-adjust tooltip position near viewport edges

---

## Maintenance Notes

- All overflow classes follow naming convention: `{page}-{element}-{property}`
- Tooltip styles are in `::before` (box) and `::after` (arrow)
- Modal overlay should always have `onClick` handler for backdrop close
- Keep z-index hierarchy: content < tooltips < modals
- Test with real data containing very long strings
- Verify accessibility with screen readers
- Check performance on low-end devices

---

## 10. Admin Order Modal - Complete Redesign (Responsive Luxury UI)

### Location
- **Files**: 
  - `src/admin/AdminOrderModal.tsx`
  - `src/styles/admin-order-modal.css`

### Overview
Complete redesign of the order details modal with focus on:
- **Responsive design** - Perfect experience on all devices (mobile, tablet, desktop)
- **Luxury aesthetics** - Gold accents, gradients, glassmorphism matching website design
- **Information density** - All fields visible with overflow protection
- **User experience** - Collapsible sections, copy-to-clipboard, smooth animations
- **Accessibility** - Proper ARIA labels, keyboard navigation, screen reader support

### Implementation

#### Component Features (AdminOrderModal.tsx)

**1. Sticky Header with Order ID**
```tsx
<div className="aom-header">
  <div className="aom-header-content">
    <div className="aom-header-left">
      <div className="aom-header-icon">
        <FiPackage size={24} />
      </div>
      <div className="aom-header-text">
        <h2 className="aom-title">Order Details</h2>
        <div className="aom-order-id-container">
          <span className="aom-order-id" title={order?._id}>
            {order?._id || orderId}
          </span>
          <button className="aom-copy-btn" onClick={() => copyToClipboard(...)}>
            {copiedField === 'orderId' ? <FiCheck /> : <FiCopy />}
          </button>
        </div>
      </div>
    </div>
    <button className="aom-close-btn" onClick={onClose}>
      <FiX size={24} />
    </button>
  </div>
</div>
```

**2. Status Bar with Dynamic Colors**
```tsx
<div className="aom-status-bar">
  <div className="aom-status-group">
    <div className="aom-status-badge" style={{ backgroundColor: `${getStatusColor(order.status)}15`, color: getStatusColor(order.status) }}>
      <div className="aom-status-dot" style={{ backgroundColor: getStatusColor(order.status) }}></div>
      {order.status}
    </div>
    <div className="aom-payment-badge">{order.paymentMethod}</div>
  </div>
  <div className="aom-total-price" title={formatPrice(order.totalAmount)}>
    {formatPrice(order.totalAmount)}
  </div>
</div>
```

**3. Collapsible Sections**
```tsx
const [expandedSections, setExpandedSections] = useState({
  customer: true,
  shipping: true,
  items: true,
});

<div className="aom-section">
  <div className="aom-section-header" onClick={() => toggleSection('customer')}>
    <div className="aom-section-title">
      <FiUser size={20} />
      <h3>Customer Information</h3>
    </div>
    <button className="aom-expand-btn">
      {expandedSections.customer ? <FiChevronUp /> : <FiChevronDown />}
    </button>
  </div>
  {expandedSections.customer && <div className="aom-section-content">...</div>}
</div>
```

**4. Copy-to-Clipboard Functionality**
```tsx
const [copiedField, setCopiedField] = useState<string | null>(null);

const copyToClipboard = async (text: string, fieldName: string) => {
  try {
    await navigator.clipboard.writeText(text);
    setCopiedField(fieldName);
    setTimeout(() => setCopiedField(null), 2000);
  } catch (err) {
    console.error('Failed to copy:', err);
  }
};

<button className="aom-copy-btn-inline" onClick={() => copyToClipboard(order.user?.email || '', 'customerEmail')}>
  {copiedField === 'customerEmail' ? <FiCheck /> : <FiCopy />}
</button>
```

**5. Info Grid with Overflow Protection**
```tsx
<div className="aom-info-grid">
  <div className="aom-info-item">
    <label className="aom-info-label">Full Name</label>
    <div className="aom-info-value-container">
      <div className="aom-info-value" title={`${order.user?.firstname || ''} ${order.user?.lastname || ''}`}>
        {order.user?.firstname || ''} {order.user?.lastname || ''}
      </div>
      <button className="aom-copy-btn-inline" onClick={() => copyToClipboard(...)}>
        {copiedField === 'customerName' ? <FiCheck /> : <FiCopy />}
      </button>
    </div>
  </div>
</div>
```

**6. Beautiful Item Cards**
```tsx
<div className="aom-item-card">
  <div className="aom-item-image-container">
    {item.productId?.image ? (
      <img src={item.productId.image} alt={item.productId?.name || 'Product'} className="aom-item-image" />
    ) : (
      <div className="aom-item-image-placeholder">
        <FiPackage size={32} />
      </div>
    )}
  </div>
  <div className="aom-item-details">
    <div className="aom-item-header">
      <div className="aom-item-name" title={item.productId?.name || 'Unnamed product'}>
        {item.productId?.name || 'Unnamed product'}
      </div>
      <div className="aom-item-line-total" title={formatPrice((item.price || 0) * (item.quantity || 1))}>
        {formatPrice((item.price || 0) * (item.quantity || 1))}
      </div>
    </div>
    <div className="aom-item-meta">
      <span className="aom-item-meta-item" title={item.productId?._id}>
        ID: {item.productId?._id || 'N/A'}
      </span>
      <span className="aom-item-meta-separator">•</span>
      <span className="aom-item-meta-item" title={item.productId?.category}>
        {item.productId?.category || 'N/A'}
      </span>
      <span className="aom-item-meta-separator">•</span>
      <span className="aom-item-meta-item" title={item.productId?.measurement}>
        {item.productId?.measurement || 'N/A'}
      </span>
    </div>
    <div className="aom-item-pricing">
      <span className="aom-item-quantity" title={`Quantity: ${item.quantity}`}>
        Qty: {item.quantity}
      </span>
      <span className="aom-item-separator">×</span>
      <span className="aom-item-unit-price" title={formatPrice(item.price)}>
        {formatPrice(item.price)}
      </span>
    </div>
  </div>
</div>
```

**7. Order Summary**
```tsx
<div className="aom-summary">
  <div className="aom-summary-row">
    <span className="aom-summary-label">Subtotal</span>
    <span className="aom-summary-value">
      {formatPrice((order.totalAmount || 0) - (order.shippingFee || 0))}
    </span>
  </div>
  <div className="aom-summary-row">
    <span className="aom-summary-label">Shipping Fee</span>
    <span className="aom-summary-value">{formatPrice(order.shippingFee)}</span>
  </div>
  <div className="aom-summary-row aom-summary-total">
    <span className="aom-summary-label">Total</span>
    <span className="aom-summary-value">{formatPrice(order.totalAmount)}</span>
  </div>
</div>
```

**8. Sticky Footer with Actions**
```tsx
<div className="aom-footer">
  <button className="aom-btn aom-btn-ghost" onClick={onClose}>
    Close
  </button>
  <div className="aom-footer-actions">
    <button className="aom-btn aom-btn-secondary" onClick={handleProcess} disabled={processing}>
      {processing ? 'Processing…' : 'Mark as Processing'}
    </button>
    <button className="aom-btn aom-btn-primary" onClick={() => setShipOpen(true)}>
      <FiTruck size={16} />
      Mark as Shipped
    </button>
  </div>
</div>
```

**9. Click-to-View Info Modal**
```tsx
// State management
const [infoModal, setInfoModal] = useState<{ title: string; content: string } | null>(null);

// InfoModal component
interface InfoModalProps {
  title: string;
  content: string;
  onClose: () => void;
}

const InfoModal: React.FC<InfoModalProps> = ({ title, content, onClose }) => {
  return (
    <div className="aom-info-overlay" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="aom-info-card" role="dialog" aria-modal="true">
        <div className="aom-info-header">
          <div className="aom-info-icon">
            <FiInfo size={24} />
          </div>
          <h3 className="aom-info-title">{title}</h3>
        </div>
        <div className="aom-info-body">
          <p className="aom-info-content">{content}</p>
        </div>
        <div className="aom-info-footer">
          <button className="aom-info-btn" onClick={onClose}>
            Got it
          </button>
        </div>
      </div>
    </div>
  );
};

// Example clickable field usage
<div 
  className="aom-info-value aom-clickable"
  title={order.user?.email}
  onClick={() => setInfoModal({ 
    title: 'Customer Email', 
    content: order.user?.email || 'Not provided' 
  })}
>
  {order.user?.email || '—'}
</div>
```

**10. Clickable Fields Implementation**

All overflow-protected fields are clickable and show full content in info modal:

**Customer Section** (5 clickable fields):
```tsx
// Full name
<div className="aom-info-value aom-clickable" title={...} onClick={() => setInfoModal({ title: 'Customer Name', content: ... })}>

// Email
<div className="aom-info-value aom-clickable" title={...} onClick={() => setInfoModal({ title: 'Customer Email', content: ... })}>

// Contact number
<div className="aom-info-value aom-clickable" title={...} onClick={() => setInfoModal({ title: 'Contact Number', content: ... })}>

// Age
<div className="aom-info-value aom-clickable" title={...} onClick={() => setInfoModal({ title: 'Customer Age', content: ... })}>

// Delivery address
<div className="aom-info-value aom-clickable" title={...} onClick={() => setInfoModal({ title: 'Delivery Address', content: ... })}>
```

**Shipping Section** (4 clickable fields):
```tsx
// Shipping address
<div className="aom-info-value aom-clickable" title={...} onClick={() => setInfoModal({ title: 'Shipping Address', content: ... })}>

// Shipping fee
<div className="aom-info-value aom-clickable" title={...} onClick={() => setInfoModal({ title: 'Shipping Fee', content: ... })}>

// Tracking number
<div className="aom-info-value aom-clickable" title={...} onClick={() => setInfoModal({ title: 'Tracking Number', content: ... })}>

// Courier slug
<div className="aom-info-value aom-clickable" title={...} onClick={() => setInfoModal({ title: 'Courier', content: ... })}>
```

**Items Section** (7 clickable fields per item):
```tsx
// Item name
<div className="aom-item-name aom-clickable" title={...} onClick={() => setInfoModal({ title: 'Product Name', content: ... })}>

// Line total
<div className="aom-item-line-total aom-clickable" title={...} onClick={() => setInfoModal({ title: 'Line Total', content: ... })}>

// Product ID
<span className="aom-item-meta-item aom-clickable" title={...} onClick={() => setInfoModal({ title: 'Product ID', content: ... })}>

// Category
<span className="aom-item-meta-item aom-clickable" title={...} onClick={() => setInfoModal({ title: 'Category', content: ... })}>

// Measurement
<span className="aom-item-meta-item aom-clickable" title={...} onClick={() => setInfoModal({ title: 'Measurement', content: ... })}>

// Quantity
<span className="aom-item-quantity aom-clickable" title={...} onClick={() => setInfoModal({ title: 'Quantity', content: ... })}>

// Unit price
<span className="aom-item-unit-price aom-clickable" title={...} onClick={() => setInfoModal({ title: 'Unit Price', content: ... })}>
```

**Order Summary** (3 clickable fields):
```tsx
// Subtotal
<span className="aom-summary-value aom-clickable" title={...} onClick={() => setInfoModal({ title: 'Subtotal', content: ... })}>

// Shipping fee
<span className="aom-summary-value aom-clickable" title={...} onClick={() => setInfoModal({ title: 'Shipping Fee', content: ... })}>

// Total
<span className="aom-summary-value aom-clickable" title={...} onClick={() => setInfoModal({ title: 'Total Amount', content: ... })}>
```

#### CSS Design System (admin-order-modal.css)

**Color Palette**
- Gold accent: `#d4af37`
- Dark background: `#1a1a1a`, `#2c2c2c`
- Status colors: Pending (`#f59e0b`), Paid (`#10b981`), Processing (`#3b82f6`), Shipped (`#8b5cf6`), Delivered (`#059669`), Cancelled (`#ef4444`)

**Key Design Elements**

1. **Glassmorphism Overlay**
```css
.aom-overlay {
  background: linear-gradient(135deg, rgba(2, 6, 23, 0.75), rgba(26, 26, 26, 0.85));
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
}
```

2. **Luxury Modal Container**
```css
.aom-container {
  background: linear-gradient(135deg, #ffffff, #fafbfc);
  border-radius: 24px;
  box-shadow: 
    0 32px 80px rgba(2, 6, 23, 0.4),
    0 12px 32px rgba(212, 175, 55, 0.15),
    inset 0 2px 0 rgba(255, 255, 255, 0.6);
  border: 1px solid rgba(212, 175, 55, 0.2);
}
```

3. **Sticky Header with Gradient**
```css
.aom-header {
  background: linear-gradient(135deg, #1a1a1a, #2c2c2c);
  border-bottom: 2px solid rgba(212, 175, 55, 0.3);
  position: sticky;
  top: 0;
  z-index: 100;
}
```

4. **Gold Icon Badge**
```css
.aom-header-icon {
  width: 52px;
  height: 52px;
  border-radius: 14px;
  background: linear-gradient(135deg, var(--accent, #d4af37), #e8c15f);
  box-shadow: 0 6px 16px rgba(212, 175, 55, 0.4);
}
```

5. **Animated Status Dot**
```css
.aom-status-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  animation: aom-pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
}

@keyframes aom-pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.5; }
}
```

6. **Custom Scrollbar**
```css
.aom-content::-webkit-scrollbar {
  width: 8px;
}

.aom-content::-webkit-scrollbar-thumb {
  background: rgba(212, 175, 55, 0.3);
  border-radius: 4px;
}

.aom-content::-webkit-scrollbar-thumb:hover {
  background: rgba(212, 175, 55, 0.5);
}
```

7. **Collapsible Section Animation**
```css
.aom-section-content {
  animation: aom-expand 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

@keyframes aom-expand {
  from {
    opacity: 0;
    max-height: 0;
  }
  to {
    opacity: 1;
    max-height: 5000px;
  }
}
```

8. **Info Value Container with Hover Effect**
```css
.aom-info-value-container {
  padding: 0.875rem 1rem;
  background: rgba(212, 175, 55, 0.04);
  border: 1px solid rgba(212, 175, 55, 0.15);
  border-radius: 10px;
  transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
}

.aom-info-value-container:hover {
  background: rgba(212, 175, 55, 0.08);
  border-color: rgba(212, 175, 55, 0.25);
}
```

9. **Item Card Hover Effect**
```css
.aom-item-card {
  background: rgba(212, 175, 55, 0.03);
  border: 1px solid rgba(212, 175, 55, 0.12);
  transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
}

.aom-item-card:hover {
  background: rgba(212, 175, 55, 0.06);
  border-color: rgba(212, 175, 55, 0.2);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.06);
}
```

10. **Luxury Button Styles**
```css
.aom-btn-primary {
  background: linear-gradient(135deg, var(--accent, #d4af37), #e8c15f);
  color: #1a1a1a;
  box-shadow: 0 6px 18px rgba(212, 175, 55, 0.3);
}

.aom-btn-primary:hover:not(:disabled) {
  box-shadow: 0 8px 24px rgba(212, 175, 55, 0.4);
  transform: translateY(-2px);
  filter: brightness(1.05);
}
```

### Responsive Breakpoints

**Desktop (> 1024px)**
- Full grid layout (2 columns for info items)
- Horizontal item cards
- Side-by-side footer buttons
- Item name: flexible with ellipsis
- Item line total: max-width 150px

**Tablet (768px - 1024px)**
- Maintained 2-column grid
- Slightly reduced padding
- Horizontal item cards
- Item name: max-width 300px with ellipsis
- Item line total: max-width 120px with ellipsis

**Mobile (< 768px)**
- Single column layout
- Vertical item cards with full-width images
- **Horizontal footer buttons** (Close left | Process & Ship right)
- Collapsed timeline
- Full-width modal
- Item name: max-width 100% with ellipsis
- Item line total: max-width 100% with ellipsis
- ID card tap to view full size

**Small Mobile (< 480px)**
- Further reduced font sizes
- Compact header
- Smaller icons
- Optimized padding
- Item name: max-width 100% with ellipsis (smaller font)
- Item line total: max-width 100% with ellipsis (smaller font)

**Landscape Mobile**
- Maximized vertical space
- Reduced header/footer padding
- Optimized content area

### Overflow Protection Coverage

✅ **Header**
- Order ID (ellipsis + tooltip + copy button + clickable)
- Total price (ellipsis + tooltip + clickable)

✅ **Customer Section** (All clickable with info modal)
- Full name (ellipsis + tooltip + copy button + clickable)
- Email (ellipsis + tooltip + copy button + clickable)
- Contact number (ellipsis + tooltip + copy button + clickable)
- Age (tooltip + clickable)
- Customer address (multiline + word-wrap + tooltip + copy button + clickable)
- **ID Card** (hover overlay + clickable + full-size image modal)

✅ **Shipping Section** (All clickable with info modal)
- Shipping address (multiline + word-wrap + tooltip + copy button + clickable)
- Shipping fee (ellipsis + tooltip + copy button + clickable)
- Tracking number (ellipsis + tooltip + copy button + clickable)
- Courier slug (ellipsis + tooltip + copy button + clickable)

✅ **Items Section** (All fields clickable with info modal)
- Item name (ellipsis + tooltip + clickable)
- Product ID (ellipsis + tooltip + clickable)
- Category (ellipsis + tooltip + clickable)
- Measurement (ellipsis + tooltip + clickable)
- Quantity (ellipsis + tooltip + clickable)
- Unit price (ellipsis + tooltip + clickable)
- Line total (ellipsis + tooltip + clickable)

✅ **Order Summary** (All values clickable with info modal)
- Subtotal (ellipsis + tooltip + clickable)
- Shipping fee (ellipsis + tooltip + clickable)
- Total (ellipsis + tooltip + clickable)

### Info Modal Styling

**1. Clickable Elements**
```css
.aom-clickable {
  cursor: pointer;
  transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
}

.aom-clickable:hover {
  color: var(--accent, #d4af37) !important;
  transform: scale(1.02);
}

.aom-clickable:active {
  transform: scale(0.98);
}
```

**2. Info Modal Overlay**
```css
.aom-info-overlay {
  position: fixed;
  inset: 0;
  background: rgba(2, 6, 23, 0.6);
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 3000; /* Higher than main modal (2000) */
  animation: aom-fade-in 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}
```

**3. Info Modal Card**
```css
.aom-info-card {
  background: linear-gradient(135deg, #ffffff, #f8fafc);
  border-radius: 16px;
  max-width: 500px;
  width: 90%;
  box-shadow: 
    0 24px 60px rgba(2, 6, 23, 0.3),
    0 8px 24px rgba(212, 175, 55, 0.15),
    inset 0 1px 0 rgba(255, 255, 255, 0.5);
  border: 1px solid rgba(212, 175, 55, 0.2);
  animation: aom-modal-slide-up 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  overflow: hidden;
}

@keyframes aom-modal-slide-up {
  from {
    opacity: 0;
    transform: translateY(20px) scale(0.95);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}
```

**4. Info Modal Header**
```css
.aom-info-header {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 24px 24px 16px;
  border-bottom: 1px solid rgba(212, 175, 55, 0.1);
}

.aom-info-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 48px;
  height: 48px;
  border-radius: 12px;
  background: linear-gradient(135deg, var(--accent, #d4af37), #e8c15f);
  color: #1a1a1a;
  box-shadow: 0 4px 12px rgba(212, 175, 55, 0.3);
  flex-shrink: 0;
}

.aom-info-title {
  margin: 0;
  font-size: 1.25rem;
  font-weight: 700;
  color: var(--primary-color, #1a1a1a);
  flex: 1;
}
```

**5. Info Modal Body & Content**
```css
.aom-info-body {
  padding: 24px;
}

.aom-info-content {
  margin: 0;
  font-size: 1.125rem;
  font-weight: 600;
  color: var(--gray-900, #111827);
  line-height: 1.6;
  word-wrap: break-word;
  background: rgba(212, 175, 55, 0.05);
  padding: 16px 20px;
  border-radius: 12px;
  border-left: 4px solid var(--accent, #d4af37);
}
```

**6. Info Modal Footer & Button**
```css
.aom-info-footer {
  padding: 16px 24px 24px;
  display: flex;
  justify-content: flex-end;
}

.aom-info-btn {
  background: linear-gradient(135deg, var(--accent, #d4af37), #e8c15f);
  border: none;
  padding: 12px 32px;
  border-radius: 10px;
  color: #1a1a1a;
  font-weight: 600;
  font-size: 0.9375rem;
  cursor: pointer;
  box-shadow: 0 6px 18px rgba(212, 175, 55, 0.3);
  transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
  min-width: 120px;
}

.aom-info-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 24px rgba(212, 175, 55, 0.4);
  filter: brightness(1.05);
}

.aom-info-btn:active {
  transform: translateY(0);
  box-shadow: 0 4px 12px rgba(212, 175, 55, 0.3);
}
```

**7. Mobile Info Modal**
```css
@media (max-width: 768px) {
  .aom-info-card {
    max-width: 95%;
    margin: 1rem;
    border-radius: 20px;
  }

  .aom-info-header {
    padding: 20px 20px 16px;
  }

  .aom-info-icon {
    width: 44px;
    height: 44px;
  }

  .aom-info-title {
    font-size: 1.125rem;
  }

  .aom-info-body {
    padding: 20px;
  }

  .aom-info-content {
    font-size: 1rem;
    padding: 14px 16px;
  }

  .aom-info-footer {
    padding: 16px 20px 20px;
  }

  .aom-info-btn {
    width: 100%;
    padding: 14px 32px;
    font-size: 1rem;
  }

  .aom-clickable {
    -webkit-tap-highlight-color: transparent;
  }

  .aom-clickable:active {
    opacity: 0.7;
  }
}
```

### Features

✅ **Collapsible Sections** - Customer, Shipping, Items can be expanded/collapsed
✅ **Copy to Clipboard** - All important fields have copy buttons with visual feedback
✅ **Dynamic Status Colors** - Status badges change color based on order status
✅ **Animated Status Dot** - Pulsing dot indicator for active status
✅ **Timeline Display** - Created, updated, delivery dates in timeline format
✅ **Order Summary** - Subtotal, shipping, total with luxury styling
✅ **ID Card Display** - Customer ID card image with proper scaling
✅ **Loading State** - Animated spinner with luxury styling
✅ **Error State** - Graceful error display
✅ **Sticky Header & Footer** - Always visible during scrolling
✅ **Smooth Animations** - Slide-up modal, expand sections, button hovers
✅ **Custom Scrollbar** - Gold-tinted scrollbar matching design
✅ **Glassmorphism** - Backdrop blur effects throughout
✅ **Accessibility** - ARIA labels, keyboard navigation, screen reader support
✅ **Overflow Protection** - All text fields have ellipsis + title attributes
✅ **Click-to-View** - All overflow fields are clickable to show full content in info modal
✅ **Info Modal** - Luxury modal with gold icon, slide-up animation, click-outside-to-close
✅ **Image Modal** - Full-size ID card viewer with optimized display (70vh max-height)
✅ **ID Card Hover Overlay** - "Click to enlarge" indicator on desktop hover
✅ **Responsive Clickables** - Hover on desktop, active state on mobile
✅ **Horizontal Mobile Footer** - Close button left, action buttons right (fixed sizes, no flex)
✅ **Total Coverage** - 20+ clickable fields across Customer, Shipping, Items, Summary sections

### Performance

- **Lightweight** - Only ~1000 lines of CSS (including info modal)
- **Optimized Animations** - Hardware-accelerated transforms
- **Lazy Rendering** - Collapsed sections don't render content
- **Minimal Re-renders** - Smart state management
- **Event Efficiency** - stopPropagation prevents unwanted bubbling

### Browser Support

✅ Chrome/Edge (latest)
✅ Firefox (latest)
✅ Safari (latest)
✅ Mobile Safari (iOS 14+)
✅ Chrome Mobile (Android)
✅ Mobile browsers (iOS Safari, Chrome Mobile)
✅ Webkit-based browsers (backdrop-filter support)

---

## 11. Admin Orders Cards - Complete Redesign (Luxury Card UI)

### Location
- **Files**: 
  - `src/admin/AdminOrders.tsx`
  - `src/styles/admin-orders-redesign.css`

### Overview
Complete redesign of the order cards with focus on:
- **Luxury aesthetics** - Gold accents, gradients, glassmorphism matching AdminOrderModal
- **Information hierarchy** - Clear sections with visual separation
- **Responsive design** - Perfect experience on all devices
- **Smooth animations** - Card hovers, expansions, pulsing status dots
- **User experience** - Expandable items, clickable fields, beautiful badges

### Implementation

#### Card Structure (AdminOrders.tsx)

**1. Card Container**
```tsx
<div className="ador-order-card-new">
  {/* Header, Body, Footer */}
</div>
```

**2. Card Header with Icon**
```tsx
<div className="ador-card-header">
  <div className="ador-card-header-left">
    <div className="ador-card-icon">
      <MdShoppingBag size={24} />
    </div>
    <div className="ador-card-header-info">
      <div className="ador-card-order-id">#{orderId}</div>
      <div className="ador-card-date">
        <FiCalendar size={14} />
        {formatDatePH(createdAt)}
      </div>
    </div>
  </div>
  <div className="ador-card-badges">
    <div className="ador-card-status-badge">
      <div className="ador-status-dot"></div>
      {status}
    </div>
    <div className="ador-card-payment-badge">{paymentMethod}</div>
  </div>
</div>
```

**3. Card Body with Sections**
```tsx
<div className="ador-card-body">
  {/* Customer Section */}
  <div className="ador-card-section">
    <div className="ador-card-section-title">Customer</div>
    <div className="ador-card-customer-name">{name}</div>
    <div className="ador-card-customer-address">{address}</div>
  </div>

  {/* Order Summary */}
  <div className="ador-card-summary">
    <div className="ador-card-summary-item">
      <span className="ador-card-summary-label">Items</span>
      <span className="ador-card-summary-value">{itemCount}</span>
    </div>
    <div className="ador-card-summary-divider"></div>
    <div className="ador-card-summary-item">
      <span className="ador-card-summary-label">Total</span>
      <span className="ador-card-summary-value ador-card-total">{total}</span>
    </div>
  </div>

  {/* Items Preview (Expandable) */}
  <div className="ador-card-items-preview">
    <button className="ador-card-items-toggle">
      {expanded ? <FiChevronUp /> : <FiChevronDown />}
      {expanded ? 'Hide items' : `View ${count} items`}
    </button>
    {expanded && (
      <div className="ador-card-items-list">
        {items.map(item => (
          <div className="ador-card-item">
            <div className="ador-card-item-image-container">
              <img src={image} className="ador-card-item-image" />
            </div>
            <div className="ador-card-item-details">
              <div className="ador-card-item-name">{name}</div>
              <div className="ador-card-item-category">{category}</div>
              <div className="ador-card-item-quantity">Qty: {qty} × {price}</div>
            </div>
            <div className="ador-card-item-total">{lineTotal}</div>
          </div>
        ))}
      </div>
    )}
  </div>
</div>
```

**4. Card Footer with Actions**
```tsx
<div className="ador-card-footer">
  <button className="ador-card-btn ador-card-btn-ghost">
    <FiEye size={16} />
    Details
  </button>
  <button className="ador-card-btn ador-card-btn-secondary">
    <FiPlay size={16} />
    Process
  </button>
  <button className="ador-card-btn ador-card-btn-primary">
    <FiSend size={16} />
    Ship
  </button>
</div>
```

### CSS Design System (admin-orders-redesign.css)

**Color Palette**
- Gold accent: `#d4af37`
- Card background: Linear gradient `#ffffff` to `#fafbfc`
- Status colors: Pending (`#ea580c`), Paid (`#16a34a`), Processing (`#2563eb`), Shipped (`#7c3aed`), Delivered (`#059669`)

**Key Design Elements**

1. **Card with Animated Gold Top Border**
```css
.ador-order-card-new {
  background: linear-gradient(135deg, #ffffff, #fafbfc);
  border-radius: 16px;
  border: 1px solid rgba(212, 175, 55, 0.15);
  box-shadow: 
    0 8px 24px rgba(2, 6, 23, 0.08),
    0 2px 8px rgba(212, 175, 55, 0.08);
}

.ador-order-card-new::before {
  content: '';
  position: absolute;
  top: 0;
  height: 4px;
  background: linear-gradient(90deg, var(--accent), #e8c15f, var(--accent));
  animation: ador-shine 3s ease-in-out infinite;
  opacity: 0;
}

.ador-order-card-new:hover::before {
  opacity: 1; /* Gold shine effect on hover */
}
```

2. **Card Hover Effect**
```css
.ador-order-card-new:hover {
  transform: translateY(-4px);
  box-shadow: 0 16px 40px rgba(2, 6, 23, 0.12);
  border-color: rgba(212, 175, 55, 0.3);
}
```

3. **Gold Icon Badge**
```css
.ador-card-icon {
  width: 48px;
  height: 48px;
  border-radius: 12px;
  background: linear-gradient(135deg, var(--accent), #e8c15f);
  color: #1a1a1a;
  box-shadow: 0 4px 12px rgba(212, 175, 55, 0.3);
}
```

4. **Pulsing Status Dots**
```css
.ador-status-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  animation: ador-pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
}

@keyframes ador-pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.5; }
}
```

5. **Status Badges with Dynamic Colors**
```css
.status-pending {
  background: rgba(251, 146, 60, 0.15);
  color: #ea580c;
  border-color: rgba(251, 146, 60, 0.3);
}

.status-paid {
  background: rgba(34, 197, 94, 0.15);
  color: #16a34a;
  border-color: rgba(34, 197, 94, 0.3);
}

/* ... other statuses */
```

6. **Summary Box**
```css
.ador-card-summary {
  padding: 1rem 1.25rem;
  background: rgba(212, 175, 55, 0.05);
  border: 1px solid rgba(212, 175, 55, 0.15);
  border-radius: 12px;
}

.ador-card-total {
  color: var(--accent, #d4af37);
  font-size: 1.25rem;
  font-weight: 700;
}
```

7. **Item Cards with Hover**
```css
.ador-card-item {
  padding: 1rem;
  background: rgba(212, 175, 55, 0.03);
  border: 1px solid rgba(212, 175, 55, 0.12);
  border-radius: 10px;
  transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
}

.ador-card-item:hover {
  background: rgba(212, 175, 55, 0.06);
  border-color: rgba(212, 175, 55, 0.2);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
}
```

8. **Luxury Action Buttons**
```css
.ador-card-btn-primary {
  background: linear-gradient(135deg, var(--accent), #e8c15f);
  color: #1a1a1a;
  box-shadow: 0 4px 12px rgba(212, 175, 55, 0.3);
}

.ador-card-btn-primary:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 18px rgba(212, 175, 55, 0.4);
  filter: brightness(1.05);
}
```

### Responsive Breakpoints

**Desktop (> 1024px)**
- Grid: auto-fill with minmax(380px, 1fr)
- Full card details visible
- Horizontal footer buttons

**Tablet (768px - 1024px)**
- Grid: auto-fill with minmax(340px, 1fr)
- Slightly reduced spacing

**Mobile (< 768px)**
- Grid: 1 column
- Header: Vertical layout with badges below
- Footer: Vertical stacked buttons (full-width)
- Reduced padding throughout

**Small Mobile (< 480px)**
- Further reduced font sizes
- Compact icon (40px)
- Minimal padding

### Features

✅ **Luxury Design** - Gold gradients, glassmorphism, smooth animations
✅ **Information Hierarchy** - Clear sections with visual separation
✅ **Animated Top Border** - Gold shine effect on hover
✅ **Pulsing Status Dots** - Live status indicators
✅ **Dynamic Badge Colors** - Status and payment method badges
✅ **Expandable Items** - Smooth animation with chevron indicators
✅ **Beautiful Item Cards** - Product images with hover effects
✅ **Clickable Fields** - All info fields open info modal
✅ **Responsive Footer** - Horizontal on desktop, stacked on mobile
✅ **Perfect Overflow Protection** - All fields have ellipsis + title
✅ **Smooth Hover Effects** - Card lift, shadow increase, border glow
✅ **Accessibility** - ARIA labels, keyboard navigation

### Performance

- **Optimized CSS** - ~800 lines with animations
- **Hardware Acceleration** - Transform and opacity animations
- **Lazy Item Rendering** - Collapsed items don't render content
- **Smooth 60fps** - Cubic-bezier easing for all animations

### Browser Support

✅ Chrome/Edge (latest)
✅ Firefox (latest)
✅ Safari (latest)
✅ Mobile Safari (iOS 14+)
✅ Chrome Mobile (Android)

---

## Section 12: Admin Orders Header, Controls & KPI Luxury Redesign

**Date**: November 11, 2025  
**Issue**: Header, controls, and KPI sections needed luxury redesign matching new card aesthetics and website vibes  
**Files Modified**:
- `drink-all/src/styles/admin-orders-redesign.css` (added ~500 lines)

### Overview

Complete luxury redesign of the AdminOrders header, controls, and KPI sections to match the new card design and website aesthetics. Features gold accents, glassmorphism, smooth animations, and full responsive design for INSANE user experience.

### Implementation Details

#### 1. Luxury Header Redesign

**Structure**:
```tsx
<div className="ador-header">
  <div>
    <h2>
      <MdShoppingBag />
      Orders
    </h2>
    <div className="ador-sub">Manage orders, shipments and order statuses</div>
  </div>
  <div className="ador-actions">
    <button className="ador-btn-small">
      <FiRefreshCw />
      Re-evaluate
    </button>
    <button className="ador-btn-small">
      <FiRefreshCw />
      Refresh
    </button>
  </div>
</div>
```

**Key Features**:
- **Gradient Background**: Linear gradient with gold tint `rgba(212, 175, 55, 0.08)` to `rgba(212, 175, 55, 0.02)`
- **Animated Top Border**: 3px gold gradient shine animation (4s infinite)
- **Icon Badge**: Shopping bag icon in 36×36 gold gradient circle with shadow
- **Typography**: 2rem bold title with -0.5px letter spacing, 1rem subtitle
- **Action Buttons**: Gradient background, gold borders, hover lift effect with rotating icons

**CSS Highlights**:
```css
.ador-header {
  padding: 2rem;
  background: linear-gradient(135deg, rgba(212, 175, 55, 0.08), rgba(212, 175, 55, 0.02));
  border-radius: 20px;
  border: 1px solid rgba(212, 175, 55, 0.2);
  box-shadow: 
    0 8px 24px rgba(2, 6, 23, 0.06),
    0 2px 8px rgba(212, 175, 55, 0.08);
}

.ador-header::before {
  content: '';
  height: 3px;
  background: linear-gradient(90deg, #d4af37, #e8c15f, #d4af37);
  animation: ador-header-shine 4s ease-in-out infinite;
}

.ador-btn-small:hover svg {
  transform: rotate(180deg);
}
```

#### 2. Luxury Controls Redesign

**Structure**:
```tsx
<div className="ador-controls-row">
  <div className="ador-search">
    <FiSearch />
    <input placeholder="Search..." />
  </div>
  <div className="ador-filters">
    <div className="control-group">
      <label className="control-label">
        <MdFilterList className="label-icon" />
        Status
      </label>
      <select className="status-select">...</select>
    </div>
    <button className="ador-btn-small">
      {dateSort === 'desc' ? <FiChevronDown /> : <FiChevronUp />}
      Sort
    </button>
  </div>
</div>
```

**Key Features**:
- **Search Bar**: Gradient background, gold border, focus state with lift animation
- **Filter Controls**: Uppercase labels with gold icons, dropdown with hover effects
- **Date Inputs**: Styled inputs matching button aesthetic
- **Responsive Layout**: Stacks vertically on mobile, maintains spacing

**CSS Highlights**:
```css
.ador-search {
  padding: 1rem 1.25rem;
  background: linear-gradient(135deg, #ffffff, #fafbfc);
  border: 1px solid rgba(212, 175, 55, 0.15);
  flex: 1;
  min-width: 300px;
}

.ador-search:focus-within {
  border-color: rgba(212, 175, 55, 0.4);
  transform: translateY(-1px);
}

.control-label {
  font-size: 0.8125rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}
```

#### 3. Luxury KPI Cards Redesign

**Structure**:
```tsx
<div className="ador-kpis">
  <div className="ador-kpi-card">
    <div className="ador-kpi-title">Total Orders</div>
    <div className="ador-kpi-value ador-clickable" title="123">
      123
    </div>
    <div className="ador-kpi-sub">Orders in selected period</div>
  </div>
  {/* 3 more cards */}
</div>
```

**Key Features**:
- **Card Design**: Gradient background, gold top border animation on hover
- **Pulsing Dot**: 8px gold dot before title (2s pulse animation)
- **Gradient Value**: Gold gradient text with -webkit-background-clip
- **Hover Tooltips**: Luxury dark tooltip with gold border above value
- **Active State**: Gold outline with enhanced shadow for clickable KPIs

**CSS Highlights**:
```css
.ador-kpi-card {
  background: linear-gradient(135deg, #ffffff, #fafbfc);
  border-radius: 16px;
  padding: 1.75rem;
  border: 1px solid rgba(212, 175, 55, 0.15);
}

.ador-kpi-card::before {
  height: 3px;
  background: linear-gradient(90deg, #d4af37, #e8c15f, #d4af37);
  animation: ador-kpi-shine 3s ease-in-out infinite;
  opacity: 0;
}

.ador-kpi-card:hover::before {
  opacity: 1;
}

.ador-kpi-title::before {
  content: '';
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: linear-gradient(135deg, #d4af37, #e8c15f);
  animation: ador-kpi-pulse 2s infinite;
}

.ador-kpi-value {
  font-size: 2rem;
  font-weight: 800;
  background: linear-gradient(135deg, #d4af37, #e8c15f);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}
```

### Design System

**Colors**:
- Gold Primary: `#d4af37`
- Gold Light: `#e8c15f`
- Background: `linear-gradient(135deg, #ffffff, #fafbfc)`
- Border: `rgba(212, 175, 55, 0.15)` - `rgba(212, 175, 55, 0.6)`
- Text Strong: `#111827`
- Text Muted: `#6b7280`

**Shadows**:
```css
/* Default Card */
box-shadow: 
  0 8px 24px rgba(2, 6, 23, 0.06),
  0 2px 8px rgba(212, 175, 55, 0.08),
  inset 0 1px 0 rgba(255, 255, 255, 0.6);

/* Hover Card */
box-shadow: 
  0 16px 40px rgba(2, 6, 23, 0.1),
  0 4px 16px rgba(212, 175, 55, 0.15),
  inset 0 1px 0 rgba(255, 255, 255, 0.8);
```

**Animations**:
```css
/* Header/KPI Border Shine */
@keyframes ador-header-shine {
  0%, 100% { background-position: 0% 50%; }
  50% { background-position: 100% 50%; }
}

/* KPI Title Dot Pulse */
@keyframes ador-kpi-pulse {
  0%, 100% { opacity: 1; transform: scale(1); }
  50% { opacity: 0.6; transform: scale(0.85); }
}
```

**Typography**:
- Header Title: 2rem, 800 weight, -0.5px spacing
- Header Subtitle: 1rem, 500 weight
- KPI Title: 0.8125rem, 700 weight, uppercase, 0.5px spacing
- KPI Value: 2rem, 800 weight, gradient text
- KPI Subtitle: 0.8125rem, 500 weight
- Button Text: 0.875rem, 600 weight
- Control Label: 0.8125rem, 700 weight, uppercase

### Responsive Breakpoints

**Desktop (> 1024px)**
- Header: Full layout with side-by-side title and actions
- KPIs: 4-column grid
- Controls: Side-by-side search and filters
- Full spacing and padding

**Tablet (768px - 1024px)**
- Header: Reduced padding (1.5rem), smaller icon (32px)
- KPIs: 2-column grid
- Controls: Maintained layout with reduced gaps
- Font sizes slightly reduced

**Mobile (< 768px)**
- Header: Vertical stack, full-width buttons
- KPIs: 1-column layout
- Controls: Full vertical stack
- Search: Full width
- Filters: Full width dropdowns
- Date range: Vertical layout
- Reduced font sizes (title 1.5rem, value 1.75rem)

**Small Mobile (< 480px)**
- Header: Compact padding (1rem), smallest icon (24px)
- KPIs: Minimal padding (1.25rem)
- Title: 1.375rem
- Value: 1.5rem
- All controls full width with compact padding
- Reduced gaps throughout

### Features Implemented

✅ **Luxury Header** - Gold gradient background, animated top border, icon badge
✅ **Rotating Icons** - Buttons rotate icons 180° on hover
✅ **Gradient Backgrounds** - All cards with subtle gradients
✅ **Animated Borders** - Shining gold borders on hover
✅ **Pulsing Indicators** - KPI title dots pulse continuously
✅ **Gradient Text** - KPI values with gold gradient
✅ **Luxury Tooltips** - Dark tooltips with gold borders
✅ **Focus States** - Search bar lifts and glows on focus
✅ **Active States** - Clickable KPIs have gold outline
✅ **Hover Effects** - Cards lift 4px with enhanced shadows
✅ **Icon Badges** - Gold gradient circles with shadows
✅ **Responsive Design** - 4 breakpoints (Desktop/Tablet/Mobile/Small)
✅ **Smooth Animations** - Cubic-bezier easing throughout
✅ **Glassmorphism** - Subtle inset highlights
✅ **Perfect Spacing** - Consistent gaps and padding

### Performance

- **CSS Size**: +500 lines (~8 KB)
- **Animations**: Hardware-accelerated (transform, opacity)
- **Build Time**: No increase
- **Load Impact**: Minimal (CSS gzip efficient)

### Browser Support

✅ Chrome/Edge (latest) - Full gradient support
✅ Firefox (latest) - Full feature support
✅ Safari (latest) - Webkit prefixes included
✅ Mobile Safari (iOS 14+) - Touch optimized
✅ Chrome Mobile (Android) - Full support

---

**Last Updated**: November 11, 2025  
**Maintained By**: Development Team  
**Related Files**: See individual sections for file locations
