const express = require('express');
const router = express.Router();
const User = require('../models/User');
const { protect, authorize } = require('../middleware/authMiddleware');

// @desc    Get all users
// @route   GET /api/users
// @access  Private/Admin/Trainer
router.get('/', protect, authorize('Admin', 'Trainer'), async (req, res) => {
  try {
    const users = await User.find({}).select('-password');
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Get all trainers
// @route   GET /api/users/trainers
// @access  Private/Admin
router.get('/trainers', protect, authorize('Admin'), async (req, res) => {
  try {
    const trainers = await User.find({ role: 'Trainer' }).select('-password');
    res.json(trainers);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Get user profile
// @route   GET /api/users/profile
// @access  Private
router.get('/profile', protect, async (req, res) => {
  const user = await User.findById(req.user._id).select('-password');
  if (user) {
    res.json(user);
  } else {
    res.status(404).json({ message: 'User not found' });
  }
});

// @desc    Delete user
// @route   DELETE /api/users/:id
// @access  Private/Admin
router.delete('/:id', protect, authorize('Admin'), async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (user) {
      await User.deleteOne({ _id: user._id });
      res.json({ message: 'User removed' });
    } else {
      res.status(404).json({ message: 'User not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Update attendance
// @route   POST /api/users/:id/attendance
// @access  Private/Admin/Trainer
router.post('/:id/attendance', protect, authorize('Admin', 'Trainer'), async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (user) {
      const { date, status } = req.body;
      user.attendance.push({ date: new Date(date), status });
      await user.save();
      res.json({ message: 'Attendance updated' });
    } else {
      res.status(404).json({ message: 'User not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Get dashboard stats
// @route   GET /api/users/stats
// @access  Private/Admin
router.get('/stats', protect, authorize('Admin'), async (req, res) => {
  try {
    const totalMembers = await User.countDocuments({ role: 'Member' });
    const activeMembers = await User.countDocuments({ role: 'Member', 'subscription.status': 'active' });
    const totalTrainers = await User.countDocuments({ role: 'Trainer' });
    
    res.json({
      totalMembers,
      activeMembers,
      totalTrainers
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Update user role
// @route   PUT /api/users/:id/role
// @access  Private/Admin
router.put('/:id/role', protect, authorize('Admin'), async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (user) {
      user.role = req.body.role;
      await user.save();
      res.json({ message: 'Role updated successfully' });
    } else {
      res.status(404).json({ message: 'User not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
