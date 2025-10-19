import React from 'react';
import { Routes, Route, NavLink, useNavigate } from 'react-router-dom';
import ProtectedLayout from '../utils/ProtectedLayout';
import AdminDashboard from './AdminDashboard';
import AdminOrders from './AdminOrders';
import AdminOrderDetail from './AdminOrderDetail';
import AdminProducts from './AdminProducts';
import AdminLanding from './AdminLanding';
import '../styles/admin.css';
import { IoIosArrowBack } from 'react-icons/io';
import { MdDashboard, MdOutlineArrowForwardIos } from 'react-icons/md';
import { AiOutlineShoppingCart, AiOutlineReconciliation } from 'react-icons/ai';

const AdminLayout: React.FC = () => {
  const navigate = useNavigate();
  // remove auto-collapse logic; keep sidebar collapsed by default
  return (
    <ProtectedLayout endpoint="/protected/dashboard">
      {({ user, isLoading, logout }) => {
        if (isLoading) return <div className="da-admin-loading"></div>;
        // If not admin role, show forbidden
        if (!user || user.role !== 'admin') {
          return (
            <div className="da-admin-forbidden da-admin-container">
              <h2>403 — Forbidden</h2>
              <p>You don't have permission to access the admin area.</p>
              <div className="da-admin-actions">
                <button onClick={() => navigate('/')}>Go to Home</button>
                <button onClick={() => logout()}>Logout</button>
              </div>
            </div>
          );
        }

        return (
          <div className="da-admin-root">
            <aside className={`da-admin-sidebar collapsed`}>
              <div className="da-admin-collapse-icon" aria-hidden="true">
                <MdOutlineArrowForwardIos size={16} />
              </div>
              <button className="da-admin-back-button" onClick={() => navigate('/')}>
                <IoIosArrowBack size={18} />
                <span>Back to User Side</span>
              </button>
              <div className="da-admin-brand">
                <span>DrinkAll-Admin</span>
              </div>
              <nav>
                <ul>
                  <li><NavLink to="/admin" end className={({ isActive }) => isActive ? 'da-admin-active' : ''}>
                    <MdDashboard size={16} />
                    <span>Dashboard</span>
                  </NavLink></li>
                  <li><NavLink to="/admin/orders" className={({ isActive }) => isActive ? 'da-admin-active' : ''}>
                    <AiOutlineShoppingCart size={16} />
                    <span>Orders</span>
                  </NavLink></li>
                  <li><NavLink to="/admin/products" className={({ isActive }) => isActive ? 'da-admin-active' : ''}>
                    <AiOutlineReconciliation size={16} />
                    <span>Products</span>
                  </NavLink></li>
                  <li><NavLink to="/admin/landing" className={({ isActive }) => isActive ? 'da-admin-active' : ''}>
                    <AiOutlineReconciliation size={16} />
                    <span>Manage Landing</span>
                  </NavLink></li>
                </ul>
              </nav>
            </aside>

            <main className="da-admin-main">
              <Routes>
                <Route index element={<AdminDashboard />} />
                <Route path="orders" element={<AdminOrders />} />
                <Route path="orders/:id" element={<AdminOrderDetail />} />
                <Route path="products" element={<AdminProducts />} />
                <Route path="products/:id" element={<AdminProducts />} />
                <Route path="landing" element={<AdminLanding />} />
              </Routes>
            </main>
          </div>
        );
      }}
    </ProtectedLayout>
  );
};

export default AdminLayout;
