const express = require('express');
const router = express.Router();
const { getSessions, createSession, bookSession } = require('../controllers/sessionController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.route('/')
  .get(protect, getSessions)
  .post(protect, authorize('Admin'), createSession);

router.post('/:id/book', protect, authorize('Member'), bookSession);

module.exports = router;
