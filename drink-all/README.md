# 🍷 DrinkAll Frontend

**Live Demo:** [drinkall.vercel.app](https://drinkall.vercel.app)  
**Backend API:** [backend-lively-resonance-7984.fly.dev](https://backend-lively-resonance-7984.fly.dev)

A luxury e-commerce frontend application built with React 18, TypeScript, and Vite. Features a premium glass-morphism design aesthetic, smooth Framer Motion animations, and comprehensive shopping functionality including product browsing, cart management, secure Stripe checkout, real-time order tracking, blog system with rich text editor, dynamic landing page builder, and a powerful admin dashboard.

---

## 📋 Table of Contents

- [Overview](#-overview)
- [Tech Stack](#-tech-stack)
- [Features](#-features)
- [Getting Started](#-getting-started)
- [Project Structure](#-project-structure)
- [Design System](#-design-system)
- [Key Pages & Components](#-key-pages--components)
- [State Management](#-state-management)
- [API Integration](#-api-integration)
- [Deployment](#-deployment)
- [Development Notes](#-development-notes)
- [Troubleshooting](#-troubleshooting)

---

## 🎯 Overview

DrinkAll's frontend is a sophisticated React single-page application that delivers a premium shopping experience for alcoholic and non-alcoholic beverages. The application features a luxury glass-morphism design language with golden accents (#d4af37), smooth animations powered by Framer Motion, and responsive layouts optimized for both desktop and mobile devices.

### Key Highlights

- **Premium Design:** Glass-morphism UI with backdrop blur effects and metallic gold accents
- **Type Safety:** Built with TypeScript 5.8 with strict mode for robust code
- **Fast Development:** Vite 7 provides instant HMR and lightning-fast builds
- **Smooth Animations:** Framer Motion for page transitions and entrance effects
- **Secure Payments:** Stripe Elements integration with PCI DSS compliance
- **Real-time Tracking:** AfterShip integration for shipment status updates
- **Rich Content:** Tiptap rich text editor for blog posts with image uploads
- **Admin Tools:** Comprehensive dashboard with Chart.js analytics and landing page builder
- **Legal Compliance:** Terms & Conditions, Privacy Policy, and FAQ modals

---

## 🛠 Tech Stack

| Technology | Version | Purpose |
|------------|---------|---------|
| **React** | 18.3.1 | UI component library with hooks and context |
| **TypeScript** | 5.8.3 | Type-safe development with strict mode |
| **Vite** | 7.1.7 | Fast build tool and dev server with HMR |
| **React Router** | 7.9.4 | Client-side routing with nested routes |
| **Framer Motion** | 12.23.24 | Smooth animations and transitions |
| **Stripe.js** | 8.0.0 | Payment processing UI |
| **React Stripe Elements** | 5.2.0 | Stripe payment components |
| **Chart.js** | 4.4.0 | Sales analytics visualization |
| **React Chart.js 2** | 5.2.0 | React wrapper for Chart.js |
| **Mantine Core** | 8.3.5 | UI component library |
| **Mantine Tiptap** | 8.3.5 | Rich text editor wrapper |
| **Tiptap** | 3.7.2+ | Extensible text editor framework |
| **DOMPurify** | 3.0.6 | XSS protection for HTML content |
| **React Hot Toast** | 2.6.0 | User notifications |
| **React Icons** | 5.5.0 | Icon library (Feather, Material, etc.) |
| **Tabler Icons** | 3.35.0 | Additional icon set |
| **React Lazy Load Image** | 1.6.2 | Performance-optimized image loading |
| **zxcvbn** | 4.4.2 | Password strength validation |

---

## ✨ Features

### Customer Features

- **Product Catalog:** Browse products by category (beer, wine, spirits, non-alcoholic)
- **Product Details:** Individual product pages with images, descriptions, ratings, and reviews
- **Shopping Cart:** Add/remove items, adjust quantities, real-time price calculation
- **Secure Checkout:** Stripe payment integration with Cash on Delivery option
- **User Authentication:** JWT-based login/register with email verification (24h expiry)
- **Order History:** View past purchases with tracking links and Stripe receipts
- **Product Reviews:** 5-star rating system with written reviews (post-delivery only)
- **Shipment Tracking:** Real-time AfterShip tracking in purchases dashboard
- **Blog System:** View, create, like/dislike, and comment on blog posts
  - Rich text editor with image uploads
  - Recipe posts with ingredient lists
  - Product review posts
  - Social engagement (likes, dislikes, comments)
- **Mini-Game:** Interactive browser-based game for customer engagement
- **Legal Modals:** Terms & Conditions (850+ lines), Privacy Policy (470+ lines), FAQ (26 questions)
- **Responsive Design:** Mobile-optimized with glass-morphism UI

### Admin Features

- **Dashboard Analytics:**
  - Sales statistics with Chart.js line graph
  - Date range filtering for transaction analysis
  - Total Sales, Order Count, Average Order Value metrics
  - Transaction table with Stripe metadata

- **Product Management:**
  - Full CRUD operations with Cloudinary image hosting
  - AI-powered background removal for product photos
  - Featured products system with custom ordering
  - Category management and stock tracking
  - Inline editing with modal forms

- **Order Management:**
  - View all orders with advanced filtering
  - Process orders (Pending → Processing → Shipped)
  - Create AfterShip tracking directly from admin panel
  - Order detail view with customer info
  - Re-evaluate orders to recalculate totals

- **Landing Page Builder:**
  - Drag-and-drop interface for section management
  - 15+ pre-built components (Hero, Gallery, Testimonials, etc.)
  - Live preview with real-time changes
  - Advanced styling controls (backgrounds, shadows, filters)
  - Animation system with triggers and delays
  - Layout controls (flex, grid, absolute positioning)

- **Blog Management:**
  - View all blogs with user attribution
  - Delete inappropriate content
  - Monitor comments and engagement

### Design Features

- **Glass Morphism:** Premium luxury aesthetic with backdrop blur
- **Golden Accents:** Metallic gold (#d4af37) theme throughout
- **Smooth Animations:** Framer Motion entrance/exit effects
- **Custom Scrollbars:** Gold-themed scrollbars
- **Custom Checkbox:** Premium checkbox design for Terms acceptance
- **Responsive Design:** Mobile-first with 1024px breakpoint
- **Lazy Loading:** Optimized image loading for performance

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** v18+ ([Download](https://nodejs.org/))
- **npm** v9+ (comes with Node.js)
- Running backend server (see [backend README](../backend/README.md))

### Installation

```powershell
# Navigate to frontend directory
cd drink-all

# Install dependencies
npm install
```

### Running Development Server

```powershell
npm run dev
# Runs on http://localhost:5173
# Vite HMR provides instant updates
```

### Building for Production

```powershell
npm run build
# Outputs to dist/
# TypeScript compilation + Vite bundling
```

### Preview Production Build

```powershell
npm run preview
# Preview production build locally
```

---

## 📁 Project Structure

```
drink-all/
├── src/
│   ├── main.tsx                  # React entry point
│   ├── App.tsx                   # Route configuration
│   ├── App.css                   # Global app styles
│   ├── index.css                 # Base CSS and resets
│   │
│   ├── pages/                    # Main application pages
│   │   ├── LandingPage.tsx       # Homepage with featured products
│   │   ├── ShopPage.tsx          # Product catalog with filters
│   │   ├── ProductPage.tsx       # Individual product view (/product/:id)
│   │   ├── CartPage.tsx          # Shopping cart
│   │   ├── CheckoutPage.tsx      # Payment & shipping form
│   │   ├── ThankYouPage.tsx      # Order confirmation
│   │   ├── PurchasesPage.tsx     # Order history with tracking
│   │   ├── BlogPage.tsx          # Blog posts with rich editor
│   │   ├── MiniGame.tsx          # Interactive mini-game
│   │   └── TermsPage.tsx         # Standalone Terms & Conditions
│   │
│   ├── admin/                    # Admin panel (role-protected)
│   │   ├── AdminLayout.tsx       # Admin route wrapper
│   │   ├── AdminDashboard.tsx    # Analytics overview
│   │   ├── AdminProducts.tsx     # Product management table
│   │   ├── AdminOrders.tsx       # Order management table
│   │   ├── AdminOrderDetail.tsx  # Order details view
│   │   ├── AdminLanding.tsx      # Landing page builder
│   │   ├── ProductModal.tsx      # Product CRUD modal
│   │   ├── ShipModal.tsx         # Shipment creation modal
│   │   ├── SalesChart.tsx        # Chart.js integration
│   │   ├── GlobalHeaderAdmin.tsx # Admin navigation
│   │   └── components/           # Landing page builder components
│   │       ├── ComponentChooser.tsx   # Component selection modal
│   │       ├── DynamicComponent.tsx   # Component renderer
│   │       ├── SectionEditor.tsx      # Section properties editor
│   │       ├── GenericEditor.tsx      # Component properties panel
│   │       ├── QuickEditor.tsx        # Inline component editor
│   │       ├── TemplateChooser.tsx    # Section templates
│   │       ├── WineShopTemplates.tsx  # Pre-built templates
│   │       ├── ColorWithAlpha.tsx     # Color picker with opacity
│   │       └── registry/              # Component type registry
│   │           └── registry.tsx       # All component definitions
│   │
│   ├── components/               # Reusable UI components
│   │   ├── GlobalHeader.tsx      # Main navigation bar
│   │   ├── GlobalFooter.tsx      # Footer with links
│   │   ├── ProductModal.tsx      # Product quick view modal
│   │   ├── RatingModal.tsx       # Product review submission
│   │   ├── InfoModal.tsx         # General purpose modal
│   │   ├── TermsModal.tsx        # Terms & Conditions modal (850+ lines)
│   │   ├── PrivacyModal.tsx      # Privacy Policy modal (470+ lines)
│   │   ├── FAQModal.tsx          # FAQ accordion modal (26 questions)
│   │   ├── BlogRichTextEditor.tsx # Tiptap rich text editor
│   │   ├── SafeContent.tsx       # DOMPurify wrapper for safe HTML
│   │   ├── Skeleton.tsx          # Loading skeleton screens
│   │   └── components.css        # Component-specific styles
│   │
│   ├── styles/                   # Page-specific stylesheets
│   │   ├── landingPage.css       # Hero, featured products, animations
│   │   ├── shop.css              # Product grid, filters, glass-morphism
│   │   ├── cart.css              # Cart table, summary panel
│   │   ├── checkout.css          # Stripe Elements, form layout
│   │   ├── purchases.css         # Order cards, tracking badges
│   │   ├── blog.css              # Blog feed, post cards, comments
│   │   ├── miniGame.css          # Game canvas & controls
│   │   ├── admin.css             # Admin layout & base styles
│   │   ├── admin-dashboard.css   # Dashboard grid & charts
│   │   ├── admin-orders.css      # Order table & modals
│   │   ├── admin-products.css    # Product table & forms
│   │   ├── admin-controls.css    # Landing page builder UI
│   │   ├── dynamic-section.css   # Rendered section styles
│   │   ├── component-editors.css # Editor panel styles
│   │   ├── ProductForm.css       # Product modal form
│   │   ├── terms-modal.css       # Legal modals (Terms, Privacy, FAQ)
│   │   └── animations.css        # Framer Motion keyframes
│   │
│   ├── utils/                    # Helper functions & utilities
│   │   ├── apiService.ts         # Fetch wrapper with auto token refresh
│   │   ├── cartContext.tsx       # React Context for cart state
│   │   └── ProtectedLayout.tsx   # Higher-order component for auth
│   │
│   └── assets/
│       └── images/
│           └── Drink-all-Yellow.png  # Logo
│
├── public/                       # Static assets (served at root)
├── index.html                    # Entry HTML
├── vite.config.ts                # Vite configuration
├── tsconfig.json                 # TypeScript config
├── tsconfig.app.json             # App-specific TS config
├── tsconfig.node.json            # Node-specific TS config
├── eslint.config.js              # ESLint configuration
├── vercel.json                   # Vercel deployment config
├── package.json                  # Dependencies and scripts
└── README.md                     # This file
```

---

## 🎨 Design System

### Luxury Glass Morphism Aesthetic

The entire UI follows a premium design language inspired by luxury brands with a modern twist.

#### Color Palette

- **Primary Gold:** `#d4af37` (metallic gold for CTAs, accents, borders)
- **Darker Gold:** `#b8941f` (hover states, gradients)
- **Glass Backgrounds:** `rgba(255, 255, 255, 0.05)` to `rgba(255, 255, 255, 0.15)`
- **Dark Overlays:** `rgba(0, 0, 0, 0.3)` to `rgba(0, 0, 0, 0.7)`
- **Text Primary:** `#ffffff` (white)
- **Text Secondary:** `rgba(255, 255, 255, 0.8)` (slightly transparent white)
- **Text Tertiary:** `rgba(255, 255, 255, 0.6)` (more transparent for hints)

#### Effects

- **Backdrop Blur:** `backdrop-filter: blur(10px)` on glass containers
- **Box Shadows:** Multiple layered shadows for depth
  ```css
  box-shadow: 
    0 8px 32px rgba(0, 0, 0, 0.3),
    0 4px 16px rgba(212, 175, 55, 0.1);
  ```
- **Borders:** Semi-transparent white borders with golden accents
  ```css
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-bottom: 2px solid rgba(212, 175, 55, 0.3);
  ```
- **Gradients:** Subtle radial/linear gradients on backgrounds
  ```css
  background: linear-gradient(135deg, rgba(212,175,55,0.1), transparent);
  ```

#### Typography

- **Font Family:** System fonts with fallbacks
  ```css
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Oxygen', 
    'Ubuntu', 'Cantarell', 'Fira Sans', 'Droid Sans', 'Helvetica Neue', sans-serif;
  ```
- **Headings:** Bold, uppercase for emphasis
- **Body:** Regular weight with adequate line-height (1.6-1.8)
- **Size Scale:** 14px (small), 16px (body), 18px (large), 24px (headings)

#### Animations (Framer Motion)

- **Page Transitions:** Fade in with slide effects
  ```tsx
  initial={{ opacity: 0, y: 20 }}
  animate={{ opacity: 1, y: 0 }}
  exit={{ opacity: 0, y: -20 }}
  ```
- **Hover States:** Scale and glow transformations
  ```css
  transform: scale(1.02);
  box-shadow: 0 0 20px rgba(212, 175, 55, 0.4);
  ```
- **Entrance Effects:** Staggered animations for lists
- **Loading States:** Skeleton placeholders with shimmer animation

#### Custom Scrollbars

```css
::-webkit-scrollbar {
  width: 10px;
}

::-webkit-scrollbar-track {
  background: rgba(0, 0, 0, 0.3);
  border-radius: 5px;
}

::-webkit-scrollbar-thumb {
  background: linear-gradient(180deg, #d4af37, #aa8929);
  border-radius: 5px;
}

::-webkit-scrollbar-thumb:hover {
  background: linear-gradient(180deg, #e5c158, #b8941f);
}
```

#### Responsive Breakpoints

- **Mobile:** < 1024px (vertical stack, touch-optimized, larger buttons)
- **Desktop:** ≥ 1024px (grid layouts, hover effects, sidebars)

---

## 📄 Key Pages & Components

### LandingPage (`/`)

**Features:**
- Hero section with animated call-to-action
- Featured products carousel with horizontal scroll
- Category sections (beer, wine, spirits, non-alcoholic)
- About section
- Footer with legal links and contact info

**Animations:**
- Hero text fades in from bottom
- Products slide in with stagger effect
- Parallax scrolling on background

### ShopPage (`/shop`)

**Features:**
- Category filter buttons (All, Beer, Wine, Spirits, Non-Alcoholic)
- Product grid with lazy-loaded images
- Product cards with hover effects (lift and glow)
- "View Details" triggers ProductModal
- Real-time cart badge updates

**Layout:**
- Grid: 4 columns on desktop, 2 on tablet, 1 on mobile
- Glass-morphism product cards
- Golden borders on hover

### ProductPage (`/product/:id`)

**Desktop Layout:**
- Large product image (left side, 50%)
- Details panel (right side, 50%): name, description, price, stock, add to cart
- Review section (bottom): vertical layout with golden star containers

**Mobile Layout:**
- Fixed glass header with back button
- Product image (full width)
- Details panel (stacked)
- Reviews with vertical scroll

**Animations:**
- Framer Motion entrance effects
- Staggered review cards
- Star rating hover effects

### CartPage (`/cart`)

**Features:**
- Itemized list with product images
- Quantity controls (increment/decrement buttons)
- Remove item buttons (trash icon)
- Subtotal calculation
- Checkout button (golden, prominent)

**Edge Cases:**
- Empty cart state with "Continue Shopping" CTA
- Stock validation (disable checkout if out of stock)

### CheckoutPage (`/checkout`)

**Features:**
- **Stripe Elements:** Card input with real-time validation
- **Region Selector:** Dropdown (Luzon/Visayas/Mindanao)
- **Shipping Fee Display:** Auto-calculated based on region
- **Delivery Date Picker:** Future dates only
- **Payment Method Toggle:** Card vs Cash on Delivery
- **Age Verification:** Alert if user is under 18 and cart has alcohol

**Security:**
- Stripe handles card tokenization (PCI DSS compliant)
- No card data stored on frontend

### PurchasesPage (`/purchases`)

**Features:**
- Order list with status badges (color-coded)
- Order details accordion (expand/collapse)
- Track shipment button (links to AfterShip data)
- Receipt download (Stripe receipt URL)
- Rate product button (appears after delivery, one-time only)

**Status Colors:**
- Pending: Yellow
- Paid: Blue
- Processing: Purple
- Shipped: Teal
- Delivered: Green
- Cancelled: Red

### BlogPage (`/blogs`)

**Features:**
- Blog post feed with featured images
- Filter by post type (Review, Recipe, Other)
- Create post button (authenticated users only)
- Rich text editor modal (Tiptap)
- Like/dislike buttons with counts
- Comment section with nested replies

**Editor Features:**
- Text formatting (bold, italic, underline, strikethrough)
- Headings (H1-H6)
- Lists (ordered, unordered)
- Links, text alignment, text color
- Image uploads (Cloudinary)

### AdminDashboard (`/admin`)

**Features:**
- **Sales Chart:** Line graph with date range filter (Chart.js)
  - X-axis: Dates
  - Y-axis: Sales amount (₱)
  - Hover tooltips with exact values
- **Stats Cards:** Total Sales, Total Orders, Average Order Value
- **Transaction Table:** All Stripe payments with metadata
  - Columns: Date, Amount, Status, Customer, Receipt
  - Pagination (future enhancement)

**Analytics:**
- Date range selector (start date to end date)
- Filter by payment status (succeeded, failed, refunded)
- Export to CSV (future enhancement)

### AdminProducts (`/admin/products`)

**Features:**
- **Product Table:** Name, category, price, stock, rating, actions
- **Create Button:** Opens ProductModal (create mode)
- **Edit/Delete Actions:** Inline buttons for each product
- **Featured Products:** Star button to toggle featured status
- **Background Removal:** AI-powered tool for product images (Cloudinary)

**Product Modal:**
- Name, description (textarea)
- Category dropdown (beer, wine, spirits, non-alcoholic)
- Price (number input, ₱)
- Stock (number input)
- Measurement (accepts simple string like "750ml"; normalized to object { num, unit } internally)
- Origin (local/imported radio buttons)
- Image upload (drag-drop or click)
- Featured checkbox
- Cancel/Save buttons (fixed footer)

### AdminOrders (`/admin/orders`)

**Features:**
- **Order Table:** User info, items, total, status, actions
- **Status Filter:** Dropdown to filter by order status
- **Actions:**
  - Process (Pending/Paid → Processing)
  - Ship (Processing → Shipped, opens ShipModal)
  - View Details (navigate to `/admin/orders/:id`)
- **ShipModal:** Create AfterShip tracking
  - Courier selection (JT Express, Ninja Van, LBC, etc.)
  - Tracking number input
  - Submit button

**Order Detail Page:**
- Customer information (name, email, phone, address)
- Order items with product details
- Payment information (method, status, intent ID)
- Shipping information (address, region, fee, tracking)
- Status timeline (visual progress)

### AdminLanding (`/admin/landing`)

**Landing Page Builder:**
- **Section List:** Sidebar showing all sections
- **Live Preview:** Center panel with real-time updates
- **Section Editor:** Properties panel on right
  - Background (color, image, gradient)
  - Layout (flex, grid, absolute)
  - Spacing (margin, padding)
  - Effects (shadow, blur, border radius)
  - Animation (type, trigger, duration)
- **Component Chooser:** Modal with 15+ component types
  - Hero, Gallery, Testimonial, Contact Form, etc.
- **Component Editor:** Inline editing for component properties
- **Save Button:** Persists changes to backend

---

## 🔄 State Management

### Authentication

- **Access Token:** Stored in memory (component state) - 15 minute expiry
- **Refresh Token:** Stored in `localStorage` - 7 day expiry
- **Auto-refresh:** Interceptor refreshes access token on 401 responses
- **Logout:** Clears localStorage and redirects to home

### User Data

- Fetched via `/protected/dashboard` on protected routes
- Stored in component state or context
- Includes: user profile, role, cart, orders
- Updated after cart operations

### Cart

- **Guest Cart:** Stored in `localStorage` as `guest_cart`
- **User Cart:** Synced with backend via API
- **Merge on Login:** Guest cart merged with user cart
- **Badge Count:** Updated via `storage` event listener
- **Real-time Sync:** Cart updates reflected across all tabs

### Modals

- React state (`useState`) for open/close
- Props for data passing (product, order, etc.)
- Conditional rendering with AnimatePresence
- Framer Motion animations

---

## 🔌 API Integration

### Base URL

- **Production:** `https://backend-lively-resonance-7984.fly.dev`
- **Local:** `http://localhost:3000`

Update `API_BASE_URL` in `src/utils/apiService.ts` to change endpoints.

### API Utility (`utils/apiService.ts`)

```typescript
const API_BASE_URL = 'https://backend-lively-resonance-7984.fly.dev';

// Fetch with automatic token refresh
const fetchWithAuth = async (endpoint: string, options?: RequestInit) => {
  let accessToken = localStorage.getItem('accessToken');
  
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${accessToken}`,
      ...options?.headers,
    },
  });
  
  // Handle token expiry
  if (response.status === 401) {
    const newToken = await refreshAccessToken();
    if (newToken) {
      // Retry request with new token
      return fetchWithAuth(endpoint, options);
    } else {
      // Redirect to login
      window.location.href = '/';
    }
  }
  
  return response.json();
};
```

### Key Endpoints Used

**Public:**
- `GET /landing/` - Featured products and categories
- `GET /shop/products` - All products
- `GET /shop/products/:id` - Single product
- `GET /api/blog/` - All blog posts

**Auth:**
- `POST /api/user/login` - Login
- `POST /api/user/register` - Register
- `POST /api/user/token` - Refresh token
- `DELETE /api/user/logout` - Logout

**Protected (User):**
- `POST /protected/add-to-cart` - Add to cart
- `GET /protected/view-cart` - Get cart
- `POST /protected/checkout` - Create order
- `GET /protected/orders` - Get orders
- `GET /protected/track-shipment/:orderId` - Track shipment
- `POST /protected/product/:id/rate` - Rate product

**Admin:**
- `GET /api/admin/products` - Get all products
- `POST /api/admin/createproduct` - Create product
- `PUT /api/admin/product/update/:id` - Update product
- `DELETE /api/admin/product/:id` - Delete product
- `GET /api/admin/orders` - Get all orders
- `POST /api/admin/order/:id/ship` - Ship order
- `GET /api/admin/sales/statistics` - Sales analytics

### Image Handling

**Product Images:**
1. User selects image file
2. Convert to base64 data URL
3. Send to backend in product creation/update request
4. Backend uploads to Cloudinary
5. Cloudinary URL stored in database

**Blog Images:**
1. User uploads image in Tiptap editor
2. Convert to base64
3. Send to `POST /api/blog/upload-images`
4. Backend uploads to Cloudinary
5. Return URLs for embedding in content

---

## 🚢 Deployment

### Vercel (Recommended)

1. **Push to GitHub:**
   ```powershell
   git add .
   git commit -m "Deploy frontend"
   git push origin main
   ```

2. **Import to Vercel:**
   - Go to [vercel.com](https://vercel.com)
   - Click "New Project"
   - Import your GitHub repository
   - **Framework Preset:** Vite
   - **Root Directory:** `drink-all/`
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`

3. **Environment Variables:**
   - No environment variables needed (API URL hardcoded)
   - Ensure backend CORS allows your Vercel domain

4. **Deploy:**
   - Click "Deploy"
   - Vercel auto-deploys on every push to main branch
   - Preview deployments for pull requests
   - Custom domain available (e.g., `drinkall.vercel.app`)

### Manual Build

```powershell
cd drink-all
npm run build
# Deploy dist/ folder to any static hosting (Netlify, Cloudflare Pages, GitHub Pages, etc.)
```

---

## 📝 Development Notes

### Code Quality

- **TypeScript:** Strict mode enabled, no implicit `any`
- **ESLint:** React hooks rules, React Refresh compatibility, TypeScript recommended rules
- **Error Handling:** Try-catch blocks with user-friendly toast notifications
- **Logging:** `console.error` for debugging (remove in production)

### Performance Optimizations

- **Lazy Loading:** `react-lazy-load-image-component` for product images
- **Code Splitting:** Consider `React.lazy()` for route-based splitting
- **Memoization:** Use `React.memo()` for expensive components
- **Debouncing:** Search inputs debounced to reduce API calls (future)
- **Pagination:** Not implemented (add for large catalogs)

### Security

- **XSS Protection:** DOMPurify sanitizes all user-generated HTML (blog content)
- **JWT Expiry:** Access tokens expire in 15 minutes
- **Password Strength:** zxcvbn library validates passwords (client-side)
- **Input Validation:** All form inputs validated client-side
- **HTTPS Only:** All production deployments use HTTPS

### Accessibility

- **Semantic HTML:** Proper heading hierarchy, landmarks
- **ARIA Labels:** Buttons and interactive elements have labels
- **Keyboard Navigation:** All interactive elements accessible via keyboard
- **Color Contrast:** WCAG AA compliant (future audit needed)
- **Screen Reader:** Alt text on images, descriptive links

### Browser Support

- **Modern Browsers:** Chrome, Firefox, Safari, Edge (latest 2 versions)
- **Mobile:** iOS Safari, Chrome Mobile
- **Not Supported:** IE11 (Vite does not support IE11)

---

## 📦 Data Model and Normalization

The frontend uses a unified Product shape and normalizes raw API responses to bridge legacy and new schema fields.

### Product Shape (post-normalization)
- meta: { category: string, subcategory?: string, collection?: string, tags?: string[] }
- measurement: string | { num: number, unit: 'ml'|'L'|'oz'|'g'|'kg'|'lb' }
- origin: 'local' | 'imported'
- ratings: [] (review objects)
- isFeatured?: boolean; featuredRank?: number

Category access pattern: prefer `product.meta?.category` falling back to legacy `product.category`.

### Utilities
Located in `src/types/product.ts`:
- `normalizeProduct(raw)`: Coerces legacy fields (category, string measurement) into unified shape.
- `parseMeasurementString(raw)`: Parses strings like `750ml`, `1L`, `12oz`.
- `formatMeasurement(value)`: Returns display string regardless of underlying shape.
- `getProductCategory(p)`: Safe category accessor.

Located in `src/utils/volume.ts`:
- `parseMeasurementToMl(input, category?)`: Converts measurement (string or object) to milliliters and derived shot counts.

### Where Normalization Happens
- ProductProvider and direct fetch boundaries (Shop, Admin pages, Product detail) invoke `normalizeProduct` before state usage.
- Cache keys bumped (e.g., `shop_products_v2`) to avoid stale legacy entries.

### Admin Workflow Notes
- Product Modal still accepts quick string entry for measurement ("750ml"); internally parsed to object.
- Filtering/components should rely on `getProductCategory` or `p.meta?.category || p.category`.

### Migration Strategy
- Backward compatibility retained while writes prefer new meta + object measurement.
- Avoid direct reads of `product.category` in new code; use helper or fallback expression.

### Future Enhancements
- Extend normalization to ensure consistent tags collections.
- Add validation for unsupported measurement units.

---

## 🐛 Troubleshooting

### Common Issues & Solutions

#### Issue: `Cannot find module @rollup/rollup-linux-x64-gnu`

**Cause:** npm attempting to install optional native Rollup bindings

**Solution:**
```powershell
cd drink-all
Remove-Item -Recurse -Force node_modules
Remove-Item -Force package-lock.json
npm install --no-optional
```

Or ensure `.npmrc` contains:
```
optional=false
```

#### Issue: API calls fail with CORS errors

**Cause:** Backend not configured to allow frontend origin

**Solution:**
- Ensure backend CORS allows `http://localhost:5173` (dev) and your Vercel domain (prod)
- Check `server.js` in backend for CORS configuration

#### Issue: Stripe Elements not loading

**Cause:** Stripe public key incorrect or not loaded

**Solution:**
- Verify Stripe public key in `CheckoutPage.tsx`
- Check browser console for errors
- Ensure `@stripe/stripe-js` is properly imported
- Test with Stripe test key: `pk_test_...`

#### Issue: Images not displaying

**Cause:** Cloudinary URLs invalid or blocked by CORS

**Solution:**
- Check Cloudinary URLs are valid (open in new tab)
- Verify image uploads completed successfully in backend
- Use browser DevTools Network tab to inspect image requests
- Check for mixed content warnings (HTTP images on HTTPS site)

#### Issue: Authentication not persisting after refresh

**Cause:** Tokens not stored in localStorage

**Solution:**
- Verify `localStorage.setItem('accessToken', token)` after login
- Check browser privacy settings (localStorage might be blocked)
- Use browser DevTools > Application > Local Storage to inspect

#### Issue: Cart not syncing across tabs

**Cause:** `storage` event listener not working

**Solution:**
- Verify `window.addEventListener('storage', handler)` in GlobalHeader
- Dispatch custom `storage` event after cart updates
- Test in two separate browser windows (not tabs in same window)

#### Issue: Admin pages not accessible

**Cause:** User role not admin or token expired

**Solution:**
- Check user role in JWT payload (decode at jwt.io)
- Manually set role in MongoDB to 'admin'
- Re-login to get new token with admin role

#### Issue: Framer Motion animations not working

**Cause:** AnimatePresence missing or key prop not set

**Solution:**
- Wrap animated components in `<AnimatePresence>`
- Ensure unique `key` prop for list items
- Check Framer Motion version compatibility

---

## 🆘 Support

For questions or issues:
- Check the [backend README](../backend/README.md) for API documentation
- Review environment variable setup in [main README](../README.md)
- Test with Stripe test cards (`4242 4242 4242 4242`)
- Use AfterShip sandbox for testing tracking

**Contact:**
- Email: drinkallwineandliquor@gmail.com
- GitHub: [@whenzer](https://github.com/whenzer)
- Repository Issues: [github.com/whenzer/Capstone_DRINKALL/issues](https://github.com/whenzer/Capstone_DRINKALL/issues)

---

## 📚 Resources

- [React Documentation](https://react.dev/)
- [TypeScript Docs](https://www.typescriptlang.org/docs/)
- [Vite Guide](https://vitejs.dev/guide/)
- [Framer Motion Docs](https://www.framer.com/motion/)
- [Stripe Elements](https://stripe.com/docs/stripe-js)
- [Chart.js Documentation](https://www.chartjs.org/docs/)
- [Tiptap Documentation](https://tiptap.dev/docs/)
- [Mantine UI](https://mantine.dev/)

---

## 🤝 Contributing

This is part of the DrinkAll capstone project. See the [main README](../README.md) for contribution guidelines.

**Coding Standards:**
- Follow existing code style (Prettier recommended)
- Write descriptive commit messages
- Add comments for complex logic
- Test changes locally before pushing
- Update documentation when adding features

---

**Part of DrinkAll E-Commerce Platform** | [Main README](../README.md) | [Backend README](../backend/README.md)

**Built with ❤️ using React, TypeScript, Vite, and modern web technologies**
