import Event from '../models/Event.js';
import Registration from '../models/Registration.js';

// Helper to auto-update and evaluate event status based on date
const checkAndUpdateStatus = async (event) => {
  const eventDate = new Date(event.date);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  eventDate.setHours(0, 0, 0, 0);

  const correctStatus = eventDate < today ? 'Completed' : 'Upcoming';
  if (event.status !== correctStatus) {
    event.status = correctStatus;
    await event.save();
  }
  return event;
};

// @desc    Create a new event
// @route   POST /api/events
// @access  Private/Admin
export const createEvent = async (req, res) => {
  const { title, description, date, time, venue, category, image } = req.body;

  try {
    const eventDate = new Date(date);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    eventDate.setHours(0, 0, 0, 0);
    const status = eventDate < today ? 'Completed' : 'Upcoming';

    const event = await Event.create({
      title,
      description,
      date,
      time,
      venue,
      category,
      image: image || 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800&auto=format&fit=crop&q=60', // Fallback high quality event image
      status,
    });

    res.status(201).json(event);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Get all events with filters (search, category, status)
// @route   GET /api/events
// @access  Public
export const getEvents = async (req, res) => {
  const { search, category, status } = req.query;

  try {
    let query = {};

    // Search filter
    if (search) {
      query.title = { $regex: search, $options: 'i' };
    }

    // Category filter
    if (category && category !== 'All') {
      query.category = category;
    }

    // Status filter
    if (status && status !== 'All') {
      query.status = status;
    }

    let events = await Event.find(query).sort({ date: 1 });

    // Auto-update status for returned events based on current time
    const updatedEvents = [];
    for (let event of events) {
      const updatedEvent = await checkAndUpdateStatus(event);
      updatedEvents.push(updatedEvent);
    }

    res.json(updatedEvents);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get event by ID
// @route   GET /api/events/:id
// @access  Public
export const getEventById = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);

    if (event) {
      const updatedEvent = await checkAndUpdateStatus(event);
      res.json(updatedEvent);
    } else {
      res.status(404).json({ message: 'Event not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update an event
// @route   PUT /api/events/:id
// @access  Private/Admin
export const updateEvent = async (req, res) => {
  const { title, description, date, time, venue, category, image, status } = req.body;

  try {
    const event = await Event.findById(req.params.id);

    if (event) {
      event.title = title || event.title;
      event.description = description || event.description;
      event.date = date || event.date;
      event.time = time || event.time;
      event.venue = venue || event.venue;
      event.category = category || event.category;
      event.image = image !== undefined ? image : event.image;
      
      if (status) {
        event.status = status;
      } else if (date) {
        // Recalculate status based on new date if not explicitly set
        const eventDate = new Date(date);
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        eventDate.setHours(0, 0, 0, 0);
        event.status = eventDate < today ? 'Completed' : 'Upcoming';
      }

      const updatedEvent = await event.save();
      res.json(updatedEvent);
    } else {
      res.status(404).json({ message: 'Event not found' });
    }
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Delete an event
// @route   DELETE /api/events/:id
// @access  Private/Admin
export const deleteEvent = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);

    if (event) {
      // Cascading delete: Remove all registrations associated with this event
      await Registration.deleteMany({ eventId: event._id });
      await Event.deleteOne({ _id: event._id });
      
      res.json({ message: 'Event and associated registrations deleted successfully' });
    } else {
      res.status(404).json({ message: 'Event not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
