import React from 'react';
import { Link } from 'react-router-dom';
import { CalendarX, Home } from 'lucide-react';

export const NotFoundPage = () => {
  return (
    <div
      className="page-container container"
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        textAlign: 'center',
        minHeight: '60vh',
      }}
    >
      <div
        style={{
          width: '72px',
          height: '72px',
          borderRadius: 'var(--radius-full)',
          backgroundColor: 'var(--color-primary-light)',
          color: 'var(--color-primary)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          marginBottom: '1.5rem',
        }}
      >
        <CalendarX size={36} />
      </div>
      <h1 style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>404</h1>
      <h2 style={{ fontSize: '1.5rem', marginBottom: '0.75rem' }}>Page Not Found</h2>
      <p style={{ maxWidth: '450px', color: 'var(--color-text-secondary)', marginBottom: '2rem' }}>
        The page you are looking for doesn't exist, has been moved, or the link you followed is broken.
      </p>
      <Link to="/" className="btn btn-primary flex items-center gap-2">
        <Home size={16} />
        <span>Return to Homepage</span>
      </Link>
    </div>
  );
};
