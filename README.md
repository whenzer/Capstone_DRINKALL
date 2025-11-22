# 🍷 DrinkAll - Premium Liquor E-Commerce Platform

A full-stack luxury e-commerce web application for ordering alcoholic and non-alcoholic beverages with integrated payment processing, real-time shipment tracking, comprehensive admin management, dynamic landing page builder, social blogging system, interactive raffle system, and customer engagement features.

**Live Demo:** [drinkall.vercel.app](https://drinkall.vercel.app)  
**API Base:** [backend-lively-resonance-7984.fly.dev](https://backend-lively-resonance-7984.fly.dev)

---

## 📋 Table of Contents

- [Overview](#-overview)
- [System Architecture Flowchart](#-system-architecture-flowchart)
- [Key Features](#-key-features)
- [Tech Stack](#-tech-stack)
- [Project Structure](#-project-structure)
- [Getting Started](#-getting-started)
- [Environment Setup](#-environment-setup)
- [Running the Application](#-running-the-application)
- [Feature Documentation](#-feature-documentation)
- [API Documentation](#-api-documentation)
- [Deployment](#-deployment)
- [Security & Compliance](#-security--compliance)
- [Development Notes](#-development-notes)

---

## 📊 System Architecture Flowchart

For a comprehensive visual overview of the entire system architecture, including frontend routes, backend API endpoints, database models, and external service integrations, see:

**📄 [Complete System Architecture Flowchart](./FLOWCHART.md)**

This interactive flowchart provides:
- 🎨 All frontend routes (public, protected, admin)
- ⚙️ Complete backend API structure
- 🗄️ Database models and relationships
- ☁️ Third-party service integrations (Stripe, AfterShip, Cloudinary)
- 🔄 Complete data flow diagrams
- 🛡️ Security and authentication layers

**Quick View Options:**
- View in browser: Open `flowchart.html` for an interactive experience
- Copy Mermaid code: Use `flowchart.js` or `FLOWCHART.md`
- GitHub native: The flowchart renders automatically in the FLOWCHART.md file

---

## 🎯 Overview

DrinkAll is a sophisticated full-stack e-commerce platform specializing in alcoholic beverages (beer, wine, spirits) and non-alcoholic drinks. The platform features a luxury glass-morphism design aesthetic, real-time inventory management, secure payment processing via Stripe, automated shipment tracking through AfterShip, a drag-and-drop landing page builder, social blogging system with rich text editor, interactive raffle system for customer engagement, and a powerful admin dashboard for comprehensive catalog and order management.

### Target Audience
- Adult consumers (18+) seeking premium beverage purchases with seamless online shopping experience
- Business administrators managing inventory, orders, analytics, and content
- Content creators and influencers sharing cocktail recipes and product reviews

### Business Logic
- **Age Verification:** Server-side enforcement (18+ for alcohol purchases), automatic age calculation from date of birth
- **Regional Shipping:** Dynamic fees based on Philippine regions (Luzon ₱100, Visayas ₱200, Mindanao ₱250)
- **Payment Options:** Credit/Debit Card (Stripe PCI DSS Level 1) or Cash on Delivery
- **Order Lifecycle:** Pending → Paid → Processing → Shipped → In Transit → Out for Delivery → Delivered
- **Product Ratings:** Available only after order delivery (prevents fake reviews), 5-star system with written reviews
- **Legal Compliance:** Terms & Conditions, Privacy Policy (RA 10173 Data Privacy Act), FAQ system

---

## ✨ Key Features

### Customer Features
- **Product Browsing:** Filter by category (beer, wine, spirits, non-alcoholic), search, and view detailed product pages with ratings
- **Shopping Cart:** Add/remove items, adjust quantities with real-time price calculation, guest cart merge on login
- **Secure Checkout:** Integrated Stripe payment with PCI DSS Level 1 compliance, optional Cash on Delivery
- **Order Tracking:** Real-time shipment tracking via AfterShip integration with status updates
- **Product Reviews:** Rate and review products post-delivery (5-star system with written feedback)
- **User Authentication:** JWT-based auth with email verification (24h expiry), 15-minute access tokens, 7-day refresh tokens
- **Purchase History:** View all past orders with Stripe receipt downloads and tracking information
- **Blog System:** Create, view, like/dislike, and comment on blog posts with rich text formatting
  - **Post Types:** Product Reviews, Cocktail Recipes, General content
  - **Rich Text Editor:** Mantine Tiptap with image upload, text formatting, links, alignment
  - **Social Features:** Like/dislike system, nested comments, author profiles
  - **Recipe Support:** Ingredient lists with measurements and units
- **Raffle System:** Participate in promotional raffles using eligible orders
  - **Entry Mechanism:** Use delivered orders to enter raffles (up to 6 entries per order)
  - **Prize Variety:** Custom prizes with descriptions and images
  - **Fair Selection:** Random winner drawing with unique ticket system
  - **Winner Notifications:** Email alerts for selected winners
- **Mini-Game:** Interactive browser-based game for customer engagement and retention
- **Age Verification:** Required ID card upload to Cloudinary for alcohol purchase eligibility
- **Legal Transparency:** Terms & Conditions modal, Privacy Policy modal, FAQ modal with 26 questions
- **Responsive Design:** Mobile-optimized with glass-morphism UI and golden accents (#d4af37)

### Admin Features
- **Dashboard Analytics:** 
  - Sales statistics with Chart.js line graph visualizations
  - Date range filtering for transaction analysis
  - Total Sales, Order Count, Average Order Value metrics
  - Transaction table with Stripe metadata and refund status
- **Product Management:** 
  - Full CRUD operations with Cloudinary image hosting
  - AI-powered background removal for product photos
  - Featured products system with custom ordering
  - Category management (beer, wine, spirits, non-alcoholic)
  - Stock tracking with automatic deduction on purchase
  - Rating aggregation from customer reviews
- **Order Management:** 
  - View all orders with advanced filtering (status, date, customer)
  - Process orders (Pending → Processing → Shipped)
  - Create AfterShip tracking directly from admin panel
  - Order detail view with customer contact info and item breakdown
  - Re-evaluate orders to recalculate totals and remove deleted products
  - Payment status tracking (Stripe integration)
- **Landing Page Builder:**
  - **Drag-and-Drop Interface:** Visual section editor with component placement
  - **Dynamic Sections:** Create unlimited sections with custom layouts (flex, grid, absolute positioning)
  - **Component Library:** 15+ pre-built components (Hero, Gallery, Testimonials, Contact Forms, etc.)
  - **Live Preview:** Real-time changes with no code required
  - **Advanced Styling:**
    - Background modes (solid color, image, gradients)
    - Box shadows with X/Y/blur/spread controls
    - Backdrop filters (blur, brightness, contrast, saturation)
    - Margin and padding controls per section/component
    - Border radius and custom CSS properties
  - **Animation System:**
    - Section and component-level animations (fadeIn, slideUp, zoomIn, etc.)
    - Trigger modes (immediate, on-scroll, on-visible, on-hover)
    - Duration, delay, and iteration controls
    - Visibility threshold settings
  - **Layout Controls:**
    - Container width options (full, contained, narrow)
    - Flex direction and justification
    - Grid column/row configuration
    - Absolute positioning with X/Y coordinates
    - Z-index layering
  - **Background Upload:** Custom landing page background images via Cloudinary
- **Blog Management:**
  - View all blogs with user attribution
  - Delete inappropriate content
  - Monitor comments and engagement metrics
- **Raffle Management:**
  - Create and manage promotional raffles with custom prizes
  - Set participant limits, minimum purchase requirements, and deadlines
  - Track participants and entries in real-time
  - Manual or automatic winner drawing
  - Cancel raffles with automatic order status rollback
  - View winner details and send notifications
- **Sales Reports:** 
  - Comprehensive Stripe transaction history
  - Refund tracking and management
  - Export capabilities for low-stock products (CSV)

---

## 🛠 Tech Stack

### Frontend (`drink-all/`)
| Technology | Purpose |
|------------|---------|
| **React 18** | UI component library with hooks and context |
| **TypeScript 5.8** | Type-safe development with strict mode |
| **Vite 7** | Lightning-fast build tool and dev server with HMR |
| **React Router v7.9** | Client-side routing with nested routes |
| **Framer Motion 12** | Smooth animations, transitions, and gesture handling |
| **Stripe.js & React Stripe** | Payment processing UI with Elements components |
| **Chart.js 4.4** | Sales analytics visualization (line, bar, pie charts) |
| **Mantine UI 8.3** | Rich component library for admin interface |
| **Tiptap 3.7** | Headless rich text editor with extensions |
| **React Hot Toast** | User-friendly notification system |
| **DOMPurify 3.0** | XSS protection for user-generated HTML content |
| **React Icons 5.5** | Comprehensive icon library (Feather, Material, etc.) |
| **Tabler Icons 3.35** | Additional icon set for admin panel |
| **React Lazy Load Image 1.6** | Performance-optimized lazy image loading |
| **zxcvbn 4.4** | Client-side password strength estimation |

### Backend (`backend/`)
| Technology | Purpose |
|------------|---------|
| **Node.js 18+** | JavaScript runtime environment |
| **Express 5.1** | Fast, minimalist web framework for RESTful APIs |
| **MongoDB & Mongoose 8.18** | NoSQL database with elegant ODM for schemas |
| **JWT (jsonwebtoken 9.0)** | Stateless authentication with access + refresh tokens |
| **Bcrypt 6.0** | Secure password hashing with salt rounds |
| **Stripe API 19.1** | Payment processing and webhook handling |
| **AfterShip SDK 14.0** | Shipment tracking and webhook integration |
| **Cloudinary 2.7** | Image hosting, and CDN |
| **Nodemailer 7.0** | Email sending (Gmail SMTP) for verification |
| **CORS 2.8** | Cross-origin resource sharing middleware |
| **Axios 1.12** | Promise-based HTTP client for external APIs |
| **Dotenv 17.2** | Environment variable management |

### DevOps & Deployment
- **Vercel** - Frontend hosting with edge functions and automatic HTTPS
- **Fly.io** - Backend deployment with Docker containerization
- **MongoDB Atlas** - Cloud database with auto-scaling and backups
- **Cloudinary** - CDN for images with transformation API
- **Stripe** - Payment infrastructure with webhooks
- **AfterShip** - Multi-courier logistics API
- **Gmail SMTP** - Transactional email delivery

---

## 📁 Project Structure

```
Capstone_DRINKALL/
├── backend/                          # Express API server
│   ├── server.js                     # Main entry point with route mounting
│   ├── package.json                  # Backend dependencies
│   ├── Dockerfile                    # Container configuration for Fly.io
│   ├── fly.toml                      # Fly.io deployment config
│   ├── config/
│   │   ├── db.js                     # MongoDB Atlas connection
│   │   └── cloudinary.js             # Cloudinary SDK setup
│   ├── middleware/
│   │   ├── auth.token.js             # JWT access token verification
│   │   ├── auth.admin.js             # Admin role enforcement
│   │   └── auth.login.js             # Login rate limiting & validation
│   ├── models/
│   │   ├── user.model.js             # User schema (cart, orders, age calculation)
│   │   ├── product.model.js          # Product schema (ratings aggregation)
│   │   ├── order.model.js            # Order schema (lifecycle, payment)
│   │   ├── user.token.model.js       # Refresh tokens (7-day TTL auto-cleanup)
│   │   ├── blog.model.js             # Blog posts with comments & likes
│   │   └── siteconfig.model.js       # Landing page sections (dynamic builder)
│   ├── controllers/                  # Business logic layer
│   │   ├── user.controller.js        # Registration, login, email verification
│   │   ├── product.controller.js     # Product CRUD & rating submission
│   │   ├── cart.controller.js        # Cart operations (add, update, remove)
│   │   ├── order.controller.js       # Checkout, order tracking, receipts
│   │   ├── admin.controller.js       # Admin operations (products, orders, analytics)
│   │   ├── stripe.controller.js      # Payment intent creation & webhooks
│   │   ├── aftership.controller.js   # Tracking creation & webhooks
│   │   ├── blog.controller.js        # Blog CRUD, comments, likes
│   │   ├── landing.controller.js     # Featured products & landing data
│   │   └── protected.controller.js   # JWT-protected user dashboard
│   └── routes/                       # API endpoint definitions
│       ├── user.route.js             # /api/user/* (register, login, verify)
│       ├── admin.route.js            # /api/admin/* (protected by admin role)
│       ├── shop.route.js             # /shop/* (public product catalog)
│       ├── stripe.route.js           # /api/stripe/webhook (Stripe events)
│       ├── aftership.route.js        # /api/aftership/webhook (tracking updates)
│       ├── blog.route.js             # /api/blog/* (public & protected)
│       ├── protected.route.js        # /protected/* (JWT-protected)
│       └── landing.route.js          # /landing/* (public landing data)
│
├── drink-all/                        # React frontend (TypeScript)
│   ├── index.html                    # Entry HTML with Vite script injection
│   ├── package.json                  # Frontend dependencies
│   ├── vite.config.ts                # Vite build & dev server config
│   ├── tsconfig.json                 # TypeScript compiler options
│   ├── vercel.json                   # Vercel deployment & rewrites
│   ├── src/
│   │   ├── main.tsx                  # React entry point with StrictMode
│   │   ├── App.tsx                   # Route configuration (React Router v7)
│   │   ├── App.css                   # Global styles
│   │   ├── index.css                 # Root CSS with CSS variables
│   │   ├── pages/                    # Main application pages
│   │   │   ├── LandingPage.tsx       # Homepage with featured products & hero
│   │   │   ├── ShopPage.tsx          # Product catalog with category filters
│   │   │   ├── ProductPage.tsx       # Individual product view with reviews
│   │   │   ├── CartPage.tsx          # Shopping cart with quantity controls
│   │   │   ├── CheckoutPage.tsx      # Payment & shipping form (Stripe Elements)
│   │   │   ├── ThankYouPage.tsx      # Order confirmation with receipt
│   │   │   ├── PurchasesPage.tsx     # Order history with tracking links
│   │   │   ├── BlogPage.tsx          # Blog feed with search & filtering
│   │   │   ├── MiniGame.tsx          # Interactive browser game
│   │   │   └── TermsPage.tsx         # Standalone Terms & Conditions
│   │   ├── admin/                    # Admin panel (role-protected routes)
│   │   │   ├── AdminLayout.tsx       # Admin wrapper with auth check
│   │   │   ├── AdminDashboard.tsx    # Analytics with Chart.js sales graph
│   │   │   ├── AdminProducts.tsx     # Product table with CRUD modals
│   │   │   ├── AdminOrders.tsx       # Order table with status filters
│   │   │   ├── AdminOrderDetail.tsx  # Single order view with actions
│   │   │   ├── AdminLanding.tsx      # Landing page builder with drag-drop
│   │   │   ├── ProductModal.tsx      # Product create/edit form
│   │   │   ├── ShipModal.tsx         # AfterShip tracking creation
│   │   │   ├── SalesChart.tsx        # Chart.js line graph component
│   │   │   ├── GlobalHeaderAdmin.tsx # Admin navigation header
│   │   │   └── components/           # Landing page builder components
│   │   │       ├── ComponentChooser.tsx   # Component selection modal
│   │   │       ├── DynamicComponent.tsx   # Component renderer
│   │   │       ├── SectionEditor.tsx      # Section properties editor
│   │   │       ├── GenericEditor.tsx      # Component properties panel
│   │   │       ├── QuickEditor.tsx        # Inline component editor
│   │   │       ├── TemplateChooser.tsx    # Section templates
│   │   │       ├── WineShopTemplates.tsx  # Pre-built templates
│   │   │       ├── ColorWithAlpha.tsx     # Color picker with opacity
│   │   │       └── registry/              # Component type registry
│   │   │           └── registry.tsx       # All component definitions
│   │   ├── components/               # Reusable UI components
│   │   │   ├── GlobalHeader.tsx      # Main navigation bar with cart badge
│   │   │   ├── GlobalFooter.tsx      # Footer with links & social icons
│   │   │   ├── ProductModal.tsx      # Product quick view modal
│   │   │   ├── RatingModal.tsx       # Review submission form
│   │   │   ├── InfoModal.tsx         # General purpose modal wrapper
│   │   │   ├── TermsModal.tsx        # Terms & Conditions modal (850+ lines)
│   │   │   ├── PrivacyModal.tsx      # Privacy Policy modal (470+ lines)
│   │   │   ├── FAQModal.tsx          # FAQ accordion modal (26 questions)
│   │   │   ├── BlogRichTextEditor.tsx # Tiptap rich text editor with toolbar
│   │   │   ├── SafeContent.tsx       # DOMPurify wrapper for safe HTML
│   │   │   ├── Skeleton.tsx          # Loading skeleton screens
│   │   │   └── components.css        # Component-specific styles
│   │   ├── styles/                   # Page-specific stylesheets
│   │   │   ├── landingPage.css       # Hero, featured products, animations
│   │   │   ├── shop.css              # Product grid, filters, glass-morphism
│   │   │   ├── cart.css              # Cart table, summary panel
│   │   │   ├── checkout.css          # Stripe Elements, form layout
│   │   │   ├── purchases.css         # Order cards, tracking badges
│   │   │   ├── blog.css              # Blog feed, post cards, comments
│   │   │   ├── miniGame.css          # Game canvas & controls
│   │   │   ├── admin.css             # Admin layout & base styles
│   │   │   ├── admin-dashboard.css   # Dashboard grid & charts
│   │   │   ├── admin-orders.css      # Order table & modals
│   │   │   ├── admin-products.css    # Product table & forms
│   │   │   ├── admin-controls.css    # Landing page builder UI
│   │   │   ├── dynamic-section.css   # Rendered section styles
│   │   │   ├── component-editors.css # Editor panel styles
│   │   │   ├── ProductForm.css       # Product modal form
│   │   │   ├── terms-modal.css       # Legal modals (Terms, Privacy, FAQ)
│   │   │   └── animations.css        # Framer Motion keyframes
│   │   ├── utils/                    # Helper functions & utilities
│   │   │   ├── apiService.ts         # Fetch wrapper with auto token refresh
│   │   │   ├── cartContext.tsx       # React Context for cart state
│   │   │   └── ProtectedLayout.tsx   # Higher-order component for auth
│   │   └── assets/
│   │       └── images/
│   │           └── Drink-all-Yellow.png  # Logo
│   └── public/                       # Static assets (served at root)
│
├── README.md                         # Main project documentation (this file)
├── TERMS_IMPLEMENTATION.md           # Legal compliance notes
└── .git/                             # Git version control
```

---

## 🚀 Getting Started

### Prerequisites

Ensure you have the following installed:
- **Node.js** v18+ ([Download](https://nodejs.org/))
- **npm** v9+ (comes with Node.js)
- **MongoDB** account ([MongoDB Atlas](https://www.mongodb.com/cloud/atlas))
- **Stripe** account ([Stripe Dashboard](https://dashboard.stripe.com/))
- **AfterShip** account ([AfterShip](https://www.aftership.com/))
- **Cloudinary** account ([Cloudinary](https://cloudinary.com/))
- **Gmail** account with App Password ([Setup Guide](https://support.google.com/accounts/answer/185833))

### Installation

Clone the repository and install dependencies for both frontend and backend:

```powershell
# Clone repository
git clone https://github.com/whenzer/Capstone_DRINKALL.git
cd Capstone_DRINKALL

# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../drink-all
npm install
```

---

## 🔐 Environment Setup

### Backend Environment Variables

Create `backend/.env`:

```env
# Server Configuration
PORT=3000
API_BASE_URL=http://localhost:3000

# Database
MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/drinkall

# JWT Secrets (generate strong random strings)
ACCESS_TOKEN_SECRET=your_access_token_secret_here
REFRESH_TOKEN_SECRET=your_refresh_token_secret_here
VERIFY_TOKEN_SECRET=your_verify_token_secret_here

# Email (Gmail)
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-gmail-app-password

# Stripe
STRIPE_API_KEY=sk_test_your_stripe_secret_key
STRIPE_WEBHOOK_SECRET=whsec_your_stripe_webhook_secret

# AfterShip
AFTERSHIP_API_KEY=your_aftership_api_key
AFTERSHIP_WEBHOOK_SECRET=your_aftership_webhook_secret

# Cloudinary
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

### Frontend Environment Variables

The frontend uses the hardcoded API base URL in the codebase. To change it, update:
- `drink-all/src/utils/apiService.ts` - Update the `API_BASE_URL` constant

For local development, ensure backend runs on `http://localhost:3000` (already configured in CORS).

---

## ▶️ Running the Application

### Development Mode

**Terminal 1 - Backend:**
```powershell
cd backend
npm run dev
# Server runs on http://localhost:3000
# Nodemon watches for file changes
```

**Terminal 2 - Frontend:**
```powershell
cd drink-all
npm run dev
# App runs on http://localhost:5173
# Vite HMR for instant updates
```

**Terminal 3 - Stripe Webhook Listener (Optional):**
```powershell
stripe listen --forward-to localhost:3000/api/stripe/webhook
# Copy the webhook signing secret to .env as STRIPE_WEBHOOK_SECRET
```

### Production Build

**Frontend:**
```powershell
cd drink-all
npm run build
# Outputs to drink-all/dist/
# TypeScript compilation + Vite bundling
```

**Backend:**
```powershell
cd backend
# Deploy using Dockerfile or direct Node.js
node server.js
```

---

## 📚 Feature Documentation

### 1. Authentication System

**Registration Flow:**
1. User submits registration form with personal details and DOB (delivery addresses are added during checkout)
2. Server validates age >= 18, hashes password with bcrypt (10 salt rounds)
3. User document created with `verified: false`
4. Verification token generated (JWT with 24h expiry)
5. Email sent via Nodemailer with verification link
6. User clicks link → Token verified → Account activated

**Phone Number Input:**
- Uses `react-phone-number-input` library for international phone number support
- Defaults to Philippines (+63) with country code selector
- Accepts only valid phone numbers (no letters or special characters)
- Stores in E.164 format (e.g., +639123456789)

**Login Flow:**
1. User submits email/password
2. Server validates credentials, checks `verified: true`
3. Access token (15min) + Refresh token (7 days) generated
4. Refresh token stored in database with expiry
5. Frontend stores tokens: Access in memory, Refresh in localStorage
6. Auto-refresh: When access token expires, fetch new one via `/api/user/token`

**Security:**
- Password strength enforced client-side with zxcvbn
- JWT secrets stored in environment variables
- Refresh token rotation prevents replay attacks
- Email verification prevents fake accounts

### 2. Shopping Cart System

**Guest Cart:**
- Stored in `localStorage` as `guest_cart`
- Format: `[{ _id, quantity, price, name, image }]`
- Merged with user cart on login

**User Cart:**
- Stored in `User.cart` array in MongoDB
- Format: `[{ item: ObjectId, quantity: Number }]`
- Real-time sync across tabs via `storage` event listener

**Cart Merge on Login:**
1. Frontend detects guest cart in localStorage
2. Fetches current server cart
3. For each guest item:
   - If exists in server cart: Add quantities
   - If new: Add to server cart
4. Clears localStorage guest cart
5. Dispatches `guest_cart_updated` event to sync cart badge

### 3. Checkout & Payment

**Checkout Process:**
1. User selects cart items to checkout
2. Enters shipping address and region (Luzon/Visayas/Mindanao)
3. Selects delivery date (must be future date)
4. Chooses payment method: **Card** or **Cash on Delivery**

**Card Payment (Stripe):**
1. Backend creates Stripe Payment Intent
2. Returns `clientSecret` to frontend
3. Frontend displays Stripe Elements card form
4. User enters card details (test: 4242 4242 4242 4242)
5. Frontend confirms payment with Stripe
6. Stripe webhook fires `payment_intent.succeeded`
7. Backend updates order status to `Paid`
8. Stock automatically deducted from products

**Cash on Delivery:**
1. Order created with status `Pending`
2. Payment processed upon delivery
3. Stock deducted immediately to reserve inventory

### 4. Order Tracking (AfterShip)

**Admin Shipping Flow:**
1. Admin navigates to `/admin/orders`
2. Clicks "Ship" on a `Processing` order
3. Modal opens with courier selection:
   - JT Express Philippines (`jtexpress-ph`)
   - Ninja Van Philippines (`ninjavan-ph`)
   - LBC Express (`lbc-express`)
   - J&T Express, etc.
4. Enters tracking number
5. Backend creates AfterShip tracking
6. Order status → `Shipped`
7. `shippingTrackingNumber` saved to order

**Customer Tracking:**
1. User goes to `/purchases`
2. Clicks "Track Shipment" on shipped order
3. Frontend fetches `/protected/track-shipment/:orderId`
4. Backend calls AfterShip API
5. Returns tracking details: status, checkpoints, estimated delivery

**Webhook Updates:**
- AfterShip sends webhook when status changes
- Backend updates order status automatically:
  - `InTransit` → In Transit
  - `OutForDelivery` → Out For Delivery
  - `Delivered` → Delivered (sets `deliveryDate`)
- Users can refresh `/purchases` to see live updates

### 5. Product Rating System

**Review Submission:**
1. User must have **delivered** order containing the product
2. Navigate to `/product/:id` or click "Rate" in `/purchases`
3. Submit 1-5 star rating + optional written review
4. Backend validates:
   - Order exists and is delivered
   - Product was in that order
   - User hasn't already rated product for that order
5. Rating added to `Product.ratings` array
6. Average rating recalculated (pre-save hook)
7. Order item marked as `rated: true`

**Rating Display:**
- Product pages show average rating (gold stars)
- Individual reviews displayed with user name, star rating, review text
- Staggered animation with Framer Motion

### 6. Blog System

**Creating a Blog Post:**
1. User logs in and navigates to `/blogs`
2. Clicks "Create Post"
3. Selects post type:
   - **Review:** Review an existing product
   - **Recipe:** Share a cocktail recipe
   - **Other:** General blog post
4. Uses Tiptap rich text editor with:
   - Text formatting (bold, italic, underline, strikethrough)
   - Headings (H1-H6)
   - Lists (ordered, unordered)
   - Links
   - Text alignment (left, center, right, justify)
   - Text color
   - Images (uploaded to Cloudinary)
5. For recipes:
   - Add ingredients with measurements (ml, oz, tsp, etc.)
   - Specify product (from catalog or custom name)
6. Submit: Images base64 encoded → Cloudinary upload → URLs saved

**Interacting with Blogs:**
- **Like/Dislike:** Click thumbs up/down (toggles, exclusive)
- **Comment:** Write comment, stored in `Blog.comments`
- **Delete Comment:** Author or admin can delete
- **Edit Post:** Author can edit title, content, images

**Admin Moderation:**
- Admin can delete any blog post
- Monitor comments and likes in admin panel (future feature)

### 7. Landing Page Builder

**Accessing Builder:**
1. Admin logs in
2. Navigates to `/admin/landing`
3. Sees live preview of current landing page
4. Sidebar shows section list

**Creating a Section:**
1. Click "Add Section"
2. Choose from templates or start blank
3. Configure section properties:
   - **Background:** Solid color, gradient, or image upload
   - **Layout:** Flex (horizontal/vertical), Grid (columns/rows), Absolute
   - **Spacing:** Margin, padding (px)
   - **Effects:** Box shadow, backdrop blur, border radius
   - **Animation:** Entry animation (fadeIn, slideUp, etc.), trigger (on-scroll, on-hover)
   - **Dimensions:** Height (px), container width (full/contained/narrow)
4. Add components to section

**Adding Components:**
1. Click "Add Component" within section
2. Select from registry:
   - **Hero:** Large heading, subheading, CTA button
   - **Gallery:** Image grid with lightbox
   - **Testimonial:** Customer review card
   - **Contact Form:** Name, email, message inputs
   - **Text:** Paragraph with rich formatting
   - **Image:** Single image with alt text
   - **Button:** CTA with link
   - **Video:** Embedded video player
   - **Spacer:** Vertical spacing control
   - **Divider:** Horizontal line
   - **IconBox:** Icon + text combination
   - **Countdown:** Timer to specific date
   - **Map:** Embedded Google Maps
   - **Social Links:** Icon grid linking to social media
   - **Newsletter:** Email signup form
3. Configure component properties:
   - Text content, colors, fonts, sizes
   - Padding, margin, alignment
   - Background, border, shadow
   - Custom CSS properties
4. Position with absolute layout (X/Y coordinates, Z-index)

**Layout Options:**
- **Flex Layout:**
  - Direction: Horizontal (row) or Vertical (column)
  - Justify Content: Start, Center, End, Space Between, Space Around, Space Evenly
  - Align Items: Start, Center, End, Stretch
  - Gap: Spacing between components (px)
- **Grid Layout:**
  - Columns: 1-12
  - Rows: 1-12
  - Gap: Spacing (px)
  - Components auto-fill grid cells
- **Absolute Layout:**
  - Components positioned with X/Y coordinates
  - Z-index for layering
  - Ideal for overlapping elements

**Animation System:**
- **Section Animations:**
  - Triggered on scroll into view
  - Options: fadeIn, slideUp, slideDown, slideLeft, slideRight, zoomIn, zoomOut
  - Control duration (seconds), delay (seconds), iterations
- **Component Animations:**
  - Inherit section animation or override
  - Staggered animations for children
  - Hover animations (scale, glow, lift)

**Saving & Publishing:**
1. Edit sections/components in real-time
2. Changes auto-saved to MongoDB `Section` collection
3. Landing page instantly updated for all visitors
4. No deployment needed (dynamic rendering)

**Responsive Design:**
- Builder provides desktop preview only
- Frontend components include mobile breakpoints in CSS
- Consider mobile layout when positioning (absolute layouts may need media queries)

### 8. Mini-Game

**Game Description:**
- Interactive browser-based game to engage customers
- Awards points that could be used for discounts (future feature)
- Built with HTML5 Canvas or React components
- Accessible from main navigation

**Technical Implementation:**
- Game logic in `/pages/MiniGame.tsx`
- State management with React hooks
- Score tracking (could integrate with user profile)
- Leaderboard (future feature)

### 9. Raffle System

**Raffle Creation & Management:**
- Admin creates raffles with customizable prizes, participant limits, and deadlines
- Prizes include description and optional image upload to Cloudinary
- Configurable minimum purchase amount required to join
- Support for multiple winners per raffle
- Automatic deadline-based winner drawing via Agenda.js scheduling

**Participation Mechanics:**
- Users join raffles using eligible orders (delivered, not previously used for raffles)
- Multiple entries allowed per order (up to 6 entries maximum)
- Minimum purchase threshold validation
- Each entry generates a unique ticket for fair random selection
- Orders are marked as "raffled" to prevent reuse

**Winner Selection:**
- Random drawing of unique winners by user ID (prevents duplicate wins)
- Email notifications sent to winners with prize details
- Winners list stored and displayed in admin panel
- Completed raffles cannot be modified

**Raffle Lifecycle:**
- **Active:** Open for participation, can be edited or cancelled
- **Completed:** Winners drawn, raffle finalized
- **Cancelled:** Manually cancelled by admin, orders unmarked for raffle reuse

**Admin Controls:**
- Full CRUD operations on raffles
- Real-time participant tracking
- Manual winner drawing capability
- Cancellation with automatic order status rollback
- Comprehensive raffle analytics and participant details

### 10. Legal Compliance

**Terms & Conditions Modal:**
- 20 comprehensive sections covering:
  - Acceptance of Terms
  - Account Registration & Age Verification
  - User Responsibilities
  - Product Information & Pricing
  - Payment Methods (Cash on Delivery, Card via Stripe)
  - Order Processing & Cancellation
  - Shipping & Delivery
  - Returns, Refunds, Exchanges
  - Privacy & Data Protection (RA 10173)
  - Intellectual Property Rights
  - Prohibited Uses
  - Sin Tax Disclaimer (RA 10351)
  - Limitation of Liability
  - Dispute Resolution & Governing Law
  - Account Termination
  - Force Majeure
  - Changes to Terms
  - Contact Information
- Required acceptance during registration
- Accessible from footer "Terms & Conditions" link

**Privacy Policy Modal:**
- 14 sections detailing:
  - Data Collection (personal info, payment data, ID cards)
  - Data Usage (order processing, shipment, marketing)
  - Data Sharing (Stripe, AfterShip, Cloudinary, Gmail)
  - Data Security (encryption, tokenization, PCI DSS)
  - User Rights (access, rectification, deletion)
  - Cookies & Tracking (localStorage, analytics)
  - Third-Party Services (terms links)
  - Data Retention (user data, ID cards, order history)
  - Children's Privacy (18+ enforcement)
  - International Transfers (Cloudinary, Stripe data centers)
  - Breach Notification
  - Philippine Data Privacy Act Compliance
  - Changes to Policy
  - Contact Details
- Accessible from footer "Privacy Policy" link

**FAQ Modal:**
- 26 frequently asked questions covering:
  - General: What is DrinkAll? Age requirements? Payment methods?
  - Orders: How to place order? Modify/cancel? Track shipment?
  - Shipping: Delivery areas? Shipping fees? Delivery timeframes?
  - Payments: Accepted cards? Cash on Delivery? Payment security? Refunds?
  - Products: Product authenticity? Stock availability? Return policy?
  - Account: Registration process? Password reset? ID card upload? Delete account?
  - Technical: Browser support? Mobile app? Security measures?
- Accordion interface with smooth expand/collapse animations
- Search functionality (future enhancement)
- Accessible from footer "FAQs" link

---

## 📡 API Documentation

### Base URLs
- **Production:** `https://backend-lively-resonance-7984.fly.dev`
- **Local:** `http://localhost:3000`

### Public Endpoints

| Method | Endpoint | Description | Response |
|--------|----------|-------------|----------|
| GET | `/` | API health check | `{ message: "Welcome to DrinkAll API" }` |
| GET | `/landing/` | Homepage data | Featured products, categories, counts |
| GET | `/shop/products` | All products | Array of products with ratings |
| GET | `/shop/products/:id` | Single product | Product details + reviews |
| GET | `/shop/category/:category` | Products by category | Filtered product array |
| GET | `/api/blog/` | All blog posts | Blog array with author, likes, comments |
| GET | `/raffle/` | Active raffles | Array of active raffles for user participation |

### Authentication Endpoints (`/api/user`)

| Method | Endpoint | Auth | Body | Description |
|--------|----------|------|------|-------------|
| POST | `/register` | - | `{ email, password, firstname, lastname, middlename?, contact, dateofbirth }` | Create account (delivery addresses are collected during checkout) |

Notes:
- `contact`: International phone number in E.164 format (e.g., "+639123456789")
| POST | `/login` | - | `{ email, password }` | Login → returns `{ accessToken, refreshToken }` |
| POST | `/token` | - | `{ token }` | Refresh access token |
| DELETE | `/logout` | - | `{ token }` | Delete refresh token from DB |
| GET | `/verify/:token` | - | - | Verify email address (24h expiry) |
| POST | `/resend-verification` | - | `{ email }` | Resend verification email |

### User Endpoints (`/protected`) - Requires JWT

| Method | Endpoint | Body | Description |
|--------|----------|------|-------------|
| GET | `/` | - | Protected route test |
| GET | `/dashboard` | - | Get user profile data |
| POST | `/add-to-cart` | `{ productId, quantity }` | Add item to cart |
| GET | `/view-cart` | - | Get cart with populated product details |
| PUT | `/update-cart-item/:id` | `{ quantity }` | Update item quantity |
| DELETE | `/remove-from-cart/:id` | - | Remove item from cart |
| DELETE | `/delete-cart/:cartId` | - | Delete entire cart |
| POST | `/checkout` | `{ selectedItems, region, shippingAddress, deliveryDate, paymentMethod }` | Create order → returns `{ orderId, clientSecret? }` |
| POST | `/pay-existing-order/:orderId` | - | Get payment intent for pending order |
| GET | `/orders` | - | Get user's order history |
| GET | `/order-receipt/:orderId` | - | Get Stripe receipt URL |
| GET | `/track-shipment/:orderId` | - | Get AfterShip tracking info |
| POST | `/product/:productId/rate` | `{ orderId, rating: { star, review? } }` | Submit product review |
| POST | `/blog` | `{ title, content, postType, product?, ingredients?, images? }` | Create blog post |
| DELETE | `/blog/:id` | - | Delete own blog post |
| PUT | `/blog/:id` | `{ title?, content?, images? }` | Edit own blog post |
| POST | `/blog/:id/comment` | `{ comment }` | Add comment to blog |
| DELETE | `/blog/:blogId/comment/:commentId` | - | Delete own comment |
| POST | `/blog/:id/like` | - | Like blog post |
| POST | `/blog/:id/unlike` | - | Remove like |
| POST | `/blog/:id/dislike` | - | Dislike blog post |
| POST | `/blog/:id/undislike` | - | Remove dislike |
| POST | `/upload-id-card` | `{ idCard: "base64..." }` | Upload ID to Cloudinary |
| POST | `/raffle/:id/join` | `{ orderId, entries }` | Join raffle with order (up to 6 entries) |

### Admin Endpoints (`/api/admin`) - Requires Admin Role

| Method | Endpoint | Body | Description |
|--------|----------|------|-------------|
| GET | `/` | - | Admin dashboard test |
| POST | `/createproduct` | `{ name, description, category, price, image, stock, measurement, origin, isFeatured? }` | Create product |
| PUT | `/product/update/:id` | `{ name?, description?, price?, stock?, image?, ... }` | Update product |
| DELETE | `/product/:id` | - | Delete product |
| GET | `/products` | - | Get all products (admin view) |
| GET | `/products/featured` | - | Get featured products only |
| PUT | `/product/:id/featured` | `{ featured: Boolean, featuredRank?: Number }` | Set featured status |
| POST | `/featured/order` | `{ order: [productId1, productId2, ...] }` | Reorder featured products |
| GET | `/orders` | - | Get all orders with user details |
| GET | `/order/:id` | - | Get single order details |
| POST | `/order/:id/process` | - | Mark order as Processing |
| POST | `/order/:id/ship` | `{ courierSlug, trackingNumber }` | Create shipment + AfterShip tracking |
| POST | `/reevaluate-orders` | - | Recalculate pending order totals |
| GET | `/sales/statistics` | Query: `?startDate, endDate` | Stripe sales analytics |
| POST | `/remove-background` | `{ image: "base64...", fineEdges?: Boolean }` |
| GET | `/site/config` | - | Get landing page sections |
| PUT | `/site/config` | `{ sections: [...] }` | Update landing page sections |
| POST | `/site/upload-bg` | `{ image: "base64..." }` | Upload landing background |
| DELETE | `/blog/:id` | - | Delete any blog post (admin override) |
| POST | `/raffle/create` | `{ title, prizeDescription, participantLimit, minimumPurchase?, maxwinners?, deadline?, prizeImage? }` | Create new raffle |
| POST | `/raffle/:id/cancel` | - | Cancel active raffle |
| GET | `/raffle/:id` | - | Get raffle details |
| GET | `/raffles` | - | Get all raffles (admin view) |
| POST | `/raffle/:id/draw-winners` | - | Manually draw winners |
| PUT | `/raffle/:id/edit` | `{ title?, prizeDescription?, participantLimit?, minimumPurchase?, maxwinners?, deadline?, prizeImage? }` | Edit active raffle |

### Webhooks (No Auth, Signature Verified)

| Method | Endpoint | Description | Signature Header |
|--------|----------|-------------|------------------|
| POST | `/api/stripe/webhook` | Stripe payment events | `stripe-signature` |
| POST | `/api/aftership/webhook` | AfterShip tracking updates | `aftership-hmac-sha256` |

### Request/Response Examples

**Register:**
```json
POST /api/user/register
{
  "email": "user@example.com",
  "password": "securePassword123",
  "firstname": "John",
  "middlename": "Michael",
  "lastname": "Doe",
  "contact": "+639123456789",
  "address": "123 Main St, Manila, Philippines",
  "dateofbirth": "2000-01-15"
}

Response 200:
{
  "success": true,
  "message": "User registered successfully. Please check your email to verify your account.",
  "data": {
    "_id": "60f7b3b3b3b3b3b3b3b3b3b3",
    "firstname": "John",
    "lastname": "Doe",
    "email": "user@example.com",
    "verified": false,
    "role": "user",
    "age": 24
  }
}
```

**Login:**
```json
POST /api/user/login
{
  "email": "user@example.com",
  "password": "securePassword123"
}

Response 200:
{
  "success": true,
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Checkout (Card Payment):**
```json
POST /protected/checkout
Headers: { Authorization: "Bearer <accessToken>" }
{
  "selectedItems": [
    { "cartId": "cart_item_id_1" },
    { "cartId": "cart_item_id_2" }
  ],
  "region": "Luzon",
  "shippingAddress": "123 Main St, Manila, Philippines",
  "deliveryDate": "2024-12-25",
  "paymentMethod": "Card"
}

Response 200:
{
  "success": true,
  "clientSecret": "pi_3ABC123xyz_secret_DEF456",
  "orderId": "60f7b3b3b3b3b3b3b3b3b3b3"
}
```

**Checkout (Cash on Delivery):**
```json
POST /protected/checkout
Headers: { Authorization: "Bearer <accessToken>" }
{
  "selectedItems": [{ "cartId": "cart_item_id_1" }],
  "region": "Visayas",
  "shippingAddress": "456 Oak Ave, Cebu, Philippines",
  "deliveryDate": "2024-12-26",
  "paymentMethod": "Cash on Delivery"
}

Response 200:
{
  "success": true,
  "orderId": "60f7b3b3b3b3b3b3b3b3b3b4"
}
```

**Rate Product:**
```json
POST /protected/product/60f7b3b3b3b3b3b3b3b3b3b5/rate
Headers: { Authorization: "Bearer <accessToken>" }
{
  "orderId": "60f7b3b3b3b3b3b3b3b3b3b3",
  "rating": {
    "star": 5,
    "review": "Excellent wine, highly recommend!"
  }
}

Response 200:
{
  "success": true,
  "message": "Product rated successfully",
  "product": { ... }
}
```

---

## 🚢 Deployment

### Frontend (Vercel)

1. **Push to GitHub:**
   ```powershell
   git add .
   git commit -m "Deploy frontend"
   git push origin main
   ```

2. **Connect to Vercel:**
   - Import repository at [vercel.com](https://vercel.com)
   - Root directory: `drink-all/`
   - Build command: `npm run build`
   - Output directory: `dist`
   - Framework preset: Vite

3. **Environment Variables:**
   - No env vars needed (API URL hardcoded in `apiService.ts`)
   - Ensure backend CORS allows Vercel domain

4. **Deploy:**
   - Vercel auto-deploys on push to `main`
   - Preview deployments for pull requests
   - Custom domain: `drinkall.vercel.app`

### Backend (Fly.io)

1. **Install Fly CLI:**
   ```powershell
   iwr https://fly.io/install.ps1 -useb | iex
   ```

2. **Login & Launch:**
   ```powershell
   cd backend
   fly auth login
   fly launch
   # Follow prompts, use existing fly.toml
   ```

3. **Set Secrets:**
   ```powershell
   fly secrets set MONGO_URI="mongodb+srv://..."
   fly secrets set STRIPE_API_KEY="sk_live_..."
   fly secrets set STRIPE_WEBHOOK_SECRET="whsec_..."
   fly secrets set AFTERSHIP_API_KEY="..."
   fly secrets set AFTERSHIP_WEBHOOK_SECRET="..."
   fly secrets set CLOUDINARY_CLOUD_NAME="..."
   fly secrets set CLOUDINARY_API_KEY="..."
   fly secrets set CLOUDINARY_API_SECRET="..."
   fly secrets set EMAIL_USER="..."
   fly secrets set EMAIL_PASS="..."
   fly secrets set ACCESS_TOKEN_SECRET="..."
   fly secrets set REFRESH_TOKEN_SECRET="..."
   fly secrets set VERIFY_TOKEN_SECRET="..."
   ```

4. **Deploy:**
   ```powershell
   fly deploy
   ```

5. **Configure Webhooks:**
   - **Stripe:** Add endpoint `https://your-app.fly.dev/api/stripe/webhook`
     - Events: `payment_intent.succeeded`, `payment_intent.payment_failed`, `charge.refunded`
   - **AfterShip:** Add webhook `https://your-app.fly.dev/api/aftership/webhook`
     - Events: All tracking updates

### Database (MongoDB Atlas)

1. Create cluster at [mongodb.com/cloud/atlas](https://www.mongodb.com/cloud/atlas)
2. Add database user with read/write permissions
3. Whitelist IP addresses (`0.0.0.0/0` for Fly.io, or specific IPs)
4. Copy connection string to `MONGO_URI`
5. Collections auto-created on first write:
   - `users`
   - `products`
   - `orders`
   - `blogs`
   - `sections` (landing page builder)
   - `usertokens` (refresh tokens)

---

## 🔒 Security & Compliance

### Security Measures

**Authentication:**
- JWT with short-lived access tokens (15min) and long-lived refresh tokens (7 days)
- Refresh token rotation prevents replay attacks
- Password hashing with bcrypt (10 salt rounds)
- Email verification before account activation

**Data Protection:**
- Environment variables for sensitive credentials
- HTTPS-only in production (enforced by Vercel/Fly.io)
- MongoDB connection string with auth
- Stripe webhook signature verification
- AfterShip webhook HMAC signature verification

**XSS Prevention:**
- DOMPurify sanitizes all user-generated HTML (blog content)
- React escapes JSX by default
- Content Security Policy headers (can be added)

**CSRF Protection:**
- JWT tokens stored in memory (access) and localStorage (refresh)
- SameSite cookies (if using cookies in future)

**Rate Limiting:**
- Not yet implemented (consider adding express-rate-limit)

**Input Validation:**
- Frontend: React form validation with error messages
- Backend: Mongoose schema validation + custom validators

**Age Verification:**
- Server-side age calculation from DOB
- Must be 18+ to register
- ID card upload required for alcohol purchases (stored in Cloudinary)

### Legal Compliance

**Philippine Data Privacy Act (RA 10173):**
- Privacy Policy covers data collection, usage, sharing, retention
- User rights: access, rectification, deletion
- National Privacy Commission contact info provided

**E-Commerce Consumer Act (RA 7394):**
- Product information transparency (description, price, origin)
- Return and refund policy
- Contact information for customer support

**Sin Tax Reform Law (RA 10351):**
- Age verification for alcohol purchases
- Disclaimer about alcohol consumption risks
- Compliance with excise tax (handled by payment processor)

**Terms & Conditions:**
- Legally binding agreement upon registration
- Covers liability, dispute resolution, governing law
- Force majeure clause for unforeseen events

---

## 📝 Development Notes

### Common Issues & Solutions

**Issue:** `Cannot find module @rollup/rollup-linux-x64-gnu`  
**Solution:** Disable optional dependencies:
```powershell
cd drink-all
Remove-Item -Recurse -Force node_modules
Remove-Item -Force package-lock.json
npm install --no-optional
```

**Issue:** Stripe webhook fails locally  
**Solution:** Use Stripe CLI to forward webhooks:
```powershell
stripe listen --forward-to localhost:3000/api/stripe/webhook
# Copy signing secret to STRIPE_WEBHOOK_SECRET
```

**Issue:** CORS errors between frontend and backend  
**Solution:** 
- Ensure `API_BASE_URL` in frontend matches backend URL
- Backend CORS allows frontend origin (check `server.js`)
- For local dev: `http://localhost:5173` already whitelisted

**Issue:** Email verification not sending  
**Solution:** 
- Use Gmail App Password (not regular password)
- Enable "Less secure app access" or create App Password in Google Account
- Check `API_BASE_URL` for correct verification link domain

**Issue:** Images not uploading to Cloudinary  
**Solution:** 
- Verify `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`
- Check image size (max 20MB via Express limit)
- Ensure base64 string is correctly formatted: `data:image/jpeg;base64,...`

**Issue:** AfterShip tracking not updating  
**Solution:**
- Verify `AFTERSHIP_API_KEY` and `AFTERSHIP_WEBHOOK_SECRET`
- Check courier slug matches AfterShip's list (e.g., `jtexpress-ph`)
- Ensure tracking number is correct format
- AfterShip may take time to fetch first update from courier

### Code Quality

- **TypeScript:** Strict mode enabled, no implicit `any`
- **ESLint:** React hooks rules, TypeScript recommended rules
- **Error Handling:** Try-catch blocks with user-friendly messages, no sensitive info leaked
- **Logging:** `console.error` for debugging (consider Winston/Pino for production)
- **XSS Protection:** DOMPurify for all user HTML, React auto-escapes JSX
- **Password Strength:** zxcvbn enforces strong passwords (client-side)

### Performance Optimizations

- **Lazy Loading:** `react-lazy-load-image-component` for product images
- **Code Splitting:** Consider React.lazy() for route-based splitting
- **Debouncing:** Search inputs debounced to reduce API calls (future)
- **Pagination:** Not implemented (add for large catalogs)
- **Caching:** Consider Redis for session storage and frequently accessed data
- **CDN:** Cloudinary serves images via global CDN
- **Database Indexing:** MongoDB indexes on `_id`, `email`, `isFeatured`, `featuredRank`

### Future Enhancements

- [ ] **Wishlist Feature:** Allow users to save products for later
- [ ] **Multi-Currency Support:** USD, EUR, JPY, etc. with exchange rates
- [ ] **Advanced Search:** Price range, origin, rating filters
- [ ] **Pagination:** Products, orders, blogs (infinite scroll or page numbers)
- [ ] **Email Notifications:** Order confirmation, shipping updates, delivery
- [ ] **Recommendation Engine:** Suggest products based on purchase history
- [ ] **Discount Codes & Promotions:** Coupon system with percentage/fixed discounts
- [ ] **Product Variants:** Sizes (330ml, 750ml), flavors
- [ ] **Social Login:** Google, Facebook OAuth
- [ ] **Admin Analytics:** More charts (category breakdown, sales by region)
- [ ] **Inventory Alerts:** Low stock email notifications
- [ ] **Bulk Product Upload:** CSV import for products
- [ ] **Customer Support Chat:** Live chat or chatbot
- [ ] **Mobile App:** React Native for iOS/Android
- [ ] **Progressive Web App:** Offline support, push notifications
- [ ] **A/B Testing:** Landing page variants to optimize conversions
- [ ] **SEO Optimization:** Meta tags, sitemap, structured data

---

## 🤝 Contributing

This is a capstone project. For issues or suggestions:
1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit changes (`git commit -m 'Add AmazingFeature'`)
4. Push to branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

**Coding Standards:**
- Follow existing code style (Prettier config available)
- Write descriptive commit messages
- Add comments for complex logic
- Test changes locally before pushing

---

## 📄 License

This project is developed as a capstone project for educational purposes. All rights reserved.

---

## 👨‍💻 Developer

**Project:** Capstone_DRINKALL  
**Repository:** [github.com/whenzer/Capstone_DRINKALL](https://github.com/whenzer/Capstone_DRINKALL)  
**Live Demo:** [drinkall.vercel.app](https://drinkall.vercel.app)  
**Developer:** whenzer

---

## 🆘 Support

For questions or issues:
- Check the [backend README](backend/README.md) for API documentation
- Check the [frontend README](drink-all/README.md) for UI component details
- Review environment variable setup in this document
- Test with Stripe test cards (`4242 4242 4242 4242`)
- Use AfterShip sandbox for testing tracking

**Contact:**
- Email: Contact via GitHub repository issues
- GitHub: [@whenzer](https://github.com/whenzer)

---

**Built with ❤️ using React, TypeScript, Node.js, Express, MongoDB, Stripe, AfterShip, and Cloudinary**

## 🎨 Design Credits

- **UI/UX:** Custom luxury glass-morphism design with golden accents
- **Icons:** React Icons (Feather, Material) & Tabler Icons
- **Typography:** System fonts with fallbacks
- **Color Scheme:** 
  - Primary: #1a1a1a (Deep charcoal)
  - Secondary: #d4af37 (Metallic gold)
  - Accent: #b8941f (Darker gold)
  - Background: Gradient with glass-morphism effects

---

## 📊 Project Statistics

- **Total Files:** 150+ (frontend + backend)
- **Lines of Code:** ~25,000+ (TypeScript/JavaScript)
- **Components:** 50+ React components
- **API Endpoints:** 60+ routes
- **Database Models:** 6 schemas
- **Legal Documents:** 3 comprehensive modals (Terms, Privacy, FAQ)
- **Development Time:** Capstone project duration
- **Deployment:** Production-ready with CI/CD

---

**End of README** 🍾
