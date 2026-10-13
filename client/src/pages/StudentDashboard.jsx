import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { registrationsApi } from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { ConfirmDialog } from '../components/ConfirmDialog.jsx';
import { TableSkeleton } from '../components/LoadingSkeleton.jsx';
import { EmptyState } from '../components/EmptyState.jsx';
import {
  Ticket,
  Calendar,
  Clock,
  MapPin,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  ArrowRight,
  ExternalLink,
  Award,
} from 'lucide-react';

export const StudentDashboard = () => {
  const { user } = useAuth();
  const toast = useToast();

  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterTab, setFilterTab] = useState('all'); // 'all', 'upcoming', 'past', 'attended'

  // Cancellation modal state
  const [cancelTarget, setCancelTarget] = useState(null);
  const [cancelLoading, setCancelLoading] = useState(false);

  const loadMyRegistrations = useCallback(async () => {
    try {
      setLoading(true);
      const res = await registrationsApi.getMyRegistrations();
      if (res.success && res.registrations) {
        setRegistrations(res.registrations);
      }
    } catch (err) {
      console.error('Failed to load registrations:', err);
      toast.error('Failed to load your event registrations.');
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    loadMyRegistrations();
  }, [loadMyRegistrations]);

  const handleCancelConfirm = async () => {
    if (!cancelTarget) return;

    try {
      setCancelLoading(true);
      const res = await registrationsApi.cancelRegistration(cancelTarget._id);
      if (res.success) {
        toast.info('Registration successfully cancelled.');
        setCancelTarget(null);
        await loadMyRegistrations();
      }
    } catch (err) {
      toast.error(err.message || 'Failed to cancel registration.');
    } finally {
      setCancelLoading(false);
    }
  };

  const now = new Date();
  now.setHours(0, 0, 0, 0);

  // Computed metrics
  const activeRegistrations = registrations.filter(
    (r) => r.status === 'registered' || r.status === 'attended'
  );
  const upcomingRegistrations = activeRegistrations.filter(
    (r) => r.event && new Date(r.event.eventDate).getTime() >= now.getTime()
  );
  const attendedRegistrations = registrations.filter((r) => r.status === 'attended');

  // Filter list
  const filteredList = registrations.filter((r) => {
    if (filterTab === 'all') return true;
    if (filterTab === 'upcoming') {
      return (
        r.status === 'registered' &&
        r.event &&
        new Date(r.event.eventDate).getTime() >= now.getTime()
      );
    }
    if (filterTab === 'past') {
      return (
        r.event &&
        new Date(r.event.eventDate).getTime() < now.getTime()
      );
    }
    if (filterTab === 'attended') {
      return r.status === 'attended';
    }
    return true;
  });

  return (
    <div className="page-container container">
      {/* Welcome Banner */}
      <div
        className="card"
        style={{
          padding: '2rem',
          marginBottom: '2rem',
          background: 'linear-gradient(135deg, #ffffff 0%, var(--color-bg-subtle) 100%)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '1.5rem',
        }}
      >
        <div>
          <span className="badge badge-primary" style={{ marginBottom: '0.5rem' }}>
            Student Portal
          </span>
          <h1 style={{ fontSize: '1.875rem', marginBottom: '0.25rem' }}>
            Welcome back, {user?.name}!
          </h1>
          <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.9375rem' }}>
            View your active event passes, attendance records, and registered campus activities.
          </p>
        </div>

        <Link to="/events" className="btn btn-primary flex items-center gap-2">
          <Ticket size={18} />
          <span>Discover More Events</span>
        </Link>
      </div>

      {/* Quick Metrics */}
      <div className="grid grid-cols-1 grid-cols-3 gap-6" style={{ marginBottom: '2.5rem' }}>
        <div className="stat-card">
          <div className="stat-icon" style={{ backgroundColor: '#e0e7ff', color: '#4338ca' }}>
            <Ticket size={24} />
          </div>
          <div>
            <div className="stat-value">{activeRegistrations.length}</div>
            <div className="stat-label">Active Registrations</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon" style={{ backgroundColor: '#fef3c7', color: '#b45309' }}>
            <Calendar size={24} />
          </div>
          <div>
            <div className="stat-value">{upcomingRegistrations.length}</div>
            <div className="stat-label">Upcoming Events</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon" style={{ backgroundColor: '#dcfce7', color: '#15803d' }}>
            <CheckCircle2 size={24} />
          </div>
          <div>
            <div className="stat-value">{attendedRegistrations.length}</div>
            <div className="stat-label">Events Attended</div>
          </div>
        </div>
      </div>

      {/* Filter Tabs */}
      <div
        style={{
          display: 'flex',
          gap: '0.5rem',
          marginBottom: '1.5rem',
          borderBottom: '1px solid var(--color-border)',
          paddingBottom: '0.75rem',
        }}
      >
        <button
          onClick={() => setFilterTab('all')}
          className={`btn btn-sm ${filterTab === 'all' ? 'btn-primary' : 'btn-secondary'}`}
        >
          All Registrations ({registrations.length})
        </button>
        <button
          onClick={() => setFilterTab('upcoming')}
          className={`btn btn-sm ${filterTab === 'upcoming' ? 'btn-primary' : 'btn-secondary'}`}
        >
          Upcoming ({upcomingRegistrations.length})
        </button>
        <button
          onClick={() => setFilterTab('attended')}
          className={`btn btn-sm ${filterTab === 'attended' ? 'btn-primary' : 'btn-secondary'}`}
        >
          Attended ({attendedRegistrations.length})
        </button>
        <button
          onClick={() => setFilterTab('past')}
          className={`btn btn-sm ${filterTab === 'past' ? 'btn-primary' : 'btn-secondary'}`}
        >
          Past Events
        </button>
      </div>

      {/* Registrations Content */}
      {loading ? (
        <TableSkeleton rows={4} cols={5} />
      ) : filteredList.length > 0 ? (
        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>Event Title</th>
                <th>Category</th>
                <th>Event Date & Time</th>
                <th>Venue</th>
                <th>Registered On</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredList.map((reg) => {
                const event = reg.event;
                if (!event) return null;

                const eventDateFormatted = new Date(event.eventDate).toLocaleDateString('en-US', {
                  month: 'short',
                  day: 'numeric',
                  year: 'numeric',
                });

                const regDateFormatted = new Date(reg.registeredAt).toLocaleDateString('en-US', {
                  month: 'short',
                  day: 'numeric',
                });

                const isPast = new Date(event.eventDate).getTime() < now.getTime();

                return (
                  <tr key={reg._id}>
                    <td>
                      <div style={{ fontWeight: 600 }}>
                        <Link to={`/events/${event._id}`} style={{ color: 'inherit' }}>
                          {event.title}
                        </Link>
                      </div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>
                        Organized by {event.organizer}
                      </div>
                    </td>
                    <td>
                      <span className={`badge badge-cat-${(event.category || 'other').toLowerCase()}`}>
                        {event.category}
                      </span>
                    </td>
                    <td>
                      <div>{eventDateFormatted}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>
                        {event.startTime}
                      </div>
                    </td>
                    <td style={{ maxWidth: '180px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {event.venue}
                    </td>
                    <td>{regDateFormatted}</td>
                    <td>
                      {reg.status === 'registered' && (
                        <span className="badge badge-success">Registered</span>
                      )}
                      {reg.status === 'attended' && (
                        <span className="badge badge-primary">Attended</span>
                      )}
                      {reg.status === 'cancelled' && (
                        <span className="badge badge-neutral">Cancelled</span>
                      )}
                    </td>
                    <td>
                      <div className="flex items-center gap-2">
                        <Link
                          to={`/events/${event._id}`}
                          className="btn btn-secondary btn-sm"
                          title="View Details"
                        >
                          <ExternalLink size={14} />
                        </Link>

                        {/* Can cancel only if registered and not past */}
                        {reg.status === 'registered' && !isPast && (
                          <button
                            onClick={() => setCancelTarget(reg)}
                            className="btn btn-danger-outline btn-sm"
                            title="Cancel Registration"
                          >
                            Cancel
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <EmptyState
          icon={Ticket}
          title="No registrations found"
          description="You have not registered for any events matching this filter. Explore campus activities and reserve your seat today!"
          actionLabel="Explore Campus Events"
          onAction={() => (window.location.href = '/events')}
        />
      )}

      {/* Cancellation Dialog */}
      <ConfirmDialog
        isOpen={!!cancelTarget}
        onClose={() => setCancelTarget(null)}
        onConfirm={handleCancelConfirm}
        title="Cancel Event Registration?"
        message={`Are you sure you want to cancel your seat for "${cancelTarget?.event?.title}"? This will free your seat for other students.`}
        confirmText="Yes, Cancel Registration"
        type="danger"
        isLoading={cancelLoading}
      />
    </div>
  );
};
