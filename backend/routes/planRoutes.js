const express = require('express');
const router = express.Router();
const { getPlans, createPlan } = require('../controllers/planController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.route('/')
  .get(protect, getPlans)
  .post(protect, authorize('Trainer'), createPlan);

module.exports = router;
