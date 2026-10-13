import { Event } from '../models/Event.js';
import { Registration } from '../models/Registration.js';

export const listEvents = async ({
  page = 1,
  limit = 9,
  search = '',
  category = '',
  status = 'published',
  dateFilter = 'all', // 'all', 'upcoming', 'past'
  sort = 'eventDate_asc', // 'eventDate_asc', 'eventDate_desc', 'newest'
  userRole = 'student',
}) => {
  const query = {};

  // Status filtering: students can ONLY see published events
  if (userRole !== 'admin') {
    query.status = 'published';
  } else if (status && status !== 'all') {
    query.status = status;
  }

  // Category filter
  if (category && category !== 'all') {
    query.category = category;
  }

  // Text / keyword search
  if (search && search.trim()) {
    const searchRegex = new RegExp(search.trim(), 'i');
    query.$or = [
      { title: searchRegex },
      { description: searchRegex },
      { venue: searchRegex },
      { organizer: searchRegex },
    ];
  }

  // Date filtering
  const now = new Date();
  now.setHours(0, 0, 0, 0);

  if (dateFilter === 'upcoming') {
    query.eventDate = { $gte: now };
  } else if (dateFilter === 'past') {
    query.eventDate = { $lt: now };
  }

  // Sorting
  let sortOption = { eventDate: 1 };
  if (sort === 'eventDate_desc') {
    sortOption = { eventDate: -1 };
  } else if (sort === 'newest') {
    sortOption = { createdAt: -1 };
  } else if (sort === 'capacity_desc') {
    sortOption = { capacity: -1 };
  }

  const numericPage = Math.max(1, parseInt(page, 10));
  const numericLimit = Math.max(1, Math.min(100, parseInt(limit, 10)));
  const skip = (numericPage - 1) * numericLimit;

  const [events, total] = await Promise.all([
    Event.find(query)
      .sort(sortOption)
      .skip(skip)
      .limit(numericLimit)
      .populate('createdBy', 'name email')
      .lean(),
    Event.countDocuments(query),
  ]);

  // Attach live registration count and available seats for each event
  const eventIds = events.map((e) => e._id);
  const registrationCounts = await Registration.aggregate([
    {
      $match: {
        event: { $in: eventIds },
        status: { $in: ['registered', 'attended'] },
      },
    },
    {
      $group: {
        _id: '$event',
        count: { $sum: 1 },
      },
    },
  ]);

  const countMap = {};
  registrationCounts.forEach((r) => {
    countMap[r._id.toString()] = r.count;
  });

  const enrichedEvents = events.map((event) => {
    const registeredCount = countMap[event._id.toString()] || 0;
    const availableSeats = Math.max(0, event.capacity - registeredCount);
    return {
      ...event,
      registeredCount,
      availableSeats,
      isFull: registeredCount >= event.capacity,
    };
  });

  return {
    events: enrichedEvents,
    pagination: {
      total,
      page: numericPage,
      limit: numericLimit,
      totalPages: Math.ceil(total / numericLimit) || 1,
      hasMore: numericPage * numericLimit < total,
    },
  };
};

export const getEventDetails = async (eventId, { userRole = 'student' } = {}) => {
  const event = await Event.findById(eventId)
    .populate('createdBy', 'name email')
    .lean();

  if (!event) {
    const error = new Error('Event not found');
    error.statusCode = 404;
    throw error;
  }

  // Non-admins cannot view draft events
  if (userRole !== 'admin' && event.status === 'draft') {
    const error = new Error('Event not found or not published');
    error.statusCode = 404;
    throw error;
  }

  // Count active registrations
  const registeredCount = await Registration.countDocuments({
    event: event._id,
    status: { $in: ['registered', 'attended'] },
  });

  const availableSeats = Math.max(0, event.capacity - registeredCount);

  return {
    ...event,
    registeredCount,
    availableSeats,
    isFull: registeredCount >= event.capacity,
  };
};

export const createNewEvent = async (eventData, creatorId) => {
  const event = new Event({
    ...eventData,
    createdBy: creatorId,
  });
  return event.save();
};

export const updateEventById = async (eventId, updateData) => {
  const event = await Event.findById(eventId);
  if (!event) {
    const error = new Error('Event not found');
    error.statusCode = 404;
    throw error;
  }

  // If capacity is being updated, verify it doesn't violate active registrations
  if (updateData.capacity !== undefined) {
    const activeRegistrations = await Registration.countDocuments({
      event: event._id,
      status: { $in: ['registered', 'attended'] },
    });
    if (updateData.capacity < activeRegistrations) {
      const error = new Error(
        `Cannot reduce capacity to ${updateData.capacity}. There are already ${activeRegistrations} active registered participants.`
      );
      error.statusCode = 400;
      throw error;
    }
  }

  Object.assign(event, updateData);
  return event.save();
};

export const changeEventStatus = async (eventId, newStatus) => {
  const event = await Event.findById(eventId);
  if (!event) {
    const error = new Error('Event not found');
    error.statusCode = 404;
    throw error;
  }

  event.status = newStatus;
  return event.save();
};

export const deleteEventById = async (eventId) => {
  const event = await Event.findById(eventId);
  if (!event) {
    const error = new Error('Event not found');
    error.statusCode = 404;
    throw error;
  }

  // Check if active registrations exist
  const activeCount = await Registration.countDocuments({
    event: event._id,
    status: { $in: ['registered', 'attended'] },
  });

  if (activeCount > 0) {
    const error = new Error(
      `Cannot delete event with ${activeCount} active registrations. Please cancel the event first or notify participants.`
    );
    error.statusCode = 400;
    throw error;
  }

  // Delete associated cancelled registration records to maintain clean DB
  await Registration.deleteMany({ event: event._id });
  await Event.findByIdAndDelete(eventId);

  return { deleted: true, eventId };
};
