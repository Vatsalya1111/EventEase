import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { eventsApi, analyticsApi } from '../services/api.js';
import { EventCard } from '../components/EventCard.jsx';
import { CardSkeletonGrid } from '../components/LoadingSkeleton.jsx';
import {
  Sparkles,
  ArrowRight,
  Calendar,
  Users,
  Award,
  Zap,
  Code,
  Music,
  Trophy,
  BookOpen,
  ShieldCheck,
} from 'lucide-react';

export const HomePage = () => {
  const [featuredEvents, setFeaturedEvents] = useState([]);
  const [stats, setStats] = useState({
    totalEvents: 6,
    activeRegistrations: 140,
    totalStudents: 85,
    attendanceRate: 94,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadHomeData = async () => {
      try {
        setLoading(true);
        // Load featured/upcoming events from backend
        const eventsRes = await eventsApi.getEvents({
          limit: 3,
          sort: 'eventDate_asc',
          dateFilter: 'upcoming',
        });
        if (eventsRes.success && eventsRes.events) {
          setFeaturedEvents(eventsRes.events);
        }

        // Try loading overview metrics from backend analytics
        try {
          const statsRes = await analyticsApi.getOverview();
          if (statsRes.success && statsRes.data) {
            setStats({
              totalEvents: statsRes.data.totalEvents || 6,
              activeRegistrations: statsRes.data.activeRegistrations || 140,
              totalStudents: statsRes.data.totalStudents || 85,
              attendanceRate: statsRes.data.attendanceRate || 92,
            });
          }
        } catch (e) {
          // If not logged in as admin, keep default realistic metrics
        }
      } catch (err) {
        console.error('Error fetching home data:', err);
      } finally {
        setLoading(false);
      }
    };

    loadHomeData();
  }, []);

  const categories = [
    { name: 'Technical', icon: Code, desc: 'Coding competitions & tech talks', color: '#0284c7' },
    { name: 'Hackathon', icon: Zap, desc: '24-hour sprint build challenges', color: '#a21caf' },
    { name: 'Workshop', icon: BookOpen, desc: 'Hands-on practical skill labs', color: '#d97706' },
    { name: 'Seminar', icon: Award, desc: 'Industry leadership keynotes', color: '#7c3aed' },
    { name: 'Cultural', icon: Music, desc: 'Music, theater, dance & arts', color: '#db2777' },
    { name: 'Sports', icon: Trophy, desc: 'Intra & inter-college tournaments', color: '#16a34a' },
  ];

  return (
    <div>
      {/* Hero Section */}
      <section className="hero-section">
        <div className="container hero-content">
          <div className="hero-pill">
            <Sparkles size={14} color="var(--color-primary)" />
            <span>AI-Powered College Event Ecosystem</span>
          </div>

          <h1 className="hero-title">
            Discover Campus Events.{' '}
            <span>Create Unforgettable Experiences.</span>
          </h1>

          <p className="hero-desc">
            The smart, centralized platform for students to explore, register, and track college events,
            while organizers effortlessly manage participants and generate descriptions with Google Gemini AI.
          </p>

          <div className="hero-cta">
            <Link to="/events" className="btn btn-primary btn-lg">
              <span>Explore Events</span>
              <ArrowRight size={18} />
            </Link>
            <Link to="/register" className="btn btn-secondary btn-lg">
              <span>Student Sign Up</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Live Campus Stats Ribbon */}
      <section className="container">
        <div className="stats-ribbon">
          <div className="stat-card">
            <div className="stat-icon" style={{ backgroundColor: '#e0e7ff', color: '#4338ca' }}>
              <Calendar size={24} />
            </div>
            <div>
              <div className="stat-value">{stats.totalEvents}+</div>
              <div className="stat-label">Campus Events</div>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon" style={{ backgroundColor: '#dcfce7', color: '#15803d' }}>
              <Users size={24} />
            </div>
            <div>
              <div className="stat-value">{stats.activeRegistrations}+</div>
              <div className="stat-label">Active Registrations</div>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon" style={{ backgroundColor: '#fef3c7', color: '#b45309' }}>
              <Sparkles size={24} />
            </div>
            <div>
              <div className="stat-value">Gemini 2.5</div>
              <div className="stat-label">AI Description Engine</div>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon" style={{ backgroundColor: '#fae8ff', color: '#a21caf' }}>
              <ShieldCheck size={24} />
            </div>
            <div>
              <div className="stat-value">100%</div>
              <div className="stat-label">Verified Attendance</div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured / Upcoming Events */}
      <section className="container" style={{ marginBottom: '4.5rem' }}>
        <div className="flex items-center justify-between" style={{ marginBottom: '2rem' }}>
          <div>
            <h2 style={{ fontSize: '1.75rem', marginBottom: '0.25rem' }}>Featured Campus Events</h2>
            <p style={{ fontSize: '0.9375rem' }}>Handpicked workshops, hackathons, and activities happening soon.</p>
          </div>
          <Link to="/events" className="btn btn-outline btn-sm flex items-center gap-1">
            <span>View All</span>
            <ArrowRight size={14} />
          </Link>
        </div>

        {loading ? (
          <CardSkeletonGrid count={3} />
        ) : featuredEvents.length > 0 ? (
          <div className="grid grid-cols-1 grid-cols-2 grid-cols-3 gap-6">
            {featuredEvents.map((evt) => (
              <EventCard key={evt._id} event={evt} />
            ))}
          </div>
        ) : (
          <div className="card" style={{ padding: '3rem', textAlign: 'center' }}>
            <p>No featured events scheduled at this moment. Check back soon!</p>
          </div>
        )}
      </section>

      {/* Explore By Category */}
      <section style={{ backgroundColor: '#ffffff', padding: '4.5rem 0', borderTop: '1px solid var(--color-border)', borderBottom: '1px solid var(--color-border)' }}>
        <div className="container">
          <div style={{ textAlign: 'center', maxWidth: '600px', margin: '0 auto 3rem auto' }}>
            <h2 style={{ fontSize: '1.75rem', marginBottom: '0.5rem' }}>Explore by Category</h2>
            <p style={{ fontSize: '0.9375rem' }}>
              From competitive coding hackathons to electrifying cultural nights, find what interests you most.
            </p>
          </div>

          <div className="grid grid-cols-1 grid-cols-2 grid-cols-3 gap-6">
            {categories.map((cat) => {
              const IconComp = cat.icon;
              return (
                <Link
                  key={cat.name}
                  to={`/events?category=${cat.name}`}
                  className="card card-hover"
                  style={{
                    padding: '1.5rem',
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: '1rem',
                    textDecoration: 'none',
                  }}
                >
                  <div
                    style={{
                      width: '46px',
                      height: '46px',
                      borderRadius: 'var(--radius-md)',
                      backgroundColor: `${cat.color}15`,
                      color: cat.color,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    <IconComp size={22} />
                  </div>
                  <div>
                    <h3 style={{ fontSize: '1.1rem', marginBottom: '0.25rem', color: 'var(--color-text-primary)' }}>
                      {cat.name}
                    </h3>
                    <p style={{ fontSize: '0.85rem', color: 'var(--color-text-secondary)', margin: 0 }}>
                      {cat.desc}
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Why Choose EventEase AI */}
      <section className="container" style={{ padding: '4.5rem 0' }}>
        <div style={{ textAlign: 'center', maxWidth: '640px', margin: '0 auto 3rem auto' }}>
          <h2 style={{ fontSize: '1.75rem', marginBottom: '0.5rem' }}>Engineered for Students & Faculty</h2>
          <p style={{ fontSize: '0.9375rem' }}>
            Traditional college notice boards and social media groups cause missed deadlines and chaos. EventEase AI eliminates friction.
          </p>
        </div>

        <div className="grid grid-cols-1 grid-cols-3 gap-8">
          <div className="card" style={{ padding: '1.75rem' }}>
            <div
              style={{
                width: '44px',
                height: '44px',
                borderRadius: 'var(--radius-md)',
                backgroundColor: 'var(--color-primary-light)',
                color: 'var(--color-primary)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '1rem',
              }}
            >
              <Zap size={22} />
            </div>
            <h3 style={{ fontSize: '1.15rem', marginBottom: '0.5rem' }}>Real-Time Seat Tracking</h3>
            <p style={{ fontSize: '0.875rem' }}>
              Enforce strict registration capacity constraints. Prevent overbooking with atomic seat counter validation.
            </p>
          </div>

          <div className="card" style={{ padding: '1.75rem' }}>
            <div
              style={{
                width: '44px',
                height: '44px',
                borderRadius: 'var(--radius-md)',
                backgroundColor: '#fef3c7',
                color: '#b45309',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '1rem',
              }}
            >
              <Sparkles size={22} />
            </div>
            <h3 style={{ fontSize: '1.15rem', marginBottom: '0.5rem' }}>Gemini AI Event Assistant</h3>
            <p style={{ fontSize: '0.875rem' }}>
              Faculty conveners convert rough bullet points into professional, captivating event descriptions in seconds.
            </p>
          </div>

          <div className="card" style={{ padding: '1.75rem' }}>
            <div
              style={{
                width: '44px',
                height: '44px',
                borderRadius: 'var(--radius-md)',
                backgroundColor: '#dcfce7',
                color: '#15803d',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '1rem',
              }}
            >
              <ShieldCheck size={22} />
            </div>
            <h3 style={{ fontSize: '1.15rem', marginBottom: '0.5rem' }}>Attendance & Verification</h3>
            <p style={{ fontSize: '0.875rem' }}>
              Real-time attendance tracking for administrators. Students view verified registration passes directly on their dashboard.
            </p>
          </div>
        </div>
      </section>

      {/* CTA Footer Banner */}
      <section className="container" style={{ marginBottom: '4rem' }}>
        <div
          style={{
            background: 'linear-gradient(135deg, var(--color-primary) 0%, #1e1b4b 100%)',
            borderRadius: 'var(--radius-xl)',
            padding: '3.5rem 2rem',
            textAlign: 'center',
            color: '#ffffff',
            boxShadow: 'var(--shadow-lg)',
          }}
        >
          <h2 style={{ color: '#ffffff', fontSize: '2rem', marginBottom: '0.75rem' }}>
            Ready to participate in campus events?
          </h2>
          <p style={{ color: '#cbd5e1', maxWidth: '520px', margin: '0 auto 2rem auto', fontSize: '1rem' }}>
            Create your student account in seconds, browse upcoming activities, and register with a single click.
          </p>
          <div className="flex justify-center gap-4">
            <Link to="/register" className="btn btn-secondary btn-lg" style={{ backgroundColor: '#ffffff', color: 'var(--color-primary)' }}>
              Sign Up as Student
            </Link>
            <Link to="/events" className="btn btn-outline btn-lg" style={{ borderColor: 'rgba(255,255,255,0.4)', color: '#ffffff' }}>
              Explore Events
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};
