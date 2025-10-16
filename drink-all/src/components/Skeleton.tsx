import React from 'react';
import '../styles/skeleton.css';

const Skeleton: React.FC<{ lines?: number }> = ({ lines = 3 }) => {
  return (
    <div className="skeleton-card">
      <div className="skeleton-image" />
      {Array.from({ length: lines }).map((_, i) => (
        <div key={i} className="skeleton-line" />
      ))}
    </div>
  );
};

export default Skeleton;
