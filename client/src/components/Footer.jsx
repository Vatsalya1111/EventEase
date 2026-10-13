import React from 'react';
import { Link } from 'react-router-dom';
import { Calendar, Sparkles, Heart } from 'lucide-react';

export const Footer = () => {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          {/* Brand Col */}
          <div className="footer-col">
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.75rem',
                marginBottom: '1rem',
              }}
            >
              <div className="brand-icon-box" style={{ width: '32px', height: '32px' }}>
                <Calendar size={18} />
              </div>
              <span style={{ fontSize: '1.2rem', fontWeight: 800, color: '#ffffff' }}>
                EventEase <span style={{ color: '#818cf8' }}>AI</span>
              </span>
            </div>
            <p style={{ color: '#94a3b8', fontSize: '0.875rem', lineHeight: '1.6', maxWidth: '320px' }}>
              The centralized campus event discovery, registration, and attendance management platform.
              Empowering students and organizers with intelligent AI workflows.
            </p>
          </div>

          {/* Quick Links */}
          <div className="footer-col">
            <h4>Explore</h4>
            <ul>
              <li><Link to="/">Home</Link></li>
              <li><Link to="/events">All Campus Events</Link></li>
              <li><Link to="/events?category=Technical">Tech & Hackathons</Link></li>
              <li><Link to="/events?category=Workshop">Workshops & Bootcamps</Link></li>
              <li><Link to="/events?category=Cultural">Cultural & Arts</Link></li>
            </ul>
          </div>

          {/* Account */}
          <div className="footer-col">
            <h4>Account</h4>
            <ul>
              <li><Link to="/login">Student Login</Link></li>
              <li><Link to="/register">Create Account</Link></li>
              <li><Link to="/student/dashboard">My Registrations</Link></li>
              <li><Link to="/login">Faculty & Admin Portal</Link></li>
            </ul>
          </div>

          {/* Project Details */}
          <div className="footer-col">
            <h4>Academic Project</h4>
            <ul>
              <li><span>Full Stack Development (FSD)</span></li>
              <li><span>MERN Stack + Google Gemini AI</span></li>
              <li><span>Persistent MongoDB Database</span></li>
              <li><span>RESTful Express Backend</span></li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <div>
            © {new Date().getFullYear()} EventEase AI — Smart College Event Management System.
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', color: '#94a3b8' }}>
            Built with <Heart size={14} color="#f43f5e" fill="#f43f5e" /> for Campus Excellence
          </div>
        </div>
      </div>
    </footer>
  );
};
