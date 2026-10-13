import React, { useEffect, useState, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { eventsApi } from '../services/api.js';
import { EventCard } from '../components/EventCard.jsx';
import { CardSkeletonGrid } from '../components/LoadingSkeleton.jsx';
import { EmptyState } from '../components/EmptyState.jsx';
import { Search, Filter, RefreshCw, Calendar, ChevronLeft, ChevronRight, X } from 'lucide-react';

export const EventsPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  const [events, setEvents] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Filter state
  const searchTerm = searchParams.get('search') || '';
  const selectedCategory = searchParams.get('category') || 'all';
  const selectedDateFilter = searchParams.get('dateFilter') || 'all';
  const selectedSort = searchParams.get('sort') || 'eventDate_asc';
  const currentPage = parseInt(searchParams.get('page') || '1', 10);

  const categories = [
    'all',
    'Technical',
    'Workshop',
    'Hackathon',
    'Seminar',
    'Cultural',
    'Sports',
    'Other',
  ];

  const updateFilter = (key, value) => {
    const newParams = new URLSearchParams(searchParams);
    if (value && value !== 'all') {
      newParams.set(key, value);
    } else {
      newParams.delete(key);
    }
    // Reset to page 1 on filter changes
    if (key !== 'page') {
      newParams.delete('page');
    }
    setSearchParams(newParams);
  };

  const handleSearchChange = (e) => {
    const val = e.target.value;
    updateFilter('search', val);
  };

  const clearAllFilters = () => {
    setSearchParams(new URLSearchParams());
  };

  const loadEvents = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const res = await eventsApi.getEvents({
        page: currentPage,
        limit: 9,
        search: searchTerm,
        category: selectedCategory,
        dateFilter: selectedDateFilter,
        sort: selectedSort,
        status: 'published',
      });

      if (res.success) {
        setEvents(res.events || []);
        setPagination(res.pagination || { page: 1, totalPages: 1, total: 0 });
      }
    } catch (err) {
      console.error('Failed to load events:', err);
      setError(err.message || 'Failed to connect to backend server. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [currentPage, searchTerm, selectedCategory, selectedDateFilter, selectedSort]);

  useEffect(() => {
    loadEvents();
  }, [loadEvents]);

  return (
    <div className="page-container container">
      {/* Page Header */}
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>Campus Events</h1>
        <p style={{ color: 'var(--color-text-secondary)', fontSize: '1rem' }}>
          Browse all upcoming workshops, seminars, technical competitions, and cultural festivals.
        </p>
      </div>

      {/* Filter and Search Bar */}
      <div
        className="card"
        style={{
          padding: '1.25rem',
          marginBottom: '2rem',
          backgroundColor: '#ffffff',
        }}
      >
        <div className="flex flex-col gap-4">
          {/* Top Row: Search input + Date & Sort Dropdowns */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
            {/* Search Input */}
            <div style={{ position: 'relative' }}>
              <Search
                size={18}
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
                placeholder="Search by event title, organizer or venue..."
                value={searchTerm}
                onChange={handleSearchChange}
                className="form-input"
                style={{ paddingLeft: '38px' }}
              />
              {searchTerm && (
                <button
                  onClick={() => updateFilter('search', '')}
                  style={{
                    position: 'absolute',
                    right: '10px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    color: 'var(--color-text-muted)',
                  }}
                  aria-label="Clear search"
                >
                  <X size={16} />
                </button>
              )}
            </div>

            {/* Date Filter */}
            <div>
              <select
                value={selectedDateFilter}
                onChange={(e) => updateFilter('dateFilter', e.target.value)}
                className="form-select"
              >
                <option value="all">All Dates</option>
                <option value="upcoming">Upcoming Events Only</option>
                <option value="past">Past Events</option>
              </select>
            </div>

            {/* Sort Dropdown */}
            <div>
              <select
                value={selectedSort}
                onChange={(e) => updateFilter('sort', e.target.value)}
                className="form-select"
              >
                <option value="eventDate_asc">Sort by Date (Soonest first)</option>
                <option value="eventDate_desc">Sort by Date (Latest first)</option>
                <option value="newest">Sort by Recently Added</option>
              </select>
            </div>
          </div>

          {/* Category Tabs */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              overflowX: 'auto',
              paddingBottom: '0.25rem',
            }}
          >
            <span style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'var(--color-text-muted)', whiteSpace: 'nowrap' }}>
              Categories:
            </span>
            {categories.map((cat) => {
              const isSelected = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  onClick={() => updateFilter('category', cat)}
                  className={`btn btn-sm ${isSelected ? 'btn-primary' : 'btn-secondary'}`}
                  style={{
                    padding: '0.3rem 0.75rem',
                    borderRadius: 'var(--radius-full)',
                    fontSize: '0.8125rem',
                  }}
                >
                  {cat === 'all' ? 'All Categories' : cat}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Error State with Retry */}
      {error && (
        <div
          className="card"
          style={{
            padding: '2rem',
            textAlign: 'center',
            borderColor: 'var(--color-danger-light)',
            backgroundColor: 'var(--color-danger-light)',
            color: 'var(--color-danger-dark)',
            marginBottom: '2rem',
          }}
        >
          <p style={{ fontWeight: 600, marginBottom: '1rem', color: 'var(--color-danger-dark)' }}>
            {error}
          </p>
          <button onClick={loadEvents} className="btn btn-secondary btn-sm flex items-center gap-1" style={{ margin: '0 auto' }}>
            <RefreshCw size={14} />
            <span>Retry Loading Events</span>
          </button>
        </div>
      )}

      {/* Main Events Grid */}
      {loading ? (
        <CardSkeletonGrid count={6} />
      ) : events.length > 0 ? (
        <>
          <div className="grid grid-cols-1 grid-cols-2 grid-cols-3 gap-6" style={{ marginBottom: '2.5rem' }}>
            {events.map((evt) => (
              <EventCard key={evt._id} event={evt} />
            ))}
          </div>

          {/* Pagination Controls */}
          {pagination.totalPages > 1 && (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.75rem',
                marginTop: '2rem',
              }}
            >
              <button
                onClick={() => updateFilter('page', String(currentPage - 1))}
                disabled={currentPage <= 1}
                className="btn btn-secondary btn-sm"
              >
                <ChevronLeft size={16} />
                <span>Previous</span>
              </button>

              <span style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--color-text-secondary)' }}>
                Page {currentPage} of {pagination.totalPages} ({pagination.total} events)
              </span>

              <button
                onClick={() => updateFilter('page', String(currentPage + 1))}
                disabled={currentPage >= pagination.totalPages}
                className="btn btn-secondary btn-sm"
              >
                <span>Next</span>
                <ChevronRight size={16} />
              </button>
            </div>
          )}
        </>
      ) : (
        <EmptyState
          title="No events match your criteria"
          description="Try clearing your search query or switching categories to find other campus events."
          actionLabel="Clear All Filters"
          onAction={clearAllFilters}
        />
      )}
    </div>
  );
};
