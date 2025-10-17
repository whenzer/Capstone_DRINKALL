import React from 'react';

const AdminDashboard: React.FC = () => {
  return (
    <div className="admin-panel container">
      <div className="admin-panel-header">
        <div>
          <h2>Admin Dashboard</h2>
          <div className="admin-sub">Overview of activity and inventory</div>
        </div>
      </div>
      <div className="admin-grid">
        <div className="card">Orders <strong>—</strong></div>
        <div className="card">Products <strong>—</strong></div>
        <div className="card">Revenue <strong>—</strong></div>
      </div>
    </div>
  );
};

export default AdminDashboard;
