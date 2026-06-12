import Registration from '../models/Registration.js';
import Event from '../models/Event.js';
import User from '../models/User.js';

// @desc    Register for an event
// @route   POST /api/registrations
// @access  Private (Student)
export const registerForEvent = async (req, res) => {
  const { eventId } = req.body;
  const userId = req.user._id;

  try {
    const event = await Event.findById(eventId);
    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    // Check if event is completed
    const today = new Date();
    if (event.status === 'Completed' || new Date(event.date) < today) {
      return res.status(400).json({ message: 'Registration failed. This event is already completed.' });
    }

    // Check if already registered
    const existingRegistration = await Registration.findOne({ userId, eventId });
    if (existingRegistration) {
      return res.status(400).json({ message: 'You are already registered for this event' });
    }

    const registration = await Registration.create({
      userId,
      eventId,
    });

    res.status(201).json({
      message: 'Successfully registered for the event',
      registration,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Cancel registration
// @route   DELETE /api/registrations/event/:eventId
// @access  Private (Student)
export const cancelRegistration = async (req, res) => {
  const { eventId } = req.params;
  const userId = req.user._id;

  try {
    const registration = await Registration.findOneAndDelete({ userId, eventId });

    if (!registration) {
      return res.status(404).json({ message: 'Registration not found' });
    }

    res.json({ message: 'Registration successfully cancelled' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get student's registered events ("My Events")
// @route   GET /api/registrations/my
// @access  Private (Student)
export const getMyRegistrations = async (req, res) => {
  const userId = req.user._id;

  try {
    const registrations = await Registration.find({ userId })
      .populate('eventId')
      .sort({ registeredAt: -1 });
      
    res.json(registrations);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all registrations (Admin lookup)
// @route   GET /api/registrations
// @access  Private/Admin
export const getAllRegistrations = async (req, res) => {
  try {
    const registrations = await Registration.find()
      .populate('userId', 'name email profileImage')
      .populate('eventId', 'title date venue category status')
      .sort({ registeredAt: -1 });

    res.json(registrations);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get dashboard metrics for administrators
// @route   GET /api/registrations/stats
// @access  Private/Admin
export const getAdminStats = async (req, res) => {
  try {
    const totalEvents = await Event.countDocuments();
    const totalStudents = await User.countDocuments({ role: 'student' });
    const totalRegistrations = await Registration.countDocuments();
    
    // Aggregate events category counts
    const categoriesStats = await Event.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } }
    ]);

    // Count upcoming vs completed
    const upcomingEvents = await Event.countDocuments({ status: 'Upcoming' });
    const completedEvents = await Event.countDocuments({ status: 'Completed' });

    // Most popular events (based on registration aggregates)
    const registrationsPerEvent = await Registration.aggregate([
      { $group: { _id: '$eventId', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 5 }
    ]);
    
    const popularEvents = [];
    for (let item of registrationsPerEvent) {
      const event = await Event.findById(item._id).select('title category date venue status');
      if (event) {
        popularEvents.push({
          event,
          registrationCount: item.count,
        });
      }
    }

    res.json({
      totalEvents,
      totalStudents,
      totalRegistrations,
      upcomingEvents,
      completedEvents,
      categoriesStats,
      popularEvents,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
