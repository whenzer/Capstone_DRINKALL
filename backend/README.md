# 🚀 DrinkAll Backend API

**Production URL:** [backend-lively-resonance-7984.fly.dev](https://backend-lively-resonance-7984.fly.dev)  
**Frontend:** [drinkall.vercel.app](https://drinkall.vercel.app)

The DrinkAll backend is a RESTful API server built with Node.js, Express, and MongoDB. It provides comprehensive e-commerce functionality including user authentication, product catalog management, shopping cart, checkout with Stripe payments, order tracking with AfterShip, and a full-featured admin panel.

---

## 📋 Table of Contents

- [Tech Stack](#-tech-stack)
- [Features](#-features)
- [Quick Start](#-quick-start)
- [Environment Setup](#-environment-setup)
- [Architecture](#-architecture)
- [API Endpoints](#-api-endpoints)
- [Authentication](#-authentication)
- [Data Models](#-data-models)
- [Webhooks](#-webhooks)
- [Deployment](#-deployment)
- [Development Tips](#-development-tips)

---

## 🛠 Tech Stack

| Technology | Version | Purpose |
|------------|---------|---------|
| **Node.js** | 18+ | JavaScript runtime |
| **Express** | 5.1.0 | Web framework |
| **MongoDB** | 8.18.2 | NoSQL database |
| **Mongoose** | 8.18.2 | MongoDB ODM |
| **JWT** | 9.0.2 | Authentication tokens |
| **Bcrypt** | 6.0.0 | Password hashing |
| **Stripe** | 19.1.0 | Payment processing |
| **AfterShip** | 14.0.0 | Shipment tracking |
| **Cloudinary** | 2.7.0 | Image hosting & processing |
| **Nodemailer** | 7.0.9 | Email service |
| **CORS** | 2.8.5 | Cross-origin requests |
| **Dotenv** | 17.2.2 | Environment variables |

---

## ✨ Features

### Core Functionality
- **User Authentication:** JWT-based auth with access + refresh tokens
- **Email Verification:** Nodemailer integration for account verification
- **Shopping Cart:** User-specific cart with quantity management
- **Product Catalog:** CRUD operations with categories and ratings
- **Checkout:** Multi-step checkout with region-based shipping fees
- **Payment Processing:** Stripe integration (Card + Cash on Delivery)
- **Order Management:** Complete order lifecycle tracking
- **Shipment Tracking:** AfterShip integration for real-time tracking
- **Product Reviews:** 5-star rating system (post-delivery only)
- **Admin Panel:** Full admin dashboard with analytics

### Business Logic
- **Age Verification:** Server-side enforcement (18+ for alcohol)
- **Regional Shipping:** Dynamic fees (Luzon: ₱100, Visayas: ₱200, Mindanao: ₱250)
- **Stock Management:** Automatic deduction on purchase
- **Order Status Workflow:** Pending → Paid → Processing → Shipped → Delivered
- **Webhook Integration:** Automatic status updates from Stripe and AfterShip

### Media & Content
- **Image Upload:** Base64 to Cloudinary conversion
- **Background Removal:** AI-powered Cloudinary add-on
- **Blog Management:** Rich content with image handling
- **Featured Products:** Homepage product configuration
---

## 🚀 Quick Start

### Prerequisites

- **Node.js** v18+ ([Download](https://nodejs.org/))
- **npm** v9+ (comes with Node.js)
- **MongoDB** cluster ([MongoDB Atlas](https://www.mongodb.com/cloud/atlas))
- **Stripe** account ([Dashboard](https://dashboard.stripe.com/))
- **AfterShip** account ([AfterShip](https://www.aftership.com/))
- **Cloudinary** account ([Cloudinary](https://cloudinary.com/))
- **Gmail** with App Password ([Setup Guide](https://support.google.com/accounts/answer/185833))

### Installation

```powershell
# Navigate to backend directory
cd backend

# Install dependencies
npm install
```

### Running Development Server

```powershell
npm run dev
# Server runs on http://localhost:3000
```

### CORS Configuration

The server allows requests from:
- `http://localhost:3000`
- `http://localhost:5173` (Vite dev server)
- `http://localhost:5174`
- `https://drinkall.vercel.app` (production)

---

## 🔐 Environment Setup

### Required Environment Variables

Create a `.env` file in the `backend/` directory:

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

### Variable Descriptions

| Variable | Description |
|----------|-------------|
| `PORT` | Server port (default: 3000) |
| `API_BASE_URL` | Base URL for email verification links |
| `MONGO_URI` | MongoDB connection string |
| `ACCESS_TOKEN_SECRET` | Secret for access JWT (15min expiry) |
| `REFRESH_TOKEN_SECRET` | Secret for refresh JWT (7 day expiry) |
| `VERIFY_TOKEN_SECRET` | Secret for email verification tokens |
| `EMAIL_USER` | Gmail address for sending emails |
| `EMAIL_PASS` | Gmail app password (not regular password) |
| `STRIPE_API_KEY` | Stripe secret key (sk_test_* or sk_live_*) |
| `STRIPE_WEBHOOK_SECRET` | Stripe webhook signing secret |
| `AFTERSHIP_API_KEY` | AfterShip API key |
| `AFTERSHIP_WEBHOOK_SECRET` | AfterShip webhook secret |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary cloud name |
| `CLOUDINARY_API_KEY` | Cloudinary API key |
| `CLOUDINARY_API_SECRET` | Cloudinary API secret |

---

## 🏗 Architecture

### Directory Structure

```
backend/
├── server.js                 # Application entry point
├── package.json              # Dependencies and scripts
├── Dockerfile                # Docker container configuration
├── fly.toml                  # Fly.io deployment config
│
├── config/
│   ├── db.js                 # MongoDB connection setup
│   └── cloudinary.js         # Cloudinary configuration
│
├── middleware/
│   ├── auth.token.js         # JWT access token verification
│   ├── auth.admin.js         # Admin role enforcement
│   └── auth.login.js         # Login credentials validation
│
├── models/
│   ├── user.model.js         # User schema (cart, orders, age)
│   ├── product.model.js      # Product schema (ratings, stock)
│   ├── order.model.js        # Order schema (lifecycle, totals)
│   ├── user.token.model.js   # Refresh tokens (7-day TTL)
│   ├── blog.model.js         # Blog posts
│   └── siteconfig.model.js   # Site configuration (featured products)
│
├── controllers/              # Business logic
│   ├── user.controller.js    # Auth, registration, cart
│   ├── product.controller.js # Product CRUD operations
│   ├── order.controller.js   # Order management
│   ├── admin.controller.js   # Admin operations
│   ├── stripe.controller.js  # Payment processing
│   ├── aftership.controller.js # Shipment tracking
│   ├── blog.controller.js    # Blog management
│   ├── cart.controller.js    # Cart operations
│   └── landing.controller.js # Homepage data
│
└── routes/                   # API endpoint definitions
    ├── user.route.js         # /api/user/* (auth, registration)
    ├── admin.route.js        # /api/admin/* (protected, admin only)
    ├── shop.route.js         # /shop/* (public product endpoints)
    ├── stripe.route.js       # /api/stripe/* (webhook)
    ├── aftership.route.js    # /api/aftership/* (webhook)
    ├── blog.route.js         # /api/blog/* (blog management)
    ├── protected.route.js    # /protected/* (authenticated users)
    └── landing.route.js      # /landing/* (public homepage data)

  ### Legacy address migration

  The system previously stored a single freeform `address` string on the `User` model at account creation. The app now uses a structured `shippingAddresses` array (objects with street/city/province/zipcode/country/lat/lon) and no longer accepts or stores a top-level `address` field during registration.

  A migration helper script is provided to migrate legacy top-level addresses into `shippingAddresses` for existing users who don't already have saved addresses:

  - File: `backend/scripts/migrate_legacy_addresses.js`
  - Usage (DRY-RUN): `node scripts/migrate_legacy_addresses.js`
  - Usage (commit): `node scripts/migrate_legacy_addresses.js --commit`

  Always back up your database before running the migration with `--commit`.
```

### Application Flow

1. **server.js** bootstraps the application:
   - Loads environment variables
   - Connects to MongoDB
   - Configures Cloudinary
   - Registers middleware (CORS, JSON parser)
   - Mounts route handlers
   - Starts Express server

2. **Routes** map HTTP endpoints to controllers
3. **Middleware** handles authentication and authorization
4. **Controllers** implement business logic
5. **Models** define data schemas and interactions

---

## 📡 API Endpoints

### Base URLs
- **Production:** `https://backend-lively-resonance-7984.fly.dev`
- **Local:** `http://localhost:3000`

### Public Endpoints

| Method | Endpoint | Description | Response |
|--------|----------|-------------|----------|
| GET | `/` | Health check | `{ message: "Welcome to DrinkAll API" }` |
| GET | `/landing/` | Homepage data | Featured products + categories |
| GET | `/shop/products` | All products | Products with ratings populated |
| GET | `/shop/products/:id` | Single product | Product details with reviews |
| GET | `/shop/category/:category` | Category products | Filtered product list |

### Authentication (`/api/user`)

| Method | Endpoint | Body | Description |
|--------|----------|------|-------------|
| POST | `/register` | `{ firstname, lastname, email, password, contact, dateofbirth }` | Create account + send verification email (delivery addresses are added during checkout) |
| POST | `/login` | `{ email, password }` | Login (returns access + refresh tokens) |
| POST | `/token` | `{ refreshToken }` | Refresh access token |
| DELETE | `/logout` | `{ token }` | Delete refresh token |
| GET | `/verify/:token` | - | Verify email address |
| POST | `/resend-verification` | `{ email }` | Resend verification email |

### Protected User Endpoints (`/protected`)
*Requires: `Authorization: Bearer <accessToken>`*

#### Cart Management
| Method | Endpoint | Body | Description |
|--------|----------|------|-------------|
| POST | `/add-to-cart` | `{ productId, quantity }` | Add item to cart |
| GET | `/view-cart` | - | Get cart with product details |
| PUT | `/update-cart-item/:id` | `{ quantity }` | Update item quantity |
| DELETE | `/remove-from-cart/:id` | - | Remove item from cart |
| DELETE | `/delete-cart/:cartId` | - | Delete specific cart item |

#### Checkout & Orders
| Method | Endpoint | Body | Description |
|--------|----------|------|-------------|
| POST | `/checkout` | `{ selectedItems, region, shippingAddress, deliveryDate?, paymentMethod? }` | Create order (returns Stripe clientSecret if card) |
| POST | `/pay-existing-order/:orderId` | - | Get payment intent for existing order |
| GET | `/orders` | - | Get user's order history |
| GET | `/order-receipt/:orderId` | - | Get Stripe receipt URL |
| GET | `/track-shipment/:orderId` | - | Get AfterShip tracking info |

#### Reviews
| Method | Endpoint | Body | Description |
|--------|----------|------|-------------|
| POST | `/product/:productId/rate` | `{ orderId, star, review? }` | Submit product review (delivered orders only) |

### Admin Endpoints (`/api/admin`)
*Requires: `Authorization: Bearer <accessToken>` + admin role*

#### Product Management
| Method | Endpoint | Body | Description |
|--------|----------|------|-------------|
| POST | `/createproduct` | `{ name, description, category, price, measurement, origin, stock, image }` | Create product (base64 image) |
| PUT | `/product/update/:id` | Product fields | Update product |
| DELETE | `/product/:id` | - | Delete product |
| GET | `/products` | - | Get all products (admin view) |
| PUT | `/product/:id/featured` | `{ featured }` | Set featured status |
| GET | `/products/featured` | - | Get featured products |
| POST | `/featured/order` | `{ productIds }` | Reorder featured products |

#### Order Management
| Method | Endpoint | Body | Description |
|--------|----------|------|-------------|
| GET | `/orders` | - | Get all orders with user details |
| GET | `/order/:id` | - | Get single order details |
| POST | `/order/:id/process` | - | Mark order as Processing |
| POST | `/order/:id/ship` | `{ slug, trackingNumber }` | Create shipment + AfterShip tracking |
| POST | `/reevaluate-orders` | - | Recalculate totals for pending orders |

#### Analytics
| Method | Endpoint | Query | Description |
|--------|----------|-------|-------------|
| GET | `/sales/statistics` | `?startDate=YYYY-MM-DD&endDate=YYYY-MM-DD` | Sales analytics with chart data |

#### Media
| Method | Endpoint | Body | Description |
|--------|----------|------|-------------|
| POST | `/remove-background` | `{ image, folder? }` |

### Blog Endpoints (`/api/blog`)

| Method | Endpoint | Body | Description |
|--------|----------|------|-------------|
| GET | `/posts` | - | Get all blog posts |
| POST | `/create` | `{ title, content, image, imageUrls }` | Create blog post |
| POST | `/upload-images` | `{ base64Images }` | Upload images to Cloudinary |

---

## 🔐 Authentication

### JWT Token System

**Access Token:**
- **Expiry:** 15 minutes
- **Usage:** Sent in `Authorization: Bearer <token>` header
- **Payload:** `{ _id, email, role }`
- **Purpose:** Authenticate API requests

**Refresh Token:**
- **Expiry:** 7 days
- **Storage:** Server-side in `user.token` collection
- **Purpose:** Generate new access tokens without re-login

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
5. Client stores tokens (access in memory, refresh in localStorage)
   ↓
6. API requests use: Authorization: Bearer <accessToken>
   ↓
7. Access Token expires → Client calls /api/user/token with refreshToken
   ↓
8. Server validates refresh token → Returns new accessToken
   ↓
9. Logout → Refresh token deleted from DB
```

### Admin Authorization

- Admin routes require `role === 'admin'` in JWT payload
- Middleware chain: `authenticateToken` → `authenticateAdmin`
- Non-admin users receive 403 Forbidden

### Email Verification

- Registration sends verification link: `API_BASE_URL/api/user/verify/:token`
- Token expires in 24 hours
- Unverified users cannot login

---

## 📊 Data Models

- User
  - firstname, middlename?, lastname, email (unique), password (bcrypt), verified, contact, dateofbirth, role: 'user'|'admin', age (derived pre-save)
  - cart: [{ item: ProductId, quantity }]
  - orders: [OrderId]
- Product
  - name, description,
  - category (legacy) and/or meta: { category, subcategory?, collection?, tags?[] }
  - price, image (Cloudinary URL), stock, rating (avg 0..5),
  - measurement: string (legacy) or object { num, unit },
  - origin: local|imported
  - ratings: [{ orderId, userId, rating: { star 0..5, review? }}]
  - Notes: Controllers accept both legacy fields and new meta/measurement object for backward compatibility; queries prefer meta.category.
- Order
  - user, items: [{ productId, quantity, price, rated? }], totalAmount, status
  - status progression: Pending → Paid → Processing → Shipped → In Transit → Out For Delivery → Delivered (plus Payment Failed, Cancelled, Refunded)
  - shippingAddress, shippingFee, slug (carrier), shippingTrackingNumber, deliveryDate?, paymentMethod: Card|Cash on Delivery, paymentIntentId?
- Token
  - userId, refreshToken, createdAt (TTL 7 days)


## Common behaviors

- Age restriction (Alcohol): Checkout enforces 18+ if any selected cart item is alcoholic (beer, wine, spirits)
- Shipping fees (by region): Luzon=100, Visayas=200, Mindanao=250
- Totals: New orders compute `totalAmount = sum(items.price*qty) + shippingFee`
- Images: Admin creates/updates products by sending base64 data URLs; images are uploaded to Cloudinary folder `drinkall_products`
- Stripe webhooks update order status; AfterShip webhooks update shipping status


## Public endpoints

Base URL: https://backend-lively-resonance-7984.fly.dev

### Health
- GET `/` → `{ message: "Welcome to DrinkAll API" }`

### Landing
- GET `/landing/`
  - Returns: `{ topProducts: Product[5], categoryProducts: { beer:[], wine:[], spirits:[], 'non-alcoholic':[] }}`

### Shop
- GET `/shop/products` → all products (ratings populated with reviewer names)
- GET `/shop/products/:id` → product by id (ratings populated)
- GET `/shop/category/:category` → products filtered by category


## User auth endpoints

Base path: `/api/user`

- POST `/register`
  - Body: `{ firstname, middlename?, lastname, email, password, contact, dateofbirth, role? }` (delivery addresses are added via shipping-address endpoints)
  - Creates user, sends verification email; returns created user (without password)
- POST `/login`
  - Body: `{ email, password }`
  - On success: `{ success, accessToken, refreshToken }`
  - Requires the user to be verified
- DELETE `/logout`
  - Body: `{ token: <refreshToken> }`
  - Deletes stored refresh token
- POST `/token`
  - Body: `{ refreshToken }`
  - Returns: `{ success, accessToken }` if refresh token is valid and stored
- GET `/verify/:token`
  - Verifies email and marks `verified=true`
- POST `/resend-verification`
  - Body: `{ email }`
  - Resends verification link if the user exists and is not yet verified

Headers for protected/admin routes: `Authorization: Bearer <accessToken>`


## Authenticated user endpoints (Protected)

Base path: `/protected` (JWT access token required)

### Session
- GET `/protected/` → `{ success: true, message: "access granted!" }`
- GET `/protected/dashboard` → `{ success: true, user: <payload> }`

### Cart
- POST `/protected/add-to-cart`
  - Body: `{ productId, quantity }` (quantity >= 1)
  - Adds or increments an item in the user cart
- GET `/protected/view-cart`
  - Returns the cart with populated product info (excluding stock, ratings, etc.)
- DELETE `/protected/remove-from-cart/:id`
  - Removes a product from cart by productId
- PUT `/protected/update-cart-item/:id`
  - Body: `{ quantity }` (>=1)
  - Updates quantity of a product in cart
- DELETE `/protected/delete-cart/:cartId`
  - Removes a specific cart line by its cart item `_id`

### Checkout & Orders
- POST `/protected/checkout`
  - Body:
    - `selectedItems`: `[{ cartId: string }]` — choose which cart lines to purchase
    - `region`: `Luzon|Visayas|Mindanao` — drives shipping fee
    - `shippingAddress`: string
    - `deliveryDate?`: Date string
    - `paymentMethod?`: `Card` (default) or `Cash on Delivery`
  - Behavior:
    - Validates stock availability for selected items
    - Enforces age >= 18 if any selected item is alcoholic
    - Creates Order, decrements product stock, removes purchased items from cart, attaches to user
    - If `Cash on Delivery`: returns `{ success, message, orderId }`
    - If `Card`: creates Stripe PaymentIntent and returns `{ success, clientSecret, orderId }`
- POST `/protected/pay-existing-order/:orderId`
  - Returns a `clientSecret` for an existing (unpaid) card order; recreates PI if canceled/missing
- GET `/protected/orders`
  - Returns the user’s orders with items populated (name, price, measurement, image)
- GET `/protected/order-receipt/:orderId`
  - Returns `{ receiptUrl }` if the order is a card payment and a Stripe charge exists
- GET `/protected/track-shipment/:orderId`
  - Returns latest tracking info from AfterShip (requires order to have `slug` and `shippingTrackingNumber`)

### Product rating
- POST `/protected/product/:productId/rate`
  - Body: `{ orderId, star (0..5), review? }`
  - Constraints: user must own the order, order must be `Delivered`, and each product can be rated only once per order


## Admin endpoints

Base path: `/api/admin` (access token; user role must be `admin`)

- GET `/` → simple welcome payload + decoded admin user
- POST `/createproduct`
  - Body: `{ name, description, category, price, measurement, origin, stock, image }`
  - `image` must be a base64 data URL; uploaded to Cloudinary folder `drinkall_products`
- PUT `/product/update/:id`
  - Body: any subset of `{ name, description, category, price, measurement, origin, stock, image }`
  - If `image` is provided (base64), deletes old Cloudinary asset and uploads a new one
- DELETE `/product/:id`
  - Deletes product; also removes that product from all `Pending` orders’ items
- GET `/orders`
  - Returns all orders with user (name/email/contact) and product details populated
- GET `/order/:id`
  - Returns a single order populated
- POST `/order/:id/process`
  - Sets order status to `Processing`
  - For `Card` payments, order must already be `Paid`
- POST `/order/:id/ship`
  - Body: `{ slug, trackingNumber }` where `slug` is the AfterShip courier slug (e.g. `jtexpress-ph`)
  - Creates an AfterShip tracking, and sets order `status=Shipped`, `shippingTrackingNumber`, `slug`
- GET `/sales/statistics?startDate=YYYY-MM-DD&endDate=YYYY-MM-DD`
  - Aggregates Stripe PaymentIntents within range
  - Returns:
    - `totalSales` (sum of net amounts; shipping fee subtracted; refunds subtracted)
    - `totalOrders` (count of succeeded or partially_refunded)
    - `chartData`: `[ { date: 'YYYY-MM-DD', amount: number } ]`
    - `transactions`: rich list including `amount`, `refundedAmount`, `netAmount`, `currency`, `shippingFee`, `description`, `customer`, `paymentMethod`, `status`, `createdAt`, `metadata`, `receiptUrl`
- POST `/reevaluate-orders`
  - Recomputes totals for `Pending` orders and removes items that reference deleted products

## Media endpoints

Base path: `/api/image`

- POST `/remove-background` (admin only by default)
  - Body: `{ image: string, folder?: string }`
    - `image` may be a base64 data URL (preferred) or a remote image URL
    - `folder` defaults to `drinkall_products`
  - Returns: `{ success, url, public_id, info }`
  - Notes:
    - Requires Cloudinary Background Removal add-on enabled on your account
    - Result is a PNG with transparent background, stored in your Cloudinary folder
    - To make it public or attach to products, store the returned `url` in your schema


## Webhooks

### Stripe webhook
- Endpoint: `POST /api/stripe/webhook`
- Body parser: `express.raw({ type: 'application/json' })` — raw body is required for signature verification
- Updates orders:
  - `payment_intent.succeeded` → `status=Paid`
  - `payment_intent.payment_failed` → `status=Payment Failed`
  - `charge.refunded` → `status=Refunded`
- Configure your Stripe endpoint with the signing secret `STRIPE_WEBHOOK_SECRET`

### AfterShip webhook
- Endpoint: `POST /api/aftership/webhook`
- Body parser: `express.raw({ type: 'application/json' })` — verified with `AFTERSHIP_WEBHOOK_SECRET`
- Handles `tracking_update` events and updates order status based on tag:
  - In Transit → `In Transit`
  - Out for Delivery → `Out for Delivery`
  - Delivered → `Delivered` and sets `deliveryDate`
- Matches orders by `shippingTrackingNumber` (case/format-insensitive)


## Status lifecycle (typical)

- New order: `Pending`
- Stripe success: `Paid`
- Admin processing: `Processing`
- Admin ship: `Shipped` (AfterShip tracking created)
- AfterShip updates: `In Transit` → `Out for Delivery` → `Delivered`
- Exceptional: `Payment Failed`, `Cancelled`, `Refunded`


## Errors and response conventions

- JSON responses generally include `{ success: boolean, message?: string, ...data }`
- Standard HTTP status codes are used: 200/201 success, 400 bad input, 401 unauthorized, 403 forbidden, 404 not found, 500 internal error
- Admin and protected routes require `Authorization: Bearer <accessToken>` header


## Notes and gotchas

- Verification emails use `API_BASE_URL` to construct the verify link; keep it aligned with your deployment URL
- Stripe/AfterShip webhook routes are registered before the global JSON parser to preserve raw body; when deploying behind proxies, ensure the platform forwards bodies unaltered
- Product image updates delete the previously stored Cloudinary asset; ensure `image` URLs remain in Cloudinary format
- Age check is enforced server-side during checkout; client may add additional UX checks, but server remains source of truth


## Local development tips

- Create a Stripe test API key and webhook endpoint (use Stripe CLI or dashboard); set `STRIPE_WEBHOOK_SECRET`
- Create an AfterShip test API key and webhook; set `AFTERSHIP_WEBHOOK_SECRET`
- Use a MongoDB Atlas cluster for convenience
- Configure a Gmail app password for nodemailer
- For Vite/React local frontend (port 5173), CORS is already permitted


## Deployment

- Dockerfile is provided; the app expects `.env` variables at runtime
- The project is configured for Fly.io (`fly.toml` present). Ensure secrets are set via platform tooling
- Ensure the webhook endpoints are publicly reachable and configured in Stripe and AfterShip dashboards


## Directory map (backend/)

- server.js — bootstraps the app, CORS, routes, and starts the server
- package.json — scripts and dependencies
- config/ — Cloudinary and DB setup
- middleware/ — auth middlewares
- models/ — Mongoose schemas
- routes/ — route registration per feature area
- controllers/ — business logic per feature area


## Example headers

```
Authorization: Bearer <accessToken>
Content-Type: application/json
```

If anything’s unclear or you’d like example requests for specific endpoints, open an issue or ask for more samples.


---

## ?? Order Lifecycle

```
PENDING
   +-? [Card Payment] ? Stripe Webhook ? PAID
   +-? [Cash on Delivery] ? remains PENDING
              ?
        PROCESSING (admin)
              ?
        SHIPPED (admin + AfterShip)
              ?
        IN TRANSIT (AfterShip webhook)
              ?
        OUT FOR DELIVERY (AfterShip webhook)
              ?
        DELIVERED (AfterShip webhook)
              ?
        [User can rate products]

Exceptional: PAYMENT FAILED, CANCELLED, REFUNDED
```

---

## ?? Deployment Guide

### Fly.io (Production)

```powershell
# Install Fly CLI
iwr https://fly.io/install.ps1 -useb | iex

# Login
fly auth login

# Deploy
cd backend
fly launch
fly deploy

# Set secrets
fly secrets set MONGO_URI="..." STRIPE_API_KEY="..." # etc.
```

### Webhook Configuration
- **Stripe:** Add \https://your-app.fly.dev/api/stripe/webhook\
- **AfterShip:** Add \https://your-app.fly.dev/api/aftership/webhook\

---

## ?? Testing

### Stripe Test Cards
- **Success:** 4242 4242 4242 4242
- **Decline:** 4000 0000 0000 9995
- **3D Secure:** 4000 0025 0000 3155

### Local Webhook Testing
```powershell
stripe listen --forward-to localhost:3000/api/stripe/webhook
```

---

**Part of DrinkAll E-Commerce Platform** | [Main README](../README.md) | [Frontend README](../drink-all/README.md)
