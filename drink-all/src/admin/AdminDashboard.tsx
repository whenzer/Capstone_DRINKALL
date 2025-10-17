import React from 'react';

const AdminDashboard: React.FC = () => {
  return (
    <div className="admin-panel container">
      <h2>Admin Dashboard</h2>
      <p>Quick links and metrics will appear here.</p>
      <div className="admin-grid">
        <div className="card">Orders: <strong>—</strong></div>
        <div className="card">Products: <strong>—</strong></div>
        <div className="card">Revenue: <strong>—</strong></div>
      </div>
    </div>
  );
};

export default AdminDashboard;
