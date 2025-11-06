# 🍷 DrinkAll Frontend# 🍷 DrinkAll Frontend# React + TypeScript + Vite



**Live Demo:** [drinkall.vercel.app](https://drinkall.vercel.app)  

**Backend API:** [backend-lively-resonance-7984.fly.dev](https://backend-lively-resonance-7984.fly.dev)

**Live Demo:** [drinkall.vercel.app](https://drinkall.vercel.app)  This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

A luxury e-commerce frontend application built with React 18, TypeScript, and Vite. Features a premium glass-morphism design aesthetic, smooth Framer Motion animations, and comprehensive shopping functionality including product browsing, cart management, secure Stripe checkout, real-time order tracking, blog system with rich text editor, dynamic landing page builder, and a powerful admin dashboard.

**Backend API:** [backend-lively-resonance-7984.fly.dev](https://backend-lively-resonance-7984.fly.dev)

---

Currently, two official plugins are available:

## 📋 Table of Contents

The DrinkAll frontend is a luxury e-commerce web application built with React 18, TypeScript, and Vite. It features a premium glass-morphism design aesthetic, smooth animations, and comprehensive shopping functionality including product browsing, cart management, secure checkout with Stripe, and an admin dashboard.

- [Overview](#-overview)

- [Tech Stack](#-tech-stack)

- [Features](#-features)

- [Getting Started](#-getting-started)---## React Compiler

- [Project Structure](#-project-structure)

- [Design System](#-design-system)

- [Key Pages & Components](#-key-pages--components)

- [State Management](#-state-management)## 📋 Table of ContentsThe React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

- [API Integration](#-api-integration)

- [Deployment](#-deployment)

- [Development Notes](#-development-notes)

- [Troubleshooting](#-troubleshooting)- [Tech Stack](#-tech-stack)## Expanding the ESLint configuration



---- [Features](#-features)



## 🎯 Overview- [Getting Started](#-getting-started)If you are developing a production application, we recommend updating the configuration to enable type-aware lint rules:



DrinkAll's frontend is a sophisticated React single-page application that delivers a premium shopping experience for alcoholic and non-alcoholic beverages. The application features a luxury glass-morphism design language with golden accents (#d4af37), smooth animations powered by Framer Motion, and responsive layouts optimized for both desktop and mobile devices.- [Project Structure](#-project-structure)



### Key Highlights- [Design System](#-design-system)```js



- **Premium Design:** Glass-morphism UI with backdrop blur effects and metallic gold accents- [Key Pages & Components](#-key-pages--components)export default defineConfig([

- **Type Safety:** Built with TypeScript 5.8 with strict mode for robust code

- **Fast Development:** Vite 7 provides instant HMR and lightning-fast builds- [State Management](#-state-management)  globalIgnores(['dist']),

- **Smooth Animations:** Framer Motion for page transitions and entrance effects

- **Secure Payments:** Stripe Elements integration with PCI DSS compliance- [API Integration](#-api-integration)  {

- **Real-time Tracking:** AfterShip integration for shipment status updates

- **Rich Content:** Tiptap rich text editor for blog posts with image uploads- [Deployment](#-deployment)    files: ['**/*.{ts,tsx}'],

- **Admin Tools:** Comprehensive dashboard with Chart.js analytics and landing page builder

- **Legal Compliance:** Terms & Conditions, Privacy Policy, and FAQ modals- [Development Notes](#-development-notes)    extends: [



---      // Other configs...



## 🛠 Tech Stack---



| Technology | Version | Purpose |      // Remove tseslint.configs.recommended and replace with this

|------------|---------|---------|

| **React** | 18.3.1 | UI component library with hooks and context |## 🛠 Tech Stack      tseslint.configs.recommendedTypeChecked,

| **TypeScript** | 5.8.3 | Type-safe development with strict mode |

| **Vite** | 7.1.7 | Fast build tool and dev server with HMR |      // Alternatively, use this for stricter rules

| **React Router** | 7.9.4 | Client-side routing with nested routes |

| **Framer Motion** | 12.23.24 | Smooth animations and transitions || Technology | Version | Purpose |      tseslint.configs.strictTypeChecked,

| **Stripe.js** | 8.0.0 | Payment processing UI |

| **React Stripe Elements** | 5.2.0 | Stripe payment components ||------------|---------|---------|      // Optionally, add this for stylistic rules

| **Chart.js** | 4.4.0 | Sales analytics visualization |

| **React Chart.js 2** | 5.2.0 | React wrapper for Chart.js || **React** | 18.3.1 | UI component library |      tseslint.configs.stylisticTypeChecked,

| **Mantine Core** | 8.3.5 | UI component library |

| **Mantine Tiptap** | 8.3.5 | Rich text editor wrapper || **TypeScript** | 5.8.3 | Type-safe development |

| **Tiptap** | 3.7.2+ | Extensible text editor framework |

| **DOMPurify** | 3.0.6 | XSS protection for HTML content || **Vite** | 7.1.7 | Fast build tool and dev server |      // Other configs...

| **React Hot Toast** | 2.6.0 | User notifications |

| **React Icons** | 5.5.0 | Icon library (Feather, Material, etc.) || **React Router** | 7.9.4 | Client-side routing |    ],

| **Tabler Icons** | 3.35.0 | Additional icon set |

| **React Lazy Load Image** | 1.6.2 | Performance-optimized image loading || **Framer Motion** | 12.23.24 | Smooth animations and transitions |    languageOptions: {

| **zxcvbn** | 4.4.2 | Password strength validation |

| **Stripe.js** | 8.0.0 | Payment processing UI |      parserOptions: {

---

| **React Stripe Elements** | 5.2.0 | Stripe payment components |        project: ['./tsconfig.node.json', './tsconfig.app.json'],

## ✨ Features

| **Chart.js** | 4.4.0 | Sales analytics visualization |        tsconfigRootDir: import.meta.dirname,

### Customer Features

| **React Chart.js 2** | 5.2.0 | React wrapper for Chart.js |      },

- **Product Catalog:** Browse products by category (beer, wine, spirits, non-alcoholic)

- **Product Details:** Individual product pages with images, descriptions, ratings, and reviews| **Mantine Core** | 8.3.5 | UI component library |      // other options...

- **Shopping Cart:** Add/remove items, adjust quantities, real-time price calculation

- **Secure Checkout:** Stripe payment integration with Cash on Delivery option| **Mantine Tiptap** | 8.3.5 | Rich text editor |    },

- **User Authentication:** JWT-based login/register with email verification (24h expiry)

- **Order History:** View past purchases with tracking links and Stripe receipts| **Tiptap** | 3.7.2+ | Extensible text editor framework |  },

- **Product Reviews:** 5-star rating system with written reviews (post-delivery only)

- **Shipment Tracking:** Real-time AfterShip tracking in purchases dashboard| **DOMPurify** | 3.0.6 | XSS protection for HTML content |])

- **Blog System:** View, create, like/dislike, and comment on blog posts

  - Rich text editor with image uploads| **React Hot Toast** | 2.6.0 | User notifications |```

  - Recipe posts with ingredient lists

  - Product review posts| **React Icons** | 5.5.0 | Icon library |

  - Social engagement (likes, dislikes, comments)

- **Mini-Game:** Interactive browser-based game for customer engagement| **Tabler Icons** | 3.35.0 | Additional icon set |## Fixing native Rollup optional dependency errors

- **Legal Modals:** Terms & Conditions (850+ lines), Privacy Policy (470+ lines), FAQ (26 questions)

- **Responsive Design:** Mobile-optimized with glass-morphism UI| **React Lazy Load Image** | 1.6.2 | Performance-optimized image loading |



### Admin Features| **zxcvbn** | 4.4.2 | Password strength validation |If you see an error like "Cannot find module @rollup/rollup-linux-x64-gnu" during `npm install` or when building on your machine or on Vercel, npm may have attempted to install optional native bindings for Rollup. A simple workaround is to disable optional dependencies for the client install.



- **Dashboard Analytics:**

  - Sales statistics with Chart.js line graph

  - Date range filtering for transaction analysis---Recommended steps (PowerShell):

  - Total Sales, Order Count, Average Order Value metrics

  - Transaction table with Stripe metadata

- **Product Management:**

  - Full CRUD operations with Cloudinary image hosting## ✨ Features```powershell

  - AI-powered background removal for product photos

  - Featured products system with custom ordering# from the project root (drink-all)

  - Category management and stock tracking

  - Inline editing with modal forms### Customer FeaturesRemove-Item -Recurse -Force node_modules

- **Order Management:**

  - View all orders with advanced filtering- **Product Catalog**: Browse products by category (beer, wine, spirits, non-alcoholic)Remove-Item -Force package-lock.json

  - Process orders (Pending → Processing → Shipped)

  - Create AfterShip tracking directly from admin panel- **Product Details**: Individual product pages with images, descriptions, and reviews# ensure .npmrc contains `optional=false` (this repo includes it)

  - Order detail view with customer info

  - Re-evaluate orders to recalculate totals- **Shopping Cart**: Add/remove items, adjust quantities, real-time price calculationnpm install

- **Landing Page Builder:**

  - Drag-and-drop interface for section management- **Secure Checkout**: Stripe payment integration with Cash on Delivery option```

  - 15+ pre-built components (Hero, Gallery, Testimonials, etc.)

  - Live preview with real-time changes- **User Authentication**: JWT-based login/register with email verification

  - Advanced styling controls (backgrounds, shadows, filters)

  - Animation system with triggers and delays- **Order History**: View past purchases with tracking and receiptsThis will skip optional native install attempts and avoid the rollup native module error. On CI (Vercel) you can also configure the build to run `npm ci` in a clean environment with the repository's `.npmrc` in place.

  - Layout controls (flex, grid, absolute positioning)

- **Blog Management:**- **Product Reviews**: 5-star rating system (post-delivery only)You can also install [eslint-plugin-react-x](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-x) and [eslint-plugin-react-dom](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-dom) for React-specific lint rules:

  - View all blogs with user attribution

  - Delete inappropriate content- **Shipment Tracking**: Real-time AfterShip tracking integration

  - Monitor comments and engagement

- **Blog**: Content management with rich text editor```js

### Design Features

- **Mini-Game**: Interactive game for user engagement// eslint.config.js

- **Glass Morphism:** Premium luxury aesthetic with backdrop blur

- **Golden Accents:** Metallic gold (#d4af37) theme throughoutimport reactX from 'eslint-plugin-react-x'

- **Smooth Animations:** Framer Motion entrance/exit effects

- **Custom Scrollbars:** Gold-themed scrollbars### Admin Featuresimport reactDom from 'eslint-plugin-react-dom'

- **Custom Checkbox:** Premium checkbox design for Terms acceptance

- **Responsive Design:** Mobile-first with 1024px breakpoint- **Dashboard**: Sales analytics with Chart.js visualizations

- **Lazy Loading:** Optimized image loading for performance

- **Product Management**: Create, update, delete products with image uploadexport default defineConfig([

---

- **Background Removal**: AI-powered Cloudinary background removal  globalIgnores(['dist']),

## 🚀 Getting Started

- **Order Management**: Process and ship orders with status tracking  {

### Prerequisites

- **Featured Products**: Set and reorder homepage featured products    files: ['**/*.{ts,tsx}'],

- **Node.js** v18+ ([Download](https://nodejs.org/))

- **npm** v9+ (comes with Node.js)- **Sales Reports**: Date-range filtering with transaction breakdowns    extends: [

- Running backend server (see [backend README](../backend/README.md))

- **Shipment Creation**: Direct AfterShip tracking creation      // Other configs...

### Installation

      // Enable lint rules for React

```powershell

# Navigate to frontend directory### Design Features      reactX.configs['recommended-typescript'],

cd drink-all

- **Glass Morphism**: Premium luxury aesthetic with backdrop blur      // Enable lint rules for React DOM

# Install dependencies

npm install- **Golden Accents**: Metallic gold (#d4af37) theme throughout      reactDom.configs.recommended,

```

- **Smooth Animations**: Framer Motion entrance/exit effects    ],

### Running Development Server

- **Custom Scrollbars**: Gold-themed scrollbars    languageOptions: {

```powershell

npm run dev- **Responsive Design**: Mobile-first with 1024px breakpoint      parserOptions: {

# Runs on http://localhost:5173

# Vite HMR provides instant updates- **Lazy Loading**: Optimized image loading for performance        project: ['./tsconfig.node.json', './tsconfig.app.json'],

```

        tsconfigRootDir: import.meta.dirname,

### Building for Production

---      },

```powershell

npm run build      // other options...

# Outputs to dist/

# TypeScript compilation + Vite bundling## 🚀 Getting Started    },

```

  },

### Preview Production Build

### Prerequisites])

```powershell

npm run preview```

# Preview production build locally

```- **Node.js** v18+ ([Download](https://nodejs.org/))

- **npm** v9+ (comes with Node.js)

---- Running backend server (see [backend README](../backend/README.md))



## 📁 Project Structure### Installation



``````powershell

drink-all/# Navigate to frontend directory

├── src/cd drink-all

│   ├── main.tsx                  # React entry point

│   ├── App.tsx                   # Route configuration# Install dependencies

│   ├── App.css                   # Global app stylesnpm install

│   ├── index.css                 # Base CSS and resets```

│   │

│   ├── pages/                    # Main application pages### Running Development Server

│   │   ├── LandingPage.tsx       # Homepage with featured products

│   │   ├── ShopPage.tsx          # Product catalog with filters```powershell

│   │   ├── ProductPage.tsx       # Individual product view (/product/:id)npm run dev

│   │   ├── CartPage.tsx          # Shopping cart# Runs on http://localhost:5173

│   │   ├── CheckoutPage.tsx      # Payment & shipping form```

│   │   ├── ThankYouPage.tsx      # Order confirmation

│   │   ├── PurchasesPage.tsx     # Order history with tracking### Building for Production

│   │   ├── BlogPage.tsx          # Blog posts with rich editor

│   │   ├── MiniGame.tsx          # Interactive mini-game```powershell

│   │   └── TermsPage.tsx         # Standalone Terms & Conditionsnpm run build

│   │# Outputs to dist/

│   ├── admin/                    # Admin panel (role-protected)```

│   │   ├── AdminLayout.tsx       # Admin route wrapper

│   │   ├── AdminDashboard.tsx    # Analytics overview### Preview Production Build

│   │   ├── AdminProducts.tsx     # Product management table

│   │   ├── AdminOrders.tsx       # Order management table```powershell

│   │   ├── AdminOrderDetail.tsx  # Order details viewnpm run preview

│   │   ├── AdminLanding.tsx      # Landing page builder```

│   │   ├── ProductModal.tsx      # Product CRUD modal

│   │   ├── ShipModal.tsx         # Shipment creation modal---

│   │   ├── SalesChart.tsx        # Chart.js integration

│   │   ├── GlobalHeaderAdmin.tsx # Admin navigation## 📁 Project Structure

│   │   └── components/           # Landing page builder components

│   │       ├── ComponentChooser.tsx   # Component selection modal```

│   │       ├── DynamicComponent.tsx   # Component rendererdrink-all/

│   │       ├── SectionEditor.tsx      # Section properties editor├── src/

│   │       ├── GenericEditor.tsx      # Component properties panel│   ├── main.tsx                  # React entry point

│   │       ├── QuickEditor.tsx        # Inline component editor│   ├── App.tsx                   # Route configuration

│   │       ├── TemplateChooser.tsx    # Section templates│   ├── App.css                   # Global app styles

│   │       ├── WineShopTemplates.tsx  # Pre-built templates│   ├── index.css                 # Base CSS and resets

│   │       ├── ColorWithAlpha.tsx     # Color picker with opacity│   │

│   │       └── registry/              # Component type registry│   ├── pages/                    # Main application pages

│   │           └── registry.tsx       # All component definitions│   │   ├── LandingPage.tsx       # Homepage with featured products

│   ││   │   ├── ShopPage.tsx          # Product catalog with filters

│   ├── components/               # Reusable UI components│   │   ├── ProductPage.tsx       # Individual product view (/product/:id)

│   │   ├── GlobalHeader.tsx      # Main navigation bar│   │   ├── CartPage.tsx          # Shopping cart

│   │   ├── GlobalFooter.tsx      # Footer with links│   │   ├── CheckoutPage.tsx      # Payment & shipping form

│   │   ├── ProductModal.tsx      # Product quick view modal│   │   ├── ThankYouPage.tsx      # Order confirmation

│   │   ├── RatingModal.tsx       # Product review submission│   │   ├── PurchasesPage.tsx     # Order history with tracking

│   │   ├── InfoModal.tsx         # General purpose modal│   │   ├── BlogPage.tsx          # Blog posts with rich editor

│   │   ├── TermsModal.tsx        # Terms & Conditions modal (850+ lines)│   │   └── MiniGame.tsx          # Interactive mini-game

│   │   ├── PrivacyModal.tsx      # Privacy Policy modal (470+ lines)│   │

│   │   ├── FAQModal.tsx          # FAQ accordion modal (26 questions)│   ├── admin/                    # Admin panel (role-protected)

│   │   ├── BlogRichTextEditor.tsx # Tiptap rich text editor│   │   ├── AdminLayout.tsx       # Admin route wrapper

│   │   ├── SafeContent.tsx       # DOMPurify wrapper for safe HTML│   │   ├── AdminDashboard.tsx    # Analytics overview

│   │   ├── Skeleton.tsx          # Loading skeleton screens│   │   ├── AdminProducts.tsx     # Product management table

│   │   └── components.css        # Component-specific styles│   │   ├── AdminOrders.tsx       # Order management table

│   ││   │   ├── AdminOrderDetail.tsx  # Order details view

│   ├── styles/                   # Page-specific stylesheets│   │   ├── ProductModal.tsx      # Product CRUD modal

│   │   ├── landingPage.css       # Hero, featured products, animations│   │   ├── ShipModal.tsx         # Shipment creation modal

│   │   ├── shop.css              # Product grid, filters, glass-morphism│   │   ├── SalesChart.tsx        # Chart.js integration

│   │   ├── cart.css              # Cart table, summary panel│   │   └── GlobalHeaderAdmin.tsx # Admin navigation

│   │   ├── checkout.css          # Stripe Elements, form layout│   │

│   │   ├── purchases.css         # Order cards, tracking badges│   ├── components/               # Reusable components

│   │   ├── blog.css              # Blog feed, post cards, comments│   │   ├── GlobalHeader.tsx      # Main navigation bar

│   │   ├── miniGame.css          # Game canvas & controls│   │   ├── GlobalFooter.tsx      # Footer

│   │   ├── admin.css             # Admin layout & base styles│   │   ├── ProductModal.tsx      # Product quick view modal

│   │   ├── admin-dashboard.css   # Dashboard grid & charts│   │   ├── RatingModal.tsx       # Product review submission

│   │   ├── admin-orders.css      # Order table & modals│   │   ├── InfoModal.tsx         # General purpose modal

│   │   ├── admin-products.css    # Product table & forms│   │   ├── SafeContent.tsx       # XSS-safe HTML renderer

│   │   ├── admin-controls.css    # Landing page builder UI│   │   ├── Skeleton.tsx          # Loading placeholders

│   │   ├── dynamic-section.css   # Rendered section styles│   │   └── BlogRichTextEditor.tsx # Tiptap rich text editor

│   │   ├── component-editors.css # Editor panel styles│   │

│   │   ├── ProductForm.css       # Product modal form│   ├── styles/                   # CSS modules & stylesheets

│   │   ├── terms-modal.css       # Legal modals (Terms, Privacy, FAQ)│   │   ├── landingPage.css       # Homepage styles

│   │   └── animations.css        # Framer Motion keyframes│   │   ├── shop.css              # Product/shop luxury styles

│   ││   │   ├── cart.css              # Cart page styles

│   ├── utils/                    # Helper functions & utilities│   │   ├── checkout.css          # Checkout page styles

│   │   ├── apiService.ts         # Fetch wrapper with auto token refresh│   │   ├── purchases.css         # Order history styles

│   │   ├── cartContext.tsx       # React Context for cart state│   │   ├── blog.css              # Blog page styles

│   │   └── ProtectedLayout.tsx   # Higher-order component for auth│   │   ├── miniGame.css          # Mini-game styles

│   ││   │   ├── admin.css             # Admin panel base styles

│   └── assets/│   │   ├── admin-dashboard.css   # Dashboard specific styles

│       └── images/│   │   ├── admin-products.css    # Product management styles

│           └── Drink-all-Yellow.png  # Logo│   │   ├── admin-orders.css      # Order management styles

││   │   ├── animations.css        # Animation utilities

├── public/                       # Static assets (served at root)│   │   └── component-*.css       # Component-specific styles

├── index.html                    # Entry HTML│   │

├── vite.config.ts                # Vite configuration│   ├── utils/                    # Helper functions

├── tsconfig.json                 # TypeScript config│   │   ├── api.ts                # API fetch wrappers

├── tsconfig.app.json             # App-specific TS config│   │   └── auth.ts               # Token management utilities

├── tsconfig.node.json            # Node-specific TS config│   │

├── eslint.config.js              # ESLint configuration│   └── assets/                   # Static assets

├── vercel.json                   # Vercel deployment config│       └── images/               # Image files

├── package.json                  # Dependencies and scripts│

└── README.md                     # This file├── public/                       # Static public assets

```├── index.html                    # Entry HTML

├── vite.config.ts                # Vite configuration

---├── tsconfig.json                 # TypeScript config

├── tsconfig.app.json             # App-specific TS config

## 🎨 Design System├── tsconfig.node.json            # Node-specific TS config

├── eslint.config.js              # ESLint configuration

### Luxury Glass Morphism Aesthetic├── vercel.json                   # Vercel deployment config

├── package.json                  # Dependencies and scripts

The entire UI follows a premium design language inspired by luxury brands with a modern twist.└── README.md                     # This file

```

#### Color Palette

---

- **Primary Gold:** `#d4af37` (metallic gold for CTAs, accents, borders)

- **Darker Gold:** `#b8941f` (hover states, gradients)## 🎨 Design System

- **Glass Backgrounds:** `rgba(255, 255, 255, 0.05)` to `rgba(255, 255, 255, 0.15)`

- **Dark Overlays:** `rgba(0, 0, 0, 0.3)` to `rgba(0, 0, 0, 0.7)`### Luxury Glass Morphism Aesthetic

- **Text Primary:** `#ffffff` (white)

- **Text Secondary:** `rgba(255, 255, 255, 0.8)` (slightly transparent white)The entire UI follows a premium design language:

- **Text Tertiary:** `rgba(255, 255, 255, 0.6)` (more transparent for hints)

#### Color Palette

#### Effects- **Primary Gold:** `#d4af37` (metallic gold for CTAs, accents, borders)

- **Glass Backgrounds:** `rgba(255, 255, 255, 0.05)` to `rgba(255, 255, 255, 0.15)`

- **Backdrop Blur:** `backdrop-filter: blur(10px)` on glass containers- **Dark Overlays:** `rgba(0, 0, 0, 0.3)` to `rgba(0, 0, 0, 0.7)`

- **Box Shadows:** Multiple layered shadows for depth- **Text:** `#ffffff` (primary), `rgba(255, 255, 255, 0.8)` (secondary)

  ```css

  box-shadow: #### Effects

    0 8px 32px rgba(0, 0, 0, 0.3),- **Backdrop Blur:** `backdrop-filter: blur(10px)` on glass containers

    0 4px 16px rgba(212, 175, 55, 0.1);- **Box Shadows:** Multiple layered shadows for depth

  ```- **Borders:** Semi-transparent white borders with golden accents

- **Borders:** Semi-transparent white borders with golden accents- **Gradients:** Subtle radial/linear gradients on backgrounds

  ```css

  border: 1px solid rgba(255, 255, 255, 0.1);#### Typography

  border-bottom: 2px solid rgba(212, 175, 55, 0.3);- **Font Family:** System fonts with fallbacks

  ```- **Headings:** Bold, uppercase for emphasis

- **Gradients:** Subtle radial/linear gradients on backgrounds- **Body:** Regular weight with adequate line-height

  ```css

  background: linear-gradient(135deg, rgba(212,175,55,0.1), transparent);#### Animations (Framer Motion)

  ```- **Page Transitions:** Fade in with slide effects

- **Hover States:** Scale and glow transformations

#### Typography- **Entrance Effects:** Staggered animations for lists

- **Loading States:** Skeleton placeholders with shimmer

- **Font Family:** System fonts with fallbacks

  ```css#### Custom Scrollbars

  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Oxygen', 'Ubuntu', 'Cantarell', 'Fira Sans', 'Droid Sans', 'Helvetica Neue', sans-serif;```css

  ```::-webkit-scrollbar {

- **Headings:** Bold, uppercase for emphasis  width: 10px;

- **Body:** Regular weight with adequate line-height (1.6-1.8)}

- **Size Scale:** 14px (small), 16px (body), 18px (large), 24px (headings)::-webkit-scrollbar-track {

  background: rgba(0, 0, 0, 0.3);

#### Animations (Framer Motion)}

::-webkit-scrollbar-thumb {

- **Page Transitions:** Fade in with slide effects  background: linear-gradient(180deg, #d4af37, #aa8929);

  ```tsx  border-radius: 5px;

  initial={{ opacity: 0, y: 20 }}}

  animate={{ opacity: 1, y: 0 }}```

  exit={{ opacity: 0, y: -20 }}

  ```#### Responsive Breakpoints

- **Hover States:** Scale and glow transformations- **Mobile:** < 1024px (vertical stack, touch-optimized)

  ```css- **Desktop:** ≥ 1024px (grid layouts, hover effects)

  transform: scale(1.02);

  box-shadow: 0 0 20px rgba(212, 175, 55, 0.4);---

  ```

- **Entrance Effects:** Staggered animations for lists## 📄 Key Pages & Components

- **Loading States:** Skeleton placeholders with shimmer animation

### LandingPage

#### Custom Scrollbars- Hero section with call-to-action

- Featured products carousel

```css- Category sections (beer, wine, spirits, non-alcoholic)

::-webkit-scrollbar {- About section

  width: 10px;- Footer with links

}

::-webkit-scrollbar-track {### ShopPage

  background: rgba(0, 0, 0, 0.3);- Category filter buttons

  border-radius: 5px;- Product grid with lazy-loaded images

}- Product cards with hover effects

::-webkit-scrollbar-thumb {- "View Details" triggers ProductModal

  background: linear-gradient(180deg, #d4af37, #aa8929);- Real-time cart badge updates

  border-radius: 5px;

}### ProductPage (`/product/:id`)

::-webkit-scrollbar-thumb:hover {**Desktop Layout:**

  background: linear-gradient(180deg, #e5c158, #b8941f);- Large product image (left)

}- Details panel (right): name, description, price, stock, add to cart

```- Review section (bottom): vertical layout with golden star containers



#### Responsive Breakpoints**Mobile Layout:**

- Fixed glass header with back button

- **Mobile:** < 1024px (vertical stack, touch-optimized, larger buttons)- Product image

- **Desktop:** ≥ 1024px (grid layouts, hover effects, sidebars)- Details panel

- Reviews with vertical scroll

---

**Animations:** Framer Motion entrance effects, staggered review cards

## 📄 Key Pages & Components

### CartPage

### LandingPage (`/`)- Itemized list with product images

- Quantity controls (increment/decrement)

**Features:**- Remove item buttons

- Hero section with animated call-to-action- Subtotal calculation

- Featured products carousel with horizontal scroll- Checkout button

- Category sections (beer, wine, spirits, non-alcoholic)

- About section### CheckoutPage

- Footer with legal links and contact info- **Stripe Elements:** Card input with validation

- **Region Selector:** Luzon/Visayas/Mindanao dropdown

**Animations:**- **Shipping Fee Display:** Auto-calculated based on region

- Hero text fades in from bottom- **Delivery Date Picker**

- Products slide in with stagger effect- **Payment Method Toggle:** Card vs Cash on Delivery

- Parallax scrolling on background- **Age Verification:** Alert if user is under 18 and cart has alcohol



### ShopPage (`/shop`)### PurchasesPage

- Order list with status badges

**Features:**- Order details accordion

- Category filter buttons (All, Beer, Wine, Spirits, Non-Alcoholic)- Track shipment button (links to AfterShip)

- Product grid with lazy-loaded images- Receipt download (Stripe receipt URL)

- Product cards with hover effects (lift and glow)- Rate product button (appears after delivery)

- "View Details" triggers ProductModal

- Real-time cart badge updates### AdminDashboard

- **Sales Chart:** Line graph with date range filter (Chart.js)

**Layout:**- **Stats Cards:** Total Sales, Total Orders, Average Order Value

- Grid: 4 columns on desktop, 2 on tablet, 1 on mobile- **Transaction Table:** All Stripe payments with metadata

- Glass-morphism product cards

- Golden borders on hover### AdminProducts

- **Product Table:** Name, category, price, stock, actions

### ProductPage (`/product/:id`)- **Create Button:** Opens ProductModal

- **Edit/Delete Actions:** Inline buttons

**Desktop Layout:**- **Featured Products:** Checkbox to set featured status

- Large product image (left side, 50%)- **Background Removal:** AI-powered tool for product images

- Details panel (right side, 50%): name, description, price, stock, add to cart

- Review section (bottom): vertical layout with golden star containers### AdminOrders

- **Order Table:** User info, items, total, status

**Mobile Layout:**- **Status Filter:** Dropdown to filter by order status

- Fixed glass header with back button- **Actions:** Process, Ship, View Details

- Product image (full width)- **ShipModal:** Create AfterShip tracking

- Details panel (stacked)

- Reviews with vertical scroll---



**Animations:**## 🔄 State Management

- Framer Motion entrance effects

- Staggered review cards### Authentication

- Star rating hover effects- **Access Token:** Stored in memory (component state)

- **Refresh Token:** Stored in `localStorage`

### CartPage (`/cart`)- **Auto-refresh:** Interceptor refreshes access token on 401 responses



**Features:**### User Data

- Itemized list with product images- Fetched via `/protected/dashboard` on protected routes

- Quantity controls (increment/decrement buttons)- Stored in component state or context

- Remove item buttons (trash icon)- Includes: user profile, role, cart, orders

- Subtotal calculation

- Checkout button (golden, prominent)### Cart

- Synced with backend user cart

**Edge Cases:**- Updated via API calls (`/protected/add-to-cart`, `/protected/update-cart-item`)

- Empty cart state with "Continue Shopping" CTA- Badge count displayed in header

- Stock validation (disable checkout if out of stock)

### Modals

### CheckoutPage (`/checkout`)- React state (`useState`) for open/close

- Props for data passing

**Features:**- Conditional rendering

- **Stripe Elements:** Card input with real-time validation

- **Region Selector:** Dropdown (Luzon/Visayas/Mindanao)---

- **Shipping Fee Display:** Auto-calculated based on region

- **Delivery Date Picker:** Future dates only## 🔌 API Integration

- **Payment Method Toggle:** Card vs Cash on Delivery

- **Age Verification:** Alert if user is under 18 and cart has alcohol### Base URL

- **Production:** `https://backend-lively-resonance-7984.fly.dev`

**Security:**- **Local:** `http://localhost:3000`

- Stripe handles card tokenization (PCI DSS compliant)

- No card data stored on frontend### API Utility (`utils/api.ts`)



### PurchasesPage (`/purchases`)```typescript

// Example fetch with auth

**Features:**const fetchWithAuth = async (endpoint: string, options?: RequestInit) => {

- Order list with status badges (color-coded)  const token = localStorage.getItem('accessToken');

- Order details accordion (expand/collapse)  const response = await fetch(`${API_BASE_URL}${endpoint}`, {

- Track shipment button (links to AfterShip data)    ...options,

- Receipt download (Stripe receipt URL)    headers: {

- Rate product button (appears after delivery, one-time only)      'Content-Type': 'application/json',

      'Authorization': `Bearer ${token}`,

**Status Colors:**      ...options?.headers,

- Pending: Yellow    },

- Paid: Blue  });

- Processing: Purple  

- Shipped: Teal  if (response.status === 401) {

- Delivered: Green    // Refresh token logic

- Cancelled: Red    const newToken = await refreshAccessToken();

    // Retry request with new token

### BlogPage (`/blogs`)  }

  

**Features:**  return response.json();

- Blog post feed with featured images};

- Filter by post type (Review, Recipe, Other)```

- Create post button (authenticated users only)

- Rich text editor modal (Tiptap)### Key Endpoints Used

- Like/dislike buttons with counts- **Public:** `/landing/`, `/shop/products`, `/shop/products/:id`

- Comment section with nested replies- **Auth:** `/api/user/login`, `/api/user/register`, `/api/user/token`

- **Protected:** `/protected/add-to-cart`, `/protected/checkout`, `/protected/orders`

**Editor Features:**- **Admin:** `/api/admin/products`, `/api/admin/orders`, `/api/admin/sales/statistics`

- Text formatting (bold, italic, underline, strikethrough)

- Headings (H1-H6)### Image Handling

- Lists (ordered, unordered)- **Products:** Base64 data URL → sent to backend → Cloudinary upload

- Links- **Blog Posts:** Base64 featured image + content images → Cloudinary → URLs stored in DB

- Text alignment

- Text color---

- Image uploads (Cloudinary)

## 🚢 Deployment

### AdminDashboard (`/admin`)

### Vercel (Recommended)

**Features:**

- **Sales Chart:** Line graph with date range filter (Chart.js)1. **Push to GitHub:**

  - X-axis: Dates   ```powershell

  - Y-axis: Sales amount (₱)   git add .

  - Hover tooltips with exact values   git commit -m "Deploy frontend"

- **Stats Cards:** Total Sales, Total Orders, Average Order Value   git push origin main

- **Transaction Table:** All Stripe payments with metadata   ```

  - Columns: Date, Amount, Status, Customer, Receipt

  - Pagination (future enhancement)2. **Import to Vercel:**

   - Go to [vercel.com](https://vercel.com)

**Analytics:**   - Import repository

- Date range selector (start date to end date)   - **Root Directory:** `drink-all/`

- Filter by payment status (succeeded, failed, refunded)   - **Build Command:** `npm run build`

- Export to CSV (future enhancement)   - **Output Directory:** `dist`



### AdminProducts (`/admin/products`)3. **Environment Variables:**

   - No env vars needed (API URL is hardcoded in code)

**Features:**   - Ensure backend CORS allows Vercel domain

- **Product Table:** Name, category, price, stock, rating, actions

- **Create Button:** Opens ProductModal (create mode)4. **Deploy:**

- **Edit/Delete Actions:** Inline buttons for each product   - Auto-deploys on push to main branch

- **Featured Products:** Star button to toggle featured status

- **Background Removal:** AI-powered tool for product images (Cloudinary)### Manual Build



**Product Modal:**```powershell

- Name, description (textarea)cd drink-all

- Category dropdown (beer, wine, spirits, non-alcoholic)npm run build

- Price (number input, ₱)# Deploy dist/ folder to any static hosting (Netlify, Cloudflare Pages, etc.)

- Stock (number input)```

- Measurement (text input, e.g., "750ml")

- Origin (local/imported radio buttons)---

- Image upload (drag-drop or click)

- Featured checkbox## 📝 Development Notes

- Cancel/Save buttons (fixed footer)

### Common Issues & Solutions

### AdminOrders (`/admin/orders`)

**Issue:** `Cannot find module @rollup/rollup-linux-x64-gnu`  

**Features:****Solution:** Disable optional dependencies:

- **Order Table:** User info, items, total, status, actions```powershell

- **Status Filter:** Dropdown to filter by order statusRemove-Item -Recurse -Force node_modules

- **Actions:**Remove-Item -Force package-lock.json

  - Process (Pending/Paid → Processing)npm install --no-optional

  - Ship (Processing → Shipped, opens ShipModal)```

  - View Details (navigate to `/admin/orders/:id`)

- **ShipModal:** Create AfterShip tracking**Issue:** API calls fail with CORS errors  

  - Courier selection (JT Express, Ninja Van, LBC, etc.)**Solution:** 

  - Tracking number input- Ensure backend CORS is configured for `http://localhost:5173`

  - Submit button- Check `API_BASE_URL` in code matches backend URL



**Order Detail Page:****Issue:** Stripe Elements not loading  

- Customer information (name, email, phone, address)**Solution:**

- Order items with product details- Verify Stripe public key is correct

- Payment information (method, status, intent ID)- Check network tab for blocked requests

- Shipping information (address, region, fee, tracking)- Ensure `@stripe/stripe-js` is properly imported

- Status timeline (visual progress)

**Issue:** Images not displaying  

### AdminLanding (`/admin/landing`)**Solution:**

- Check Cloudinary URLs are valid

**Landing Page Builder:**- Verify image uploads completed successfully

- **Section List:** Sidebar showing all sections- Use browser DevTools to inspect network requests

- **Live Preview:** Center panel with real-time updates

- **Section Editor:** Properties panel on right### TypeScript Configuration

  - Background (color, image, gradient)

  - Layout (flex, grid, absolute)The project uses strict TypeScript with:

  - Spacing (margin, padding)- **Strict mode:** Enabled for type safety

  - Effects (shadow, blur, border radius)- **No implicit any:** Prevents loose typing

  - Animation (type, trigger, duration)- **Strict null checks:** Enforces null/undefined handling

- **Component Chooser:** Modal with 15+ component types

  - Hero, Gallery, Testimonial, Contact Form, etc.### ESLint Configuration

- **Component Editor:** Inline editing for component properties

- **Save Button:** Persists changes to backendReact and TypeScript rules are configured in `eslint.config.js`:

- React Hooks rules

---- React Refresh compatibility

- TypeScript type checking

## 🔄 State Management

### Performance Optimizations

### Authentication

- **Lazy Loading:** `react-lazy-load-image-component` for images

- **Access Token:** Stored in memory (component state) - 15 minute expiry- **Code Splitting:** Can implement with `React.lazy()` for routes

- **Refresh Token:** Stored in `localStorage` - 7 day expiry- **Memoization:** Use `React.memo()` for expensive components

- **Auto-refresh:** Interceptor refreshes access token on 401 responses- **Debouncing:** Search inputs debounced to reduce API calls

- **Logout:** Clears localStorage and redirects to home

### Security

### User Data

- **XSS Protection:** DOMPurify sanitizes blog HTML content

- Fetched via `/protected/dashboard` on protected routes- **JWT Expiry:** Access tokens expire in 15 minutes

- Stored in component state or context- **Password Strength:** zxcvbn library validates passwords

- Includes: user profile, role, cart, orders- **Input Validation:** All form inputs validated client-side

- Updated after cart operations

### Future Enhancements

### Cart

- [ ] Progressive Web App (PWA) support

- **Guest Cart:** Stored in `localStorage` as `guest_cart`- [ ] Offline mode with service workers

- **User Cart:** Synced with backend via API- [ ] Advanced search with Algolia

- **Merge on Login:** Guest cart merged with user cart- [ ] Wishlist feature

- **Badge Count:** Updated via `storage` event listener- [ ] Product comparison

- **Real-time Sync:** Cart updates reflected across all tabs- [ ] Social sharing

- [ ] Live chat support

### Modals- [ ] Multi-language support (i18n)



- React state (`useState`) for open/close---

- Props for data passing (product, order, etc.)

- Conditional rendering with AnimatePresence## 🤝 Contributing

- Framer Motion animations

This is part of the DrinkAll capstone project. See the [main README](../README.md) for contribution guidelines.

---

---

## 🔌 API Integration

## 📚 Resources

### Base URL

- [React Documentation](https://react.dev/)

- **Production:** `https://backend-lively-resonance-7984.fly.dev`- [TypeScript Docs](https://www.typescriptlang.org/docs/)

- **Local:** `http://localhost:3000`- [Vite Guide](https://vitejs.dev/guide/)

- [Framer Motion Docs](https://www.framer.com/motion/)

Update `API_BASE_URL` in `src/utils/apiService.ts` to change endpoints.- [Stripe Elements](https://stripe.com/docs/stripe-js)

- [Chart.js Documentation](https://www.chartjs.org/docs/)

### API Utility (`utils/apiService.ts`)

---

```typescript

const API_BASE_URL = 'https://backend-lively-resonance-7984.fly.dev';**Part of DrinkAll E-Commerce Platform** | [Main README](../README.md) | [Backend README](../backend/README.md)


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

// Refresh access token
const refreshAccessToken = async () => {
  const refreshToken = localStorage.getItem('refreshToken');
  if (!refreshToken) return null;
  
  const response = await fetch(`${API_BASE_URL}/api/user/token`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ token: refreshToken }),
  });
  
  if (response.ok) {
    const { accessToken } = await response.json();
    localStorage.setItem('accessToken', accessToken);
    return accessToken;
  }
  
  return null;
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

**Static Hosting Options:**
- **Netlify:** Drag-drop `dist/` folder
- **Cloudflare Pages:** Connect GitHub repo
- **GitHub Pages:** Push `dist/` to `gh-pages` branch
- **AWS S3:** Upload `dist/` to S3 bucket with static hosting enabled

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
- Check `server.js` in backend:
  ```javascript
  app.use(cors({
    origin: ['http://localhost:5173', 'https://drinkall.vercel.app'],
    credentials: true
  }));
  ```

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
