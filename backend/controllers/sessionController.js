const Session = require('../models/Session');
const sendEmail = require('../utils/sendEmail');

// @desc    Get all sessions
// @route   GET /api/sessions
// @access  Private
exports.getSessions = async (req, res) => {
  try {
    const sessions = await Session.find({}).populate('trainer', 'name specialty');
    res.json(sessions);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create a session
// @route   POST /api/sessions
// @access  Private/Admin
exports.createSession = async (req, res) => {
  const { title, description, trainer, date, duration, maxParticipants } = req.body;

  try {
    console.log('[SESSION] Creating session with trainer:', trainer);
    
    if (!trainer) {
      return res.status(400).json({ message: 'Trainer is required' });
    }

    const session = await Session.create({
      title,
      description,
      trainer,
      date,
      duration,
      maxParticipants,
    });
    console.log('[SESSION] Session created successfully');
    res.status(201).json(session);
  } catch (error) {
    console.error('[SESSION] Create Error:', error.message);
    res.status(500).json({ message: error.message });
  }
};

// @desc    Book a session
// @route   POST /api/sessions/:id/book
// @access  Private/Member
exports.bookSession = async (req, res) => {
  try {
    const session = await Session.findById(req.params.id);

    if (!session) {
      return res.status(404).json({ message: 'Session not found' });
    }

    if (session.participants.length >= session.maxParticipants) {
      return res.status(400).json({ message: 'Session is full' });
    }

    if (session.participants.includes(req.user._id)) {
      return res.status(400).json({ message: 'Already booked this session' });
    }

    session.participants.push(req.user._id);
    await session.save();

    // Send confirmation email
    try {
      await sendEmail({
        email: req.user.email,
        subject: 'Session Booking Confirmation',
        message: `Hello ${req.user.name},\n\nYou have successfully booked the session: ${session.title}.\nDate: ${new Date(session.date).toLocaleDateString()}\n\nSee you there!`,
      });
    } catch (err) {
      console.error('Email could not be sent', err);
    }

    res.json({ message: 'Session booked successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
