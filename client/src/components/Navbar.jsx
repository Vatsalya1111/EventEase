import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import {
  Calendar,
  Sparkles,
  User,
  LogOut,
  LayoutDashboard,
  Menu,
  X,
  Ticket,
  PlusCircle,
  Users,
} from 'lucide-react';

export const Navbar = () => {
  const { user, isAuthenticated, isAdmin, isStudent, logout } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = async () => {
    try {
      await logout();
      toast.info('You have been logged out.');
      navigate('/');
    } catch (e) {
      toast.error('Logout failed.');
    }
  };

  const closeMobile = () => setMobileOpen(false);

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        {/* Brand Logo */}
        <Link to="/" className="brand-logo" onClick={closeMobile}>
          <div className="brand-icon-box">
            <Calendar size={22} strokeWidth={2.5} />
          </div>
          <span>EventEase</span>
          <span className="brand-badge">
            <Sparkles size={11} style={{ marginRight: '2px', display: 'inline' }} />
            AI
          </span>
        </Link>

        {/* Navigation Links */}
        <nav>
          <ul className={`nav-links ${mobileOpen ? 'mobile-open' : ''}`}>
            <li>
              <NavLink
                to="/"
                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                onClick={closeMobile}
                end
              >
                Home
              </NavLink>
            </li>
            <li>
              <NavLink
                to="/events"
                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                onClick={closeMobile}
              >
                Explore Events
              </NavLink>
            </li>

            {/* Student Navigation */}
            {isAuthenticated && isStudent && (
              <li>
                <NavLink
                  to="/student/dashboard"
                  className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                  onClick={closeMobile}
                >
                  <Ticket size={16} style={{ verticalAlign: '-2px', marginRight: '4px' }} />
                  My Registrations
                </NavLink>
              </li>
            )}

            {/* Admin Navigation */}
            {isAuthenticated && isAdmin && (
              <>
                <li>
                  <NavLink
                    to="/admin/dashboard"
                    className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                    onClick={closeMobile}
                  >
                    <LayoutDashboard size={16} style={{ verticalAlign: '-2px', marginRight: '4px' }} />
                    Dashboard
                  </NavLink>
                </li>
                <li>
                  <NavLink
                    to="/admin/events"
                    className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                    onClick={closeMobile}
                  >
                    <PlusCircle size={16} style={{ verticalAlign: '-2px', marginRight: '4px' }} />
                    Manage Events
                  </NavLink>
                </li>
                <li>
                  <NavLink
                    to="/admin/registrations"
                    className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                    onClick={closeMobile}
                  >
                    <Users size={16} style={{ verticalAlign: '-2px', marginRight: '4px' }} />
                    Participants
                  </NavLink>
                </li>
              </>
            )}
          </ul>
        </nav>

        {/* Auth Actions */}
        <div className="nav-actions">
          {isAuthenticated ? (
            <div className="flex items-center gap-3">
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  fontSize: '0.875rem',
                  fontWeight: 600,
                  color: 'var(--color-text-primary)',
                  backgroundColor: 'var(--color-bg-subtle)',
                  padding: '0.375rem 0.75rem',
                  borderRadius: 'var(--radius-full)',
                  border: '1px solid var(--color-border)',
                }}
              >
                <User size={15} color="var(--color-primary)" />
                <span>{user.name.split(' ')[0]}</span>
                <span
                  className={`badge ${isAdmin ? 'badge-primary' : 'badge-neutral'}`}
                  style={{ fontSize: '0.6875rem', padding: '0.125rem 0.375rem' }}
                >
                  {user.role}
                </span>
              </div>

              <button
                onClick={handleLogout}
                className="btn btn-secondary btn-sm"
                title="Log Out"
                aria-label="Log Out"
              >
                <LogOut size={16} />
                <span style={{ display: 'none', '@media (min-width: 640px)': { display: 'inline' } }}>
                  Logout
                </span>
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link to="/login" className="btn btn-secondary btn-sm">
                Log In
              </Link>
              <Link to="/register" className="btn btn-primary btn-sm">
                Register
              </Link>
            </div>
          )}

          {/* Mobile hamburger menu toggle */}
          <button
            className="mobile-menu-btn"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>
    </header>
  );
};
