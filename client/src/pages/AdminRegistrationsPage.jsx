import React, { useEffect, useState, useCallback } from 'react';
import { eventsApi, registrationsApi } from '../services/api.js';
import { useToast } from '../context/ToastContext.jsx';
import { TableSkeleton } from '../components/LoadingSkeleton.jsx';
import { EmptyState } from '../components/EmptyState.jsx';
import {
  Users,
  Search,
  CheckCircle2,
  XCircle,
  Calendar,
  Filter,
  Check,
  RefreshCw,
  Loader2,
} from 'lucide-react';

export const AdminRegistrationsPage = () => {
  const toast = useToast();

  const [events, setEvents] = useState([]);
  const [selectedEventId, setSelectedEventId] = useState('all');
  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [actionLoadingId, setActionLoadingId] = useState(null);

  // Load events for dropdown selector
  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const res = await eventsApi.getEvents({ limit: 100, status: 'all' });
        if (res.success && res.events) {
          setEvents(res.events);
        }
      } catch (err) {
        console.error('Failed to load events for dropdown:', err);
      }
    };
    fetchEvents();
  }, []);

  const loadRegistrations = useCallback(async () => {
    try {
      setLoading(true);
      let res;
      if (selectedEventId && selectedEventId !== 'all') {
        res = await registrationsApi.getEventRegistrations(selectedEventId, {
          search: searchTerm,
          status: statusFilter,
        });
      } else {
        res = await registrationsApi.getAllRegistrations({ limit: 150 });
      }

      if (res.success && res.registrations) {
        let list = res.registrations;
        // If 'all', do clientside search filtering
        if (selectedEventId === 'all') {
          if (statusFilter !== 'all') {
            list = list.filter((r) => r.status === statusFilter);
          }
          if (searchTerm.trim()) {
            const term = searchTerm.trim().toLowerCase();
            list = list.filter(
              (r) =>
                r.student?.name?.toLowerCase().includes(term) ||
                r.student?.email?.toLowerCase().includes(term) ||
                r.event?.title?.toLowerCase().includes(term)
            );
          }
        }
        setRegistrations(list);
      }
    } catch (err) {
      console.error('Failed to load registrations:', err);
      toast.error('Failed to load event participants.');
    } finally {
      setLoading(false);
    }
  }, [selectedEventId, searchTerm, statusFilter, toast]);

  useEffect(() => {
    loadRegistrations();
  }, [loadRegistrations]);

  const handleUpdateStatus = async (regId, nextStatus) => {
    try {
      setActionLoadingId(regId);
      const res = await registrationsApi.updateRegistrationStatus(regId, nextStatus);
      if (res.success) {
        toast.success(`Participant status updated to '${nextStatus}'.`);
        await loadRegistrations();
      }
    } catch (err) {
      toast.error(err.message || 'Failed to update status.');
    } finally {
      setActionLoadingId(null);
    }
  };

  const selectedEvent = events.find((e) => e._id === selectedEventId);

  return (
    <div className="page-container container">
      {/* Header */}
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '1.875rem', marginBottom: '0.25rem' }}>Participant Management</h1>
        <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.9375rem' }}>
          Track registrations across college events, verify student attendance, and monitor capacities.
        </p>
      </div>

      {/* Event Selector & Controls Bar */}
      <div className="card" style={{ padding: '1.25rem', marginBottom: '2rem' }}>
        <div className="flex flex-col gap-4">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem' }}>
            {/* Event Selector */}
            <div>
              <label className="form-label">Filter by Event</label>
              <select
                value={selectedEventId}
                onChange={(e) => setSelectedEventId(e.target.value)}
                className="form-select"
              >
                <option value="all">All Events ({events.length})</option>
                {events.map((evt) => (
                  <option key={evt._id} value={evt._id}>
                    {evt.title} ({evt.registeredCount || 0}/{evt.capacity})
                  </option>
                ))}
              </select>
            </div>

            {/* Status Filter */}
            <div>
              <label className="form-label">Registration Status</label>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="form-select"
              >
                <option value="all">All Statuses</option>
                <option value="registered">Registered</option>
                <option value="attended">Attended</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>

            {/* Student Search */}
            <div>
              <label className="form-label">Search Student</label>
              <div style={{ position: 'relative' }}>
                <Search
                  size={16}
                  style={{
                    position: 'absolute',
                    left: '12px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    color: 'var(--color-text-muted)',
                  }}
                />
                <input
                  type="text"
                  placeholder="Student name or email..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="form-input"
                  style={{ paddingLeft: '36px' }}
                />
              </div>
            </div>
          </div>

          {/* Selected Event Context Bar */}
          {selectedEvent && (
            <div
              style={{
                padding: '0.75rem 1rem',
                backgroundColor: 'var(--color-bg-subtle)',
                borderRadius: 'var(--radius-md)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                fontSize: '0.875rem',
                flexWrap: 'wrap',
                gap: '0.5rem',
              }}
            >
              <div>
                <strong>Event:</strong> {selectedEvent.title} (
                {new Date(selectedEvent.eventDate).toLocaleDateString()})
              </div>
              <div>
                <strong>Capacity:</strong> {selectedEvent.registeredCount || 0} /{' '}
                {selectedEvent.capacity} (
                {selectedEvent.availableSeats !== undefined
                  ? `${selectedEvent.availableSeats} open`
                  : 'N/A'}
                )
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Participant Records Table */}
      {loading ? (
        <TableSkeleton rows={6} cols={6} />
      ) : registrations.length > 0 ? (
        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>Student Name</th>
                <th>Email Address</th>
                <th>Event</th>
                <th>Registration Date</th>
                <th>Status</th>
                <th>Attendance Action</th>
              </tr>
            </thead>
            <tbody>
              {registrations.map((reg) => {
                const isActionLoading = actionLoadingId === reg._id;
                return (
                  <tr key={reg._id}>
                    <td style={{ fontWeight: 600 }}>{reg.student?.name || 'N/A'}</td>
                    <td>{reg.student?.email || 'N/A'}</td>
                    <td>{reg.event?.title || selectedEvent?.title || 'Unknown Event'}</td>
                    <td>
                      {new Date(reg.registeredAt).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      })}
                    </td>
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
                        {reg.status !== 'attended' ? (
                          <button
                            type="button"
                            onClick={() => handleUpdateStatus(reg._id, 'attended')}
                            disabled={isActionLoading}
                            className="btn btn-primary btn-sm flex items-center gap-1"
                            title="Mark Student Attended"
                          >
                            <Check size={14} />
                            <span>Mark Attended</span>
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleUpdateStatus(reg._id, 'registered')}
                            disabled={isActionLoading}
                            className="btn btn-secondary btn-sm"
                            title="Reset to Registered"
                          >
                            Reset
                          </button>
                        )}

                        {reg.status !== 'cancelled' && (
                          <button
                            type="button"
                            onClick={() => handleUpdateStatus(reg._id, 'cancelled')}
                            disabled={isActionLoading}
                            className="btn btn-danger-outline btn-sm"
                            title="Cancel Participant Registration"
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
          icon={Users}
          title="No participants found"
          description="There are no registrations matching your selected event or search filter."
        />
      )}
    </div>
  );
};
