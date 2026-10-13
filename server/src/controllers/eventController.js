import * as eventService from '../services/eventService.js';

export const getEvents = async (req, res, next) => {
  try {
    const {
      page,
      limit,
      search,
      category,
      status,
      dateFilter,
      sort,
    } = req.query;

    const userRole = req.user?.role || 'student';

    const result = await eventService.listEvents({
      page,
      limit,
      search,
      category,
      status,
      dateFilter,
      sort,
      userRole,
    });

    res.status(200).json({
      success: true,
      ...result,
    });
  } catch (error) {
    next(error);
  }
};

export const getEventById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userRole = req.user?.role || 'student';

    const event = await eventService.getEventDetails(id, { userRole });

    res.status(200).json({
      success: true,
      event,
    });
  } catch (error) {
    next(error);
  }
};

export const createEvent = async (req, res, next) => {
  try {
    const newEvent = await eventService.createNewEvent(req.body, req.user._id);

    res.status(201).json({
      success: true,
      message: 'Event created successfully.',
      event: newEvent,
    });
  } catch (error) {
    next(error);
  }
};

export const updateEvent = async (req, res, next) => {
  try {
    const { id } = req.params;
    const updated = await eventService.updateEventById(id, req.body);

    res.status(200).json({
      success: true,
      message: 'Event updated successfully.',
      event: updated,
    });
  } catch (error) {
    next(error);
  }
};

export const updateEventStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const updated = await eventService.changeEventStatus(id, status);

    res.status(200).json({
      success: true,
      message: `Event status updated to '${status}'.`,
      event: updated,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteEvent = async (req, res, next) => {
  try {
    const { id } = req.params;
    const result = await eventService.deleteEventById(id);

    res.status(200).json({
      success: true,
      message: 'Event deleted successfully.',
      ...result,
    });
  } catch (error) {
    next(error);
  }
};
