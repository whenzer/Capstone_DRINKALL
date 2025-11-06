# 🍷 DrinkAll Frontend# React + TypeScript + Vite



**Live Demo:** [drinkall.vercel.app](https://drinkall.vercel.app)  This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

**Backend API:** [backend-lively-resonance-7984.fly.dev](https://backend-lively-resonance-7984.fly.dev)

Currently, two official plugins are available:

The DrinkAll frontend is a luxury e-commerce web application built with React 18, TypeScript, and Vite. It features a premium glass-morphism design aesthetic, smooth animations, and comprehensive shopping functionality including product browsing, cart management, secure checkout with Stripe, and an admin dashboard.



---## React Compiler



## 📋 Table of ContentsThe React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).



- [Tech Stack](#-tech-stack)## Expanding the ESLint configuration

- [Features](#-features)

- [Getting Started](#-getting-started)If you are developing a production application, we recommend updating the configuration to enable type-aware lint rules:

- [Project Structure](#-project-structure)

- [Design System](#-design-system)```js

- [Key Pages & Components](#-key-pages--components)export default defineConfig([

- [State Management](#-state-management)  globalIgnores(['dist']),

- [API Integration](#-api-integration)  {

- [Deployment](#-deployment)    files: ['**/*.{ts,tsx}'],

- [Development Notes](#-development-notes)    extends: [

      // Other configs...

---

      // Remove tseslint.configs.recommended and replace with this

## 🛠 Tech Stack      tseslint.configs.recommendedTypeChecked,

      // Alternatively, use this for stricter rules

| Technology | Version | Purpose |      tseslint.configs.strictTypeChecked,

|------------|---------|---------|      // Optionally, add this for stylistic rules

| **React** | 18.3.1 | UI component library |      tseslint.configs.stylisticTypeChecked,

| **TypeScript** | 5.8.3 | Type-safe development |

| **Vite** | 7.1.7 | Fast build tool and dev server |      // Other configs...

| **React Router** | 7.9.4 | Client-side routing |    ],

| **Framer Motion** | 12.23.24 | Smooth animations and transitions |    languageOptions: {

| **Stripe.js** | 8.0.0 | Payment processing UI |      parserOptions: {

| **React Stripe Elements** | 5.2.0 | Stripe payment components |        project: ['./tsconfig.node.json', './tsconfig.app.json'],

| **Chart.js** | 4.4.0 | Sales analytics visualization |        tsconfigRootDir: import.meta.dirname,

| **React Chart.js 2** | 5.2.0 | React wrapper for Chart.js |      },

| **Mantine Core** | 8.3.5 | UI component library |      // other options...

| **Mantine Tiptap** | 8.3.5 | Rich text editor |    },

| **Tiptap** | 3.7.2+ | Extensible text editor framework |  },

| **DOMPurify** | 3.0.6 | XSS protection for HTML content |])

| **React Hot Toast** | 2.6.0 | User notifications |```

| **React Icons** | 5.5.0 | Icon library |

| **Tabler Icons** | 3.35.0 | Additional icon set |## Fixing native Rollup optional dependency errors

| **React Lazy Load Image** | 1.6.2 | Performance-optimized image loading |

| **zxcvbn** | 4.4.2 | Password strength validation |If you see an error like "Cannot find module @rollup/rollup-linux-x64-gnu" during `npm install` or when building on your machine or on Vercel, npm may have attempted to install optional native bindings for Rollup. A simple workaround is to disable optional dependencies for the client install.



---Recommended steps (PowerShell):



## ✨ Features```powershell

# from the project root (drink-all)

### Customer FeaturesRemove-Item -Recurse -Force node_modules

- **Product Catalog**: Browse products by category (beer, wine, spirits, non-alcoholic)Remove-Item -Force package-lock.json

- **Product Details**: Individual product pages with images, descriptions, and reviews# ensure .npmrc contains `optional=false` (this repo includes it)

- **Shopping Cart**: Add/remove items, adjust quantities, real-time price calculationnpm install

- **Secure Checkout**: Stripe payment integration with Cash on Delivery option```

- **User Authentication**: JWT-based login/register with email verification

- **Order History**: View past purchases with tracking and receiptsThis will skip optional native install attempts and avoid the rollup native module error. On CI (Vercel) you can also configure the build to run `npm ci` in a clean environment with the repository's `.npmrc` in place.

- **Product Reviews**: 5-star rating system (post-delivery only)You can also install [eslint-plugin-react-x](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-x) and [eslint-plugin-react-dom](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-dom) for React-specific lint rules:

- **Shipment Tracking**: Real-time AfterShip tracking integration

- **Blog**: Content management with rich text editor```js

- **Mini-Game**: Interactive game for user engagement// eslint.config.js

import reactX from 'eslint-plugin-react-x'

### Admin Featuresimport reactDom from 'eslint-plugin-react-dom'

- **Dashboard**: Sales analytics with Chart.js visualizations

- **Product Management**: Create, update, delete products with image uploadexport default defineConfig([

- **Background Removal**: AI-powered Cloudinary background removal  globalIgnores(['dist']),

- **Order Management**: Process and ship orders with status tracking  {

- **Featured Products**: Set and reorder homepage featured products    files: ['**/*.{ts,tsx}'],

- **Sales Reports**: Date-range filtering with transaction breakdowns    extends: [

- **Shipment Creation**: Direct AfterShip tracking creation      // Other configs...

      // Enable lint rules for React

### Design Features      reactX.configs['recommended-typescript'],

- **Glass Morphism**: Premium luxury aesthetic with backdrop blur      // Enable lint rules for React DOM

- **Golden Accents**: Metallic gold (#d4af37) theme throughout      reactDom.configs.recommended,

- **Smooth Animations**: Framer Motion entrance/exit effects    ],

- **Custom Scrollbars**: Gold-themed scrollbars    languageOptions: {

- **Responsive Design**: Mobile-first with 1024px breakpoint      parserOptions: {

- **Lazy Loading**: Optimized image loading for performance        project: ['./tsconfig.node.json', './tsconfig.app.json'],

        tsconfigRootDir: import.meta.dirname,

---      },

      // other options...

## 🚀 Getting Started    },

  },

### Prerequisites])

```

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
```

### Building for Production

```powershell
npm run build
# Outputs to dist/
```

### Preview Production Build

```powershell
npm run preview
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
│   │   └── MiniGame.tsx          # Interactive mini-game
│   │
│   ├── admin/                    # Admin panel (role-protected)
│   │   ├── AdminLayout.tsx       # Admin route wrapper
│   │   ├── AdminDashboard.tsx    # Analytics overview
│   │   ├── AdminProducts.tsx     # Product management table
│   │   ├── AdminOrders.tsx       # Order management table
│   │   ├── AdminOrderDetail.tsx  # Order details view
│   │   ├── ProductModal.tsx      # Product CRUD modal
│   │   ├── ShipModal.tsx         # Shipment creation modal
│   │   ├── SalesChart.tsx        # Chart.js integration
│   │   └── GlobalHeaderAdmin.tsx # Admin navigation
│   │
│   ├── components/               # Reusable components
│   │   ├── GlobalHeader.tsx      # Main navigation bar
│   │   ├── GlobalFooter.tsx      # Footer
│   │   ├── ProductModal.tsx      # Product quick view modal
│   │   ├── RatingModal.tsx       # Product review submission
│   │   ├── InfoModal.tsx         # General purpose modal
│   │   ├── SafeContent.tsx       # XSS-safe HTML renderer
│   │   ├── Skeleton.tsx          # Loading placeholders
│   │   └── BlogRichTextEditor.tsx # Tiptap rich text editor
│   │
│   ├── styles/                   # CSS modules & stylesheets
│   │   ├── landingPage.css       # Homepage styles
│   │   ├── shop.css              # Product/shop luxury styles
│   │   ├── cart.css              # Cart page styles
│   │   ├── checkout.css          # Checkout page styles
│   │   ├── purchases.css         # Order history styles
│   │   ├── blog.css              # Blog page styles
│   │   ├── miniGame.css          # Mini-game styles
│   │   ├── admin.css             # Admin panel base styles
│   │   ├── admin-dashboard.css   # Dashboard specific styles
│   │   ├── admin-products.css    # Product management styles
│   │   ├── admin-orders.css      # Order management styles
│   │   ├── animations.css        # Animation utilities
│   │   └── component-*.css       # Component-specific styles
│   │
│   ├── utils/                    # Helper functions
│   │   ├── api.ts                # API fetch wrappers
│   │   └── auth.ts               # Token management utilities
│   │
│   └── assets/                   # Static assets
│       └── images/               # Image files
│
├── public/                       # Static public assets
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

The entire UI follows a premium design language:

#### Color Palette
- **Primary Gold:** `#d4af37` (metallic gold for CTAs, accents, borders)
- **Glass Backgrounds:** `rgba(255, 255, 255, 0.05)` to `rgba(255, 255, 255, 0.15)`
- **Dark Overlays:** `rgba(0, 0, 0, 0.3)` to `rgba(0, 0, 0, 0.7)`
- **Text:** `#ffffff` (primary), `rgba(255, 255, 255, 0.8)` (secondary)

#### Effects
- **Backdrop Blur:** `backdrop-filter: blur(10px)` on glass containers
- **Box Shadows:** Multiple layered shadows for depth
- **Borders:** Semi-transparent white borders with golden accents
- **Gradients:** Subtle radial/linear gradients on backgrounds

#### Typography
- **Font Family:** System fonts with fallbacks
- **Headings:** Bold, uppercase for emphasis
- **Body:** Regular weight with adequate line-height

#### Animations (Framer Motion)
- **Page Transitions:** Fade in with slide effects
- **Hover States:** Scale and glow transformations
- **Entrance Effects:** Staggered animations for lists
- **Loading States:** Skeleton placeholders with shimmer

#### Custom Scrollbars
```css
::-webkit-scrollbar {
  width: 10px;
}
::-webkit-scrollbar-track {
  background: rgba(0, 0, 0, 0.3);
}
::-webkit-scrollbar-thumb {
  background: linear-gradient(180deg, #d4af37, #aa8929);
  border-radius: 5px;
}
```

#### Responsive Breakpoints
- **Mobile:** < 1024px (vertical stack, touch-optimized)
- **Desktop:** ≥ 1024px (grid layouts, hover effects)

---

## 📄 Key Pages & Components

### LandingPage
- Hero section with call-to-action
- Featured products carousel
- Category sections (beer, wine, spirits, non-alcoholic)
- About section
- Footer with links

### ShopPage
- Category filter buttons
- Product grid with lazy-loaded images
- Product cards with hover effects
- "View Details" triggers ProductModal
- Real-time cart badge updates

### ProductPage (`/product/:id`)
**Desktop Layout:**
- Large product image (left)
- Details panel (right): name, description, price, stock, add to cart
- Review section (bottom): vertical layout with golden star containers

**Mobile Layout:**
- Fixed glass header with back button
- Product image
- Details panel
- Reviews with vertical scroll

**Animations:** Framer Motion entrance effects, staggered review cards

### CartPage
- Itemized list with product images
- Quantity controls (increment/decrement)
- Remove item buttons
- Subtotal calculation
- Checkout button

### CheckoutPage
- **Stripe Elements:** Card input with validation
- **Region Selector:** Luzon/Visayas/Mindanao dropdown
- **Shipping Fee Display:** Auto-calculated based on region
- **Delivery Date Picker**
- **Payment Method Toggle:** Card vs Cash on Delivery
- **Age Verification:** Alert if user is under 18 and cart has alcohol

### PurchasesPage
- Order list with status badges
- Order details accordion
- Track shipment button (links to AfterShip)
- Receipt download (Stripe receipt URL)
- Rate product button (appears after delivery)

### AdminDashboard
- **Sales Chart:** Line graph with date range filter (Chart.js)
- **Stats Cards:** Total Sales, Total Orders, Average Order Value
- **Transaction Table:** All Stripe payments with metadata

### AdminProducts
- **Product Table:** Name, category, price, stock, actions
- **Create Button:** Opens ProductModal
- **Edit/Delete Actions:** Inline buttons
- **Featured Products:** Checkbox to set featured status
- **Background Removal:** AI-powered tool for product images

### AdminOrders
- **Order Table:** User info, items, total, status
- **Status Filter:** Dropdown to filter by order status
- **Actions:** Process, Ship, View Details
- **ShipModal:** Create AfterShip tracking

---

## 🔄 State Management

### Authentication
- **Access Token:** Stored in memory (component state)
- **Refresh Token:** Stored in `localStorage`
- **Auto-refresh:** Interceptor refreshes access token on 401 responses

### User Data
- Fetched via `/protected/dashboard` on protected routes
- Stored in component state or context
- Includes: user profile, role, cart, orders

### Cart
- Synced with backend user cart
- Updated via API calls (`/protected/add-to-cart`, `/protected/update-cart-item`)
- Badge count displayed in header

### Modals
- React state (`useState`) for open/close
- Props for data passing
- Conditional rendering

---

## 🔌 API Integration

### Base URL
- **Production:** `https://backend-lively-resonance-7984.fly.dev`
- **Local:** `http://localhost:3000`

### API Utility (`utils/api.ts`)

```typescript
// Example fetch with auth
const fetchWithAuth = async (endpoint: string, options?: RequestInit) => {
  const token = localStorage.getItem('accessToken');
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
      ...options?.headers,
    },
  });
  
  if (response.status === 401) {
    // Refresh token logic
    const newToken = await refreshAccessToken();
    // Retry request with new token
  }
  
  return response.json();
};
```

### Key Endpoints Used
- **Public:** `/landing/`, `/shop/products`, `/shop/products/:id`
- **Auth:** `/api/user/login`, `/api/user/register`, `/api/user/token`
- **Protected:** `/protected/add-to-cart`, `/protected/checkout`, `/protected/orders`
- **Admin:** `/api/admin/products`, `/api/admin/orders`, `/api/admin/sales/statistics`

### Image Handling
- **Products:** Base64 data URL → sent to backend → Cloudinary upload
- **Blog Posts:** Base64 featured image + content images → Cloudinary → URLs stored in DB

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
   - Import repository
   - **Root Directory:** `drink-all/`
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`

3. **Environment Variables:**
   - No env vars needed (API URL is hardcoded in code)
   - Ensure backend CORS allows Vercel domain

4. **Deploy:**
   - Auto-deploys on push to main branch

### Manual Build

```powershell
cd drink-all
npm run build
# Deploy dist/ folder to any static hosting (Netlify, Cloudflare Pages, etc.)
```

---

## 📝 Development Notes

### Common Issues & Solutions

**Issue:** `Cannot find module @rollup/rollup-linux-x64-gnu`  
**Solution:** Disable optional dependencies:
```powershell
Remove-Item -Recurse -Force node_modules
Remove-Item -Force package-lock.json
npm install --no-optional
```

**Issue:** API calls fail with CORS errors  
**Solution:** 
- Ensure backend CORS is configured for `http://localhost:5173`
- Check `API_BASE_URL` in code matches backend URL

**Issue:** Stripe Elements not loading  
**Solution:**
- Verify Stripe public key is correct
- Check network tab for blocked requests
- Ensure `@stripe/stripe-js` is properly imported

**Issue:** Images not displaying  
**Solution:**
- Check Cloudinary URLs are valid
- Verify image uploads completed successfully
- Use browser DevTools to inspect network requests

### TypeScript Configuration

The project uses strict TypeScript with:
- **Strict mode:** Enabled for type safety
- **No implicit any:** Prevents loose typing
- **Strict null checks:** Enforces null/undefined handling

### ESLint Configuration

React and TypeScript rules are configured in `eslint.config.js`:
- React Hooks rules
- React Refresh compatibility
- TypeScript type checking

### Performance Optimizations

- **Lazy Loading:** `react-lazy-load-image-component` for images
- **Code Splitting:** Can implement with `React.lazy()` for routes
- **Memoization:** Use `React.memo()` for expensive components
- **Debouncing:** Search inputs debounced to reduce API calls

### Security

- **XSS Protection:** DOMPurify sanitizes blog HTML content
- **JWT Expiry:** Access tokens expire in 15 minutes
- **Password Strength:** zxcvbn library validates passwords
- **Input Validation:** All form inputs validated client-side

### Future Enhancements

- [ ] Progressive Web App (PWA) support
- [ ] Offline mode with service workers
- [ ] Advanced search with Algolia
- [ ] Wishlist feature
- [ ] Product comparison
- [ ] Social sharing
- [ ] Live chat support
- [ ] Multi-language support (i18n)

---

## 🤝 Contributing

This is part of the DrinkAll capstone project. See the [main README](../README.md) for contribution guidelines.

---

## 📚 Resources

- [React Documentation](https://react.dev/)
- [TypeScript Docs](https://www.typescriptlang.org/docs/)
- [Vite Guide](https://vitejs.dev/guide/)
- [Framer Motion Docs](https://www.framer.com/motion/)
- [Stripe Elements](https://stripe.com/docs/stripe-js)
- [Chart.js Documentation](https://www.chartjs.org/docs/)

---

**Part of DrinkAll E-Commerce Platform** | [Main README](../README.md) | [Backend README](../backend/README.md)
