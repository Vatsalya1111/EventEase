import React from 'react';

export const CardSkeletonGrid = ({ count = 6 }) => {
  return (
    <div className="grid grid-cols-1 grid-cols-2 grid-cols-3 gap-6">
      {Array.from({ length: count }).map((_, idx) => (
        <div key={idx} className="card skeleton-card">
          <div className="skeleton" style={{ height: '180px', width: '100%' }} />
          <div className="card-body" style={{ padding: '1.25rem' }}>
            <div className="skeleton skeleton-text" style={{ width: '40%', height: '14px', marginBottom: '12px' }} />
            <div className="skeleton skeleton-text" style={{ width: '85%', height: '20px', marginBottom: '16px' }} />
            <div className="skeleton skeleton-text" style={{ width: '60%', height: '14px' }} />
            <div className="skeleton skeleton-text" style={{ width: '70%', height: '14px' }} />
            <div className="skeleton skeleton-text" style={{ width: '50%', height: '14px', marginTop: '16px' }} />
          </div>
        </div>
      ))}
    </div>
  );
};

export const TableSkeleton = ({ rows = 5, cols = 4 }) => {
  return (
    <div className="table-container">
      <div style={{ padding: '1rem' }}>
        {Array.from({ length: rows }).map((_, rIdx) => (
          <div key={rIdx} style={{ display: 'flex', gap: '1rem', marginBottom: '1rem' }}>
            {Array.from({ length: cols }).map((_, cIdx) => (
              <div
                key={cIdx}
                className="skeleton skeleton-text"
                style={{ flex: 1, height: '20px' }}
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
};

export const StatsSkeleton = () => {
  return (
    <div className="stats-ribbon">
      {Array.from({ length: 4 }).map((_, idx) => (
        <div key={idx} className="stat-card">
          <div className="skeleton" style={{ width: '48px', height: '48px', borderRadius: 'var(--radius-md)' }} />
          <div style={{ flex: 1 }}>
            <div className="skeleton skeleton-text" style={{ width: '60%', height: '24px' }} />
            <div className="skeleton skeleton-text" style={{ width: '40%', height: '14px' }} />
          </div>
        </div>
      ))}
    </div>
  );
};
