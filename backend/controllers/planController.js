const Plan = require('../models/Plan');

// @desc    Get plans for a member
// @route   GET /api/plans
// @access  Private
exports.getPlans = async (req, res) => {
  try {
    let plans;
    if (req.user.role === 'Member') {
      plans = await Plan.find({ member: req.user._id }).populate('trainer', 'name');
    } else if (req.user.role === 'Trainer') {
      plans = await Plan.find({ trainer: req.user._id }).populate('member', 'name');
    } else {
      plans = await Plan.find({}).populate('trainer member', 'name');
    }
    res.json(plans);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create a plan
// @route   POST /api/plans
// @access  Private/Trainer
exports.createPlan = async (req, res) => {
  const { title, content, type, category, memberId } = req.body;

  try {
    const plan = await Plan.create({
      title,
      content,
      type,
      category,
      trainer: req.user._id,
      member: memberId,
    });
    res.status(201).json(plan);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};
