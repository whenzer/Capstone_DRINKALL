import React from 'react';
import { Routes, Route, Link, useNavigate } from 'react-router-dom';
import ProtectedLayout from '../utils/ProtectedLayout';
import AdminDashboard from './AdminDashboard';
import AdminOrders from './AdminOrders';
import AdminOrderDetail from './AdminOrderDetail';
import AdminProducts from './AdminProducts';
import '../styles/admin.css';

const AdminLayout: React.FC = () => {
  const navigate = useNavigate();

  return (
    <ProtectedLayout endpoint="/protected/dashboard">
      {({ user, isLoading, logout }) => {
        if (isLoading) return <div className="admin-loading">Loading admin...</div>;
        // If not admin role, show forbidden
        if (!user || user.role !== 'admin') {
          return (
            <div className="admin-forbidden container">
              <h2>403 — Forbidden</h2>
              <p>You don't have permission to access the admin area.</p>
              <div className="admin-actions">
                <button onClick={() => navigate('/')}>Go to Home</button>
                <button onClick={() => logout()}>Logout</button>
              </div>
            </div>
          );
        }

        return (
          <div className="admin-root">
            <aside className="admin-sidebar">
              <div className="brand">DrinkAll — Admin</div>
              <nav>
                <ul>
                  <li><Link to="/admin">Dashboard</Link></li>
                  <li><Link to="/admin/orders">Orders</Link></li>
                  <li><Link to="/admin/products">Products</Link></li>
                </ul>
              </nav>
              <div className="sidebar-footer">
                <div className="admin-user">{user.firstname || user.name}</div>
                <button className="btn-logout" onClick={() => logout()}>Logout</button>
              </div>
            </aside>

            <main className="admin-main">
              <Routes>
                <Route index element={<AdminDashboard />} />
                <Route path="orders" element={<AdminOrders />} />
                <Route path="orders/:id" element={<AdminOrderDetail />} />
                <Route path="products" element={<AdminProducts />} />
                <Route path="products/:id" element={<AdminProducts />} />
              </Routes>
            </main>
          </div>
        );
      }}
    </ProtectedLayout>
  );
};

export default AdminLayout;
