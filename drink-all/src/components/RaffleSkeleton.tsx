import React from 'react';

const RaffleSkeleton: React.FC = () => {
  return (
    <div className="mg-raffle-card mg-raffle-skeleton">
      <div className="mg-raffle-image mg-skeleton-image" />
      <div className="mg-raffle-body">
        <div className="mg-skeleton-title" />
        <div className="mg-skeleton-prize" />
        <div className="mg-raffle-meta">
          <div className="mg-skeleton-meta" />
          <div className="mg-skeleton-meta" />
          <div className="mg-skeleton-meta" />
        </div>
        <div className="mg-raffle-actions">
          <div className="mg-skeleton-button" />
        </div>
      </div>
    </div>
  );
};

export default RaffleSkeleton;