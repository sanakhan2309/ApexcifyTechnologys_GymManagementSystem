const mongoose = require('mongoose');

const planSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
  },
  content: {
    type: String, // Text content for now
    required: true,
  },
  type: {
    type: String,
    enum: ['Workout', 'Diet'],
    required: true,
  },
  category: {
    type: String,
    enum: ['Weight Loss', 'Muscle Gain', 'Keto Diet', 'General Fitness'],
    default: 'General Fitness',
  },
  trainer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  member: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  }
}, { timestamps: true });

module.exports = mongoose.model('Plan', planSchema);
