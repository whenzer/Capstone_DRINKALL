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
