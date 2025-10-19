# DrinkAll Backend API

Base URL: https://backend-lively-resonance-7984.fly.dev

This is the REST API for DrinkAll, built with Node.js, Express, and MongoDB. It exposes public shopping endpoints, authenticated user endpoints (cart, checkout, orders, ratings), admin endpoints (catalog and order management, sales analytics), and two webhooks (Stripe payments, AfterShip shipment updates).

- Runtime: Node.js + Express
- Database: MongoDB (Mongoose ODM)
- Auth: JWT (access + refresh)
- Email: Nodemailer (Gmail)
- Payments: Stripe
- Shipping Tracking: AfterShip
- Media: Cloudinary
  - Background removal endpoint using Cloudinary AI add-on


## Quick start

- Node 18+ recommended
- Install dependencies: run from `backend/`
- Copy .env template below and set values
- Start dev server: `npm run dev`
- Default port is `PORT` or 3000. The deployed base URL above is used by clients in production.

CORS is enabled for:
- http://localhost:3000
- http://localhost:5173
- https://drinkall.vercel.app


## Environment variables (.env)

Required variables used throughout the codebase:

- PORT
- MONGO_URI
- ACCESS_TOKEN_SECRET
- REFRESH_TOKEN_SECRET
- VERIFY_TOKEN_SECRET
- EMAIL_USER (Gmail address)
- EMAIL_PASS (Gmail app password)
- API_BASE_URL (e.g. https://backend-lively-resonance-7984.fly.dev) — used in verification links
- STRIPE_API_KEY
- STRIPE_WEBHOOK_SECRET
- AFTERSHIP_API_KEY
- AFTERSHIP_WEBHOOK_SECRET
- CLOUDINARY_CLOUD_NAME
- CLOUDINARY_API_KEY
- CLOUDINARY_API_SECRET

Example:

```
PORT=3000
MONGO_URI=mongodb+srv://...
ACCESS_TOKEN_SECRET=supersecret_access
REFRESH_TOKEN_SECRET=supersecret_refresh
VERIFY_TOKEN_SECRET=supersecret_verify
EMAIL_USER=your@gmail.com
EMAIL_PASS=your_app_password
API_BASE_URL=https://backend-lively-resonance-7984.fly.dev

STRIPE_API_KEY=sk_live_or_test
STRIPE_WEBHOOK_SECRET=whsec_...

AFTERSHIP_API_KEY=as_live_or_test
AFTERSHIP_WEBHOOK_SECRET=aftership_secret

CLOUDINARY_CLOUD_NAME=your_cloud
CLOUDINARY_API_KEY=...
CLOUDINARY_API_SECRET=...
```


## Architecture overview

- server.js registers routes and middleware
- config/
  - db.js connects to MongoDB via `MONGO_URI`
  - cloudinary.js configures Cloudinary
- middleware/
  - auth.token.js verifies JWT access tokens
  - auth.admin.js checks access token and enforces `role === 'admin'`
  - auth.login.js verifies login credentials and loads user
- models/
  - user.model.js: users, cart, derived age
  - product.model.js: catalog and ratings (computed average)
  - order.model.js: orders lifecycle and totals
  - user.token.model.js: refresh tokens (TTL 7 days)
- controllers/ implement route logic (user, admin, products, cart, orders, landing, stripe, aftership)
- routes/ map HTTP endpoints


## Authentication and authorization

- Login produces two JWTs:
  - accessToken (15 minutes) — used in `Authorization: Bearer <token>`
  - refreshToken (7 days) — stored server-side in `user.token` collection and sent by the client to refresh
- Refresh endpoint returns a new access token if the refresh token is valid and stored
- Logout deletes the stored refresh token
- Admin routes require a valid access token whose payload `_id` resolves to a User document with `role: 'admin'`
- User email verification: Registration sends a one-time verification link to `/api/user/verify/:token` (expires in 24h)


## Data models (simplified)

- User
  - firstname, middlename?, lastname, email (unique), password (bcrypt), verified, contact, address, dateofbirth, role: 'user'|'admin', age (derived pre-save)
  - cart: [{ item: ProductId, quantity }]
  - orders: [OrderId]
- Product
  - name, description, category: beer|wine|spirits|non-alcoholic, price, image (Cloudinary URL), stock, rating (avg 0..5), measurement, origin: local|imported
  - ratings: [{ orderId, userId, rating: { star 0..5, review? }}]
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
  - Body: `{ firstname, middlename?, lastname, email, password, contact, address, dateofbirth, role? }`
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
