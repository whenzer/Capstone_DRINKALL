# 🍷 DrinkAll - Premium Liquor E-Commerce Platform

A full-stack luxury e-commerce web application for ordering alcoholic and non-alcoholic beverages with integrated payment processing, shipment tracking, and comprehensive admin management.

**Live Demo:** [drinkall.vercel.app](https://drinkall.vercel.app)  
**API Base:** [backend-lively-resonance-7984.fly.dev](https://backend-lively-resonance-7984.fly.dev)

---

## 📋 Table of Contents

- [Overview](#-overview)
- [Key Features](#-key-features)
- [Tech Stack](#-tech-stack)
- [Project Structure](#-project-structure)
- [Getting Started](#-getting-started)
- [Environment Setup](#-environment-setup)
- [Running the Application](#-running-the-application)
- [Architecture](#-architecture)
- [API Documentation](#-api-documentation)
- [Frontend Features](#-frontend-features)
- [Admin Panel](#-admin-panel)
- [Payment & Shipping](#-payment--shipping)
- [Deployment](#-deployment)
- [Development Notes](#-development-notes)

---

## 🎯 Overview

DrinkAll is a sophisticated e-commerce platform specializing in alcoholic beverages (beer, wine, spirits) and non-alcoholic drinks. The platform features a luxury glass-morphism design aesthetic, real-time inventory management, secure payment processing via Stripe, automated shipment tracking through AfterShip, and a powerful admin dashboard for catalog and order management.

### Target Audience
- Adult consumers (18+) seeking premium beverage purchases
- Business administrators managing inventory, orders, and analytics

### Business Logic
- **Age Verification:** Server-side enforcement (18+ for alcohol purchases)
- **Regional Shipping:** Dynamic fees based on Philippine regions (Luzon, Visayas, Mindanao)
- **Payment Options:** Credit/Debit Card (Stripe) or Cash on Delivery
- **Order Lifecycle:** Pending → Paid → Processing → Shipped → In Transit → Delivered
- **Product Ratings:** Available only after order delivery (prevents fake reviews)

---

## ✨ Key Features

### Customer Features
- **Product Browsing:** Filter by category (beer, wine, spirits, non-alcoholic), search, and view detailed product pages
- **Shopping Cart:** Add/remove items, adjust quantities with real-time price calculation
- **Secure Checkout:** Integrated Stripe payment with optional Cash on Delivery
- **Order Tracking:** Real-time shipment tracking via AfterShip integration
- **Product Reviews:** Rate and review products post-delivery (5-star system)
- **User Authentication:** JWT-based auth with email verification and refresh tokens
- **Purchase History:** View all past orders with receipt downloads
- **Blog & Mini-Game:** Engaging content and interactive mini-game for user retention

### Admin Features
- **Dashboard Analytics:** Sales statistics with Chart.js visualizations
- **Product Management:** Create, update, delete products with Cloudinary image hosting
- **Background Removal:** AI-powered image background removal for product photos
- **Order Management:** View, process, and ship orders with status tracking
- **Inventory Control:** Real-time stock management with automatic deduction on purchase
- **Featured Products:** Set and reorder featured products for homepage display
- **Sales Reports:** Date-range filtering with detailed transaction breakdowns
- **Shipment Creation:** Direct AfterShip tracking creation from admin panel

---

## 🛠 Tech Stack

### Frontend (`drink-all/`)
| Technology | Purpose |
|------------|---------|
| **React 18** | UI component library |
| **TypeScript** | Type-safe development |
| **Vite** | Fast build tool and dev server |
| **React Router v7** | Client-side routing |
| **Framer Motion** | Smooth animations and transitions |
| **Stripe.js & React Stripe** | Payment processing UI |
| **Chart.js** | Sales analytics visualization |
| **Mantine UI & Tiptap** | Rich text editor for blog posts |
| **React Hot Toast** | User notifications |
| **DOMPurify** | XSS protection for user-generated content |
| **React Icons & Tabler Icons** | Icon library |
| **React Lazy Load Image** | Performance-optimized image loading |

### Backend (`backend/`)
| Technology | Purpose |
|------------|---------|
| **Node.js & Express** | RESTful API server |
| **MongoDB & Mongoose** | NoSQL database with ODM |
| **JWT** | Authentication (access + refresh tokens) |
| **Bcrypt** | Password hashing |
| **Stripe API** | Payment processing and webhooks |
| **AfterShip SDK** | Shipment tracking and webhooks |
| **Cloudinary** | Image hosting and AI background removal |
| **Nodemailer** | Email verification system |
| **CORS** | Cross-origin resource sharing |

### DevOps & Deployment
- **Vercel** - Frontend hosting
- **Fly.io** - Backend deployment (Docker)
- **MongoDB Atlas** - Cloud database
- **Cloudinary** - CDN for images
- **Stripe** - Payment infrastructure
- **AfterShip** - Logistics API

---

## 📁 Project Structure

```
Capstone_DRINKALL/
├── backend/                      # Express API server
│   ├── server.js                 # Main entry point
│   ├── package.json              # Backend dependencies
│   ├── Dockerfile                # Container configuration
│   ├── fly.toml                  # Fly.io deployment config
│   ├── config/
│   │   ├── db.js                 # MongoDB connection
│   │   └── cloudinary.js         # Cloudinary setup
│   ├── middleware/
│   │   ├── auth.token.js         # JWT verification
│   │   ├── auth.admin.js         # Admin role enforcement
│   │   └── auth.login.js         # Login validation
│   ├── models/
│   │   ├── user.model.js         # User schema (cart, orders, age)
│   │   ├── product.model.js      # Product schema (ratings)
│   │   ├── order.model.js        # Order schema (lifecycle)
│   │   ├── user.token.model.js   # Refresh tokens (7-day TTL)
│   │   ├── blog.model.js         # Blog posts
│   │   └── siteconfig.model.js   # Featured products config
│   ├── controllers/              # Business logic
│   │   ├── user.controller.js    # Auth, cart, checkout
│   │   ├── product.controller.js # Product CRUD
│   │   ├── order.controller.js   # Order management
│   │   ├── admin.controller.js   # Admin operations
│   │   ├── stripe.controller.js  # Payment processing
│   │   ├── aftership.controller.js # Shipment tracking
│   │   ├── blog.controller.js    # Blog management
│   │   └── landing.controller.js # Homepage data
│   └── routes/                   # API endpoints
│       ├── user.route.js         # /api/user/*
│       ├── admin.route.js        # /api/admin/* (protected)
│       ├── shop.route.js         # /shop/* (public)
│       ├── stripe.route.js       # /api/stripe/* (webhook)
│       ├── aftership.route.js    # /api/aftership/* (webhook)
│       ├── blog.route.js         # /api/blog/*
│       ├── protected.route.js    # /protected/* (auth)
│       └── landing.route.js      # /landing/* (public)
│
├── drink-all/                    # React frontend
│   ├── index.html                # Entry HTML
│   ├── package.json              # Frontend dependencies
│   ├── vite.config.ts            # Vite configuration
│   ├── tsconfig.json             # TypeScript config
│   ├── vercel.json               # Vercel deployment
│   ├── src/
│   │   ├── main.tsx              # React entry point
│   │   ├── App.tsx               # Route configuration
│   │   ├── pages/                # Main application pages
│   │   │   ├── LandingPage.tsx   # Homepage with featured products
│   │   │   ├── ShopPage.tsx      # Product catalog with filters
│   │   │   ├── ProductPage.tsx   # Individual product view
│   │   │   ├── CartPage.tsx      # Shopping cart
│   │   │   ├── CheckoutPage.tsx  # Payment & shipping
│   │   │   ├── ThankYouPage.tsx  # Order confirmation
│   │   │   ├── PurchasesPage.tsx # Order history
│   │   │   ├── BlogPage.tsx      # Blog posts
│   │   │   └── MiniGame.tsx      # Interactive game
│   │   ├── admin/                # Admin panel (role-protected)
│   │   │   ├── AdminLayout.tsx   # Admin route wrapper
│   │   │   ├── AdminDashboard.tsx # Analytics overview
│   │   │   ├── AdminProducts.tsx  # Product management
│   │   │   ├── AdminOrders.tsx    # Order management
│   │   │   ├── AdminOrderDetail.tsx # Order details
│   │   │   ├── ProductModal.tsx   # Product editor
│   │   │   ├── ShipModal.tsx      # Shipment creator
│   │   │   └── SalesChart.tsx     # Chart.js integration
│   │   ├── components/           # Reusable components
│   │   │   ├── GlobalHeader.tsx  # Navigation bar
│   │   │   ├── GlobalFooter.tsx  # Footer
│   │   │   ├── ProductModal.tsx  # Product quick view
│   │   │   ├── RatingModal.tsx   # Review submission
│   │   │   ├── InfoModal.tsx     # General modals
│   │   │   ├── SafeContent.tsx   # XSS-safe HTML renderer
│   │   │   └── Skeleton.tsx      # Loading states
│   │   ├── styles/               # CSS modules & stylesheets
│   │   │   ├── landingPage.css
│   │   │   ├── shop.css          # Luxury glass-morphism styles
│   │   │   ├── cart.css
│   │   │   ├── checkout.css
│   │   │   ├── admin.css
│   │   │   └── animations.css    # Framer Motion configs
│   │   └── utils/                # Helper functions
│   │       ├── api.ts            # Fetch wrappers
│   │       └── auth.ts           # Token management
│   └── public/                   # Static assets
│
└── README.md                     # This file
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
- `drink-all/src/utils/api.ts` - Update the `API_BASE_URL` constant

For local development, ensure backend runs on `http://localhost:3000` (already configured in CORS).

---

## ▶️ Running the Application

### Development Mode

**Terminal 1 - Backend:**
```powershell
cd backend
npm run dev
# Server runs on http://localhost:3000
```

**Terminal 2 - Frontend:**
```powershell
cd drink-all
npm run dev
# App runs on http://localhost:5173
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
```

**Backend:**
```powershell
cd backend
# Deploy using Dockerfile or direct Node.js
node server.js
```

---

## 🏗 Architecture

### Authentication Flow

```
1. User Registration
   ↓
2. Email Verification Link Sent (24h expiry)
   ↓
3. User Clicks Link → Account Verified
   ↓
4. Login → Returns Access Token (15min) + Refresh Token (7 days)
   ↓
5. Access Token stored in memory, Refresh Token in localStorage
   ↓
6. Expired Access Token → Auto-refresh via /api/user/token
   ↓
7. Logout → Refresh Token deleted from DB
```

### Order Lifecycle

```
PENDING → [Payment Method Decision]
           ├─ Card Payment → PAID (via Stripe webhook)
           └─ Cash on Delivery → PENDING
                    ↓
              PROCESSING (admin marks)
                    ↓
              SHIPPED (admin creates AfterShip tracking)
                    ↓
              IN TRANSIT (AfterShip webhook)
                    ↓
              OUT FOR DELIVERY (AfterShip webhook)
                    ↓
              DELIVERED (AfterShip webhook, sets deliveryDate)
                    ↓
              [User can now rate products]
```

### Data Relationships

```
User ──┬─→ Cart (embedded array of {productId, quantity})
       ├─→ Orders (reference array)
       └─→ Reviews (via Order → Product → Ratings)

Product ──→ Ratings (embedded array of {orderId, userId, star, review})

Order ──┬─→ User (reference)
        ├─→ Items (array of {productId, quantity, price, rated})
        └─→ Payment/Tracking (Stripe PI ID, AfterShip tracking #)
```

---

## 📡 API Documentation

### Base URLs
- **Production:** `https://backend-lively-resonance-7984.fly.dev`
- **Local:** `http://localhost:3000`

### Public Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/` | API health check |
| GET | `/landing/` | Homepage data (top products, categories) |
| GET | `/shop/products` | All products with ratings |
| GET | `/shop/products/:id` | Single product details |
| GET | `/shop/category/:category` | Products filtered by category |

### Authentication Endpoints (`/api/user`)

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/register` | - | Create account (sends verification email) |
| POST | `/login` | - | Login (returns access + refresh tokens) |
| POST | `/token` | - | Refresh access token |
| DELETE | `/logout` | - | Delete refresh token |
| GET | `/verify/:token` | - | Verify email address |
| POST | `/resend-verification` | - | Resend verification email |

### User Endpoints (`/protected`) - Requires JWT

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/add-to-cart` | Add item to cart |
| GET | `/view-cart` | Get cart with product details |
| PUT | `/update-cart-item/:id` | Update item quantity |
| DELETE | `/remove-from-cart/:id` | Remove item from cart |
| POST | `/checkout` | Create order (returns Stripe clientSecret if card payment) |
| POST | `/pay-existing-order/:orderId` | Get payment intent for existing order |
| GET | `/orders` | Get user's order history |
| GET | `/order-receipt/:orderId` | Get Stripe receipt URL |
| GET | `/track-shipment/:orderId` | Get AfterShip tracking info |
| POST | `/product/:productId/rate` | Submit product review (requires delivered order) |

### Admin Endpoints (`/api/admin`) - Requires Admin Role

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/createproduct` | Create product (uploads image to Cloudinary) |
| PUT | `/product/update/:id` | Update product |
| DELETE | `/product/:id` | Delete product |
| GET | `/products` | Get all products (admin view) |
| GET | `/orders` | Get all orders with user details |
| GET | `/order/:id` | Get single order details |
| POST | `/order/:id/process` | Mark order as processing |
| POST | `/order/:id/ship` | Create shipment & AfterShip tracking |
| GET | `/sales/statistics` | Sales analytics (date range filter) |
| POST | `/remove-background` | AI background removal for images |
| PUT | `/product/:id/featured` | Set product as featured |
| GET | `/products/featured` | Get featured products |
| POST | `/featured/order` | Reorder featured products |
| GET | `/site/config` | Get site configuration |

### Webhooks (No Auth)

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/stripe/webhook` | Stripe payment events (uses webhook secret) |
| POST | `/api/aftership/webhook` | AfterShip tracking updates (uses webhook secret) |

### Request/Response Examples

**Login:**
```json
// POST /api/user/login
{
  "email": "user@example.com",
  "password": "securepassword"
}

// Response
{
  "success": true,
  "accessToken": "eyJhbGciOiJIUzI1NiIs...",
  "refreshToken": "eyJhbGciOiJIUzI1NiIs..."
}
```

**Checkout:**
```json
// POST /protected/checkout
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

// Response (Card Payment)
{
  "success": true,
  "clientSecret": "pi_xxx_secret_yyy",
  "orderId": "order_id_here"
}
```

---

## 💎 Frontend Features

### Design System - Luxury Glass Morphism

The entire UI follows a premium aesthetic with:
- **Glass Effects:** `backdrop-filter: blur(10px)` with semi-transparent backgrounds
- **Golden Accents:** `#d4af37` (metallic gold) for CTAs, borders, and highlights
- **Smooth Animations:** Framer Motion for page transitions, hover states, and entrance effects
- **Custom Scrollbars:** Sleek gold-themed scrollbars with `::-webkit-scrollbar` styling
- **Responsive Design:** Mobile-first approach with breakpoints at 1024px

### Key UI Components

#### ProductModal
- Quick view with image gallery, description, and reviews
- Staggered entrance animations using Framer Motion
- Glass-morphic review cards with 5-star rating display
- Add to cart with quantity selector

#### ProductPage (`/product/:id`)
- **Desktop:** Grid layout with large image, details panel, and vertical review section
- **Mobile:** Vertical stack with fixed header and back navigation
- Lazy-loaded images for performance
- Golden star containers for ratings
- Smooth scroll animations

#### ShopPage
- Category filter buttons (All, Beer, Wine, Spirits, Non-Alcoholic)
- Product grid with hover effects
- "View Details" modal integration
- Real-time cart badge updates

#### CartPage
- Itemized list with quantity controls
- Subtotal calculation with shipping preview
- Remove items with confirmation
- Proceed to checkout button

#### CheckoutPage
- Stripe Elements integration for card payments
- Region selector (Luzon/Visayas/Mindanao) with automatic shipping fee
- Delivery date picker
- Payment method toggle (Card/Cash on Delivery)
- Age verification for alcohol purchases

#### AdminDashboard
- Sales chart with Chart.js (date range filtering)
- Quick stats: Total Sales, Orders, Average Order Value
- Transaction table with Stripe metadata

#### AdminProducts
- Product table with inline editing
- Image upload with Cloudinary integration
- Background removal tool (AI-powered)
- Featured products management with drag-to-reorder

#### AdminOrders
- Order list with status filters
- Quick actions: Process, Ship, View Details
- AfterShip integration for tracking creation
- Order details modal with item breakdown

### State Management
- **Authentication:** JWT stored in memory + localStorage for refresh token
- **Cart:** Synced with backend user cart
- **User Data:** Fetched on protected routes via `/protected/dashboard`
- **Modals:** React state with conditional rendering

### Image Handling
- **Blog Posts:** Base64 encoding → Cloudinary upload → Store URLs
- **Products:** Base64 data URL → Cloudinary folder `drinkall_products`
- **Background Removal:** Cloudinary AI add-on for transparent PNGs

---

## 🔧 Admin Panel

### Access Control
1. Log in with an admin account (backend sets `role: 'admin'`)
2. Header shows "Admin Dashboard" link in user menu
3. Navigate to `/admin/*` routes

### Admin Capabilities

#### Dashboard (`/admin`)
- **Sales Chart:** Line graph showing daily sales over selected date range
- **Statistics Cards:** 
  - Total Sales (net revenue after refunds)
  - Total Orders (count)
  - Average Order Value
- **Transaction Table:** All Stripe payments with metadata, refund status, receipt links

#### Products (`/admin/products`)
- **Create Product:**
  - Name, description, category, price, measurement, origin, stock
  - Image upload (base64 → Cloudinary)
  - Background removal option
- **Edit Product:**
  - Update any field
  - Replace image (deletes old Cloudinary asset)
- **Delete Product:**
  - Removes product and cleans up pending orders
- **Featured Products:**
  - Set/unset featured status
  - Reorder featured products for homepage display

#### Orders (`/admin/orders`)
- **View All Orders:**
  - Searchable table with user info, items, total, status
  - Filter by status (Pending, Paid, Processing, Shipped, etc.)
- **Order Actions:**
  - **Process:** Mark as Processing (requires Paid status)
  - **Ship:** Create AfterShip tracking (requires courier slug + tracking #)
  - **View Details:** Full order breakdown with user contact info
- **Re-evaluate Orders:**
  - Recalculates totals for Pending orders
  - Removes deleted products from order items

---

## 💳 Payment & Shipping

### Stripe Integration

**Payment Flow:**
1. User selects items and proceeds to checkout
2. Frontend receives `clientSecret` from `/protected/checkout`
3. Stripe Elements collects card details
4. Frontend confirms payment with Stripe
5. Stripe webhook triggers `/api/stripe/webhook`
6. Order status updated to `Paid`

**Webhook Events:**
- `payment_intent.succeeded` → Order status = `Paid`
- `payment_intent.payment_failed` → Order status = `Payment Failed`
- `charge.refunded` → Order status = `Refunded`

**Testing:**
- Use Stripe test card: `4242 4242 4242 4242`
- Any future expiry date, any CVC

### AfterShip Integration

**Shipment Tracking Flow:**
1. Admin processes order (status → `Processing`)
2. Admin ships order via `/api/admin/order/:id/ship`
   - Selects courier (e.g., `jtexpress-ph`, `ninjavan-ph`)
   - Enters tracking number
3. Backend creates AfterShip tracking
4. Order status → `Shipped`
5. AfterShip sends webhook updates as shipment progresses
6. Order status auto-updates: `In Transit` → `Out For Delivery` → `Delivered`

**User Tracking:**
- Users view tracking on `/purchases` page
- Click "Track Shipment" to see latest AfterShip status

### Regional Shipping Fees (Philippines)
- **Luzon:** ₱100
- **Visayas:** ₱200
- **Mindanao:** ₱250

Fees are added to `totalAmount` during checkout.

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

3. **Environment Variables:**
   - No env vars needed (API URL is hardcoded in code)
   - Ensure CORS allows Vercel domain in backend

4. **Deploy:**
   - Vercel auto-deploys on push to main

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
   fly secrets set AFTERSHIP_API_KEY="..."
   # Set all .env variables as secrets
   ```

4. **Deploy:**
   ```powershell
   fly deploy
   ```

5. **Configure Webhooks:**
   - **Stripe:** Add endpoint `https://your-app.fly.dev/api/stripe/webhook`
   - **AfterShip:** Add webhook `https://your-app.fly.dev/api/aftership/webhook`

### Database (MongoDB Atlas)

1. Create cluster at [mongodb.com/cloud/atlas](https://www.mongodb.com/cloud/atlas)
2. Add database user and whitelist IP (`0.0.0.0/0` for Fly.io)
3. Copy connection string to `MONGO_URI`

---

## 📝 Development Notes

### Common Issues & Solutions

**Issue:** `Cannot find module @rollup/rollup-linux-x64-gnu`  
**Solution:** Disable optional dependencies in frontend:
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
```

**Issue:** CORS errors between frontend and backend  
**Solution:** Ensure `API_BASE_URL` in frontend matches backend URL, and backend CORS allows frontend origin.

**Issue:** Email verification not sending  
**Solution:** 
- Ensure Gmail App Password is correct (not regular password)
- Check `API_BASE_URL` is set correctly for verification links

**Issue:** Images not uploading to Cloudinary  
**Solution:** Verify `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` are set correctly.

### Code Quality

- **TypeScript:** Strict mode enabled in frontend
- **ESLint:** React and TypeScript rules configured
- **Error Handling:** Try-catch blocks with user-friendly error messages
- **XSS Protection:** DOMPurify sanitizes blog content before rendering
- **Password Strength:** Enforced with zxcvbn library

### Performance Optimizations

- **Lazy Loading:** `react-lazy-load-image-component` for images
- **Code Splitting:** React.lazy() for route-based splitting (can be added)
- **Debouncing:** Search inputs debounced to reduce API calls
- **Pagination:** Not implemented (consider for large catalogs)

### Security Measures

- **JWT Expiry:** Access tokens expire in 15 minutes
- **Refresh Token Rotation:** Refresh tokens have 7-day TTL with auto-cleanup
- **Password Hashing:** Bcrypt with salt rounds
- **Admin Verification:** Middleware checks `role === 'admin'`
- **Age Verification:** Server-side enforcement (DOB → calculated age)
- **Webhook Signatures:** Stripe and AfterShip webhooks verified with secrets

### Future Enhancements

- [ ] Wishlist feature
- [ ] Multi-currency support
- [ ] Advanced search with filters (price range, origin, rating)
- [ ] Pagination for products and orders
- [ ] Email notifications for order status updates
- [ ] Product recommendations based on purchase history
- [ ] Admin analytics dashboard with more metrics
- [ ] Product variants (sizes, flavors)
- [ ] Discount codes and promotions
- [ ] Social login (Google, Facebook)

---

## 🤝 Contributing

This is a capstone project. For issues or suggestions:
1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit changes (`git commit -m 'Add AmazingFeature'`)
4. Push to branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

## 📄 License

This project is developed as a capstone project for educational purposes.

---

## 👨‍💻 Developer

**Project:** Capstone_DRINKALL  
**Repository:** [github.com/whenzer/Capstone_DRINKALL](https://github.com/whenzer/Capstone_DRINKALL)  
**Live Demo:** [drinkall.vercel.app](https://drinkall.vercel.app)

---

## 🆘 Support

For questions or issues:
- Check the [backend README](backend/README.md) for detailed API documentation
- Check the [admin README](drink-all/ADMIN_README.md) for admin panel specifics
- Review `.env.example` files for environment variable setup
- Test with Stripe test cards and AfterShip sandbox before going live

---

**Built with ❤️ using React, Node.js, and modern web technologies**
