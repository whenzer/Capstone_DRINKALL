Admin UI (frontend)
====================

What I added
- An admin area under `/admin/*` with pages: Dashboard, Orders, Order Detail, Products.
- Route protection using `ProtectedLayout` which fetches `/protected/dashboard` and reads `user.role`.
- Admin navigation link shown in the header when `localStorage.userData.role === 'admin'`.

How to test locally
1. Start backend server (from `backend/`) and ensure it's reachable by frontend API_BASE_URL.
2. Run frontend:

```powershell
cd \"e:\\Capstone_DRINKALL\\drink-all\"
npm install
npm run dev
```

3. Sign in with an admin account (backend already issues `user.role` on login). After login the header user menu will show an "Admin Dashboard" link.
4. Visit `/admin` to access the admin area. Non-admin users will see a 403 message.

Notes
- This is minimal UI focused on functionality and fast iteration. You can extend product CRUD and add filters or pagination as needed.

Schema & Data Notes
-------------------

- Product category now prefers `meta.category` with legacy fallback to `category`.
- Measurement accepts a quick-enter string (e.g., `750ml`) but is normalized internally to an object `{ num, unit }`.
- Use helpers from `src/types/product.ts`:
  - `normalizeProduct` at fetch boundaries
  - `getProductCategory` for safe category access
  - `formatMeasurement` for display
- Volume conversions and exports should use `src/utils/volume.ts` `parseMeasurementToMl()` which supports both string and object shapes.

Admin Testing Checklist
-----------------------

1. Products
	- Create a new product with measurement `750ml` and confirm it displays correctly on Shop and Product pages.
	- Edit an existing product and set a category via the dropdown; verify filters respect `meta.category`.
	- Toggle Featured and confirm position/order on Landing editor and homepage.
2. Orders
	- Place an order (COD or Card) and verify totals, stock decrement, and status transitions in Admin Orders.
	- Export or inspect order item volumes using the normalized measurement (where applicable).
3. Dashboard
	- Verify stock alerts and transactions render without errors.
4. General
	- Confirm skeleton loaders appear during fetch states.
	- Check table column resizing works independently per column (Excel-like behavior).
