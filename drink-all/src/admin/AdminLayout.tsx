import React from 'react';
import { Routes, Route, useNavigate } from 'react-router-dom';
import ProtectedLayout from '../utils/ProtectedLayout';
import GlobalHeaderAdmin from './GlobalHeaderAdmin';
import AdminDashboard from './AdminDashboard';
import AdminOrders from './AdminOrders';
import AdminOrderDetail from './AdminOrderDetail';
import AdminProducts from './AdminProducts';
import AdminCollections from './AdminCollections';
import AdminRaffles from './AdminRaffles';
import AdminLanding from './AdminLanding';
import AdminIdVerification from './AdminIdVerification';
import '../styles/admin.css';
import './GlobalHeaderAdmin.css';

const AdminLayout: React.FC = () => {
  const navigate = useNavigate();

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
            {/* Global Header for Admin */}
            <GlobalHeaderAdmin user={user} />
            
            {/* Main Content with top padding for fixed header */}
            <main className="da-admin-main da-admin-main-with-header">
              <Routes>
                <Route index element={<AdminDashboard />} />
                <Route path="orders" element={<AdminOrders />} />
                <Route path="orders/:id" element={<AdminOrderDetail />} />
                <Route path="products" element={<AdminProducts />} />
                <Route path="products/:id" element={<AdminProducts />} />
                <Route path="collections" element={<AdminCollections />} />
                <Route path="collections/:id" element={<AdminCollections />} />
                <Route path="raffles" element={<AdminRaffles />} />
                <Route path="id-verifications" element={<AdminIdVerification />} />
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
