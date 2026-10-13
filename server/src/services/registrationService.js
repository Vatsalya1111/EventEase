import { Registration } from '../models/Registration.js';
import { Event } from '../models/Event.js';

export const registerStudentForEvent = async (studentId, eventId) => {
  // 1. Fetch event
  const event = await Event.findById(eventId);
  if (!event) {
    const error = new Error('Event not found');
    error.statusCode = 404;
    throw error;
  }

  // 2. Rule: Event must be published
  if (event.status !== 'published') {
    const error = new Error(
      `Cannot register for this event because it is currently ${event.status}.`
    );
    error.statusCode = 400;
    throw error;
  }

  // 3. Rule: Event must not be in the past
  const now = new Date();
  if (new Date(event.eventDate).getTime() < now.setHours(0, 0, 0, 0)) {
    const error = new Error('Cannot register for past events.');
    error.statusCode = 400;
    throw error;
  }

  // 4. Rule: Prevent duplicate active registration
  const existingRegistration = await Registration.findOne({
    student: studentId,
    event: eventId,
  });

  if (existingRegistration) {
    if (existingRegistration.status === 'registered') {
      const error = new Error('You are already registered for this event.');
      error.statusCode = 409;
      throw error;
    }
    if (existingRegistration.status === 'attended') {
      const error = new Error('You have already attended this event.');
      error.statusCode = 409;
      throw error;
    }

    // If previously cancelled, check capacity before reactivating
    const activeCount = await Registration.countDocuments({
      event: eventId,
      status: { $in: ['registered', 'attended'] },
    });

    if (activeCount >= event.capacity) {
      const error = new Error('Registration closed: This event has reached its maximum capacity.');
      error.statusCode = 400;
      throw error;
    }

    // Reactivate cancelled registration
    existingRegistration.status = 'registered';
    existingRegistration.registeredAt = new Date();
    await existingRegistration.save();
    return existingRegistration.populate('event');
  }

  // 5. Rule: Capacity check
  const activeCount = await Registration.countDocuments({
    event: eventId,
    status: { $in: ['registered', 'attended'] },
  });

  if (activeCount >= event.capacity) {
    const error = new Error('Registration closed: This event has reached its maximum capacity.');
    error.statusCode = 400;
    throw error;
  }

  // 6. Create registration record
  const registration = new Registration({
    student: studentId,
    event: eventId,
    status: 'registered',
    registeredAt: new Date(),
  });

  await registration.save();
  return registration.populate('event');
};

export const getStudentRegistrations = async (studentId, { status } = {}) => {
  const query = { student: studentId };
  if (status && status !== 'all') {
    query.status = status;
  }

  const registrations = await Registration.find(query)
    .populate('event')
    .sort({ registeredAt: -1 })
    .lean();

  return registrations;
};

export const cancelStudentRegistration = async (registrationId, studentId, userRole = 'student') => {
  const registration = await Registration.findById(registrationId).populate('event');
  if (!registration) {
    const error = new Error('Registration record not found');
    error.statusCode = 404;
    throw error;
  }

  // Rule: Students can only cancel their own registrations
  if (userRole !== 'admin' && registration.student.toString() !== studentId.toString()) {
    const error = new Error('Unauthorized: You cannot cancel another student registration.');
    error.statusCode = 403;
    throw error;
  }

  if (registration.status === 'cancelled') {
    const error = new Error('Registration is already cancelled.');
    error.statusCode = 400;
    throw error;
  }

  registration.status = 'cancelled';
  await registration.save();

  return registration;
};

export const getEventRegistrationsForAdmin = async (
  eventId,
  { search = '', status = 'all' } = {}
) => {
  const query = { event: eventId };
  if (status && status !== 'all') {
    query.status = status;
  }

  let registrations = await Registration.find(query)
    .populate('student', 'name email createdAt')
    .sort({ registeredAt: -1 })
    .lean();

  if (search && search.trim()) {
    const term = search.trim().toLowerCase();
    registrations = registrations.filter(
      (r) =>
        r.student?.name?.toLowerCase().includes(term) ||
        r.student?.email?.toLowerCase().includes(term)
    );
  }

  return registrations;
};

export const getAllRegistrationsForAdmin = async ({ limit = 100 } = {}) => {
  return Registration.find()
    .populate('student', 'name email')
    .populate('event', 'title eventDate category venue capacity')
    .sort({ registeredAt: -1 })
    .limit(limit)
    .lean();
};

export const updateRegistrationStatusByAdmin = async (registrationId, newStatus) => {
  const registration = await Registration.findById(registrationId)
    .populate('student', 'name email')
    .populate('event', 'title capacity');

  if (!registration) {
    const error = new Error('Registration record not found');
    error.statusCode = 404;
    throw error;
  }

  registration.status = newStatus;
  await registration.save();
  return registration;
};
