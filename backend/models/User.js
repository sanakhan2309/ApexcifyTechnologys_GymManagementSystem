const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  email: {
    type: String,
    required: true,
    unique: true,
  },
  password: {
    type: String,
    required: true,
  },
  role: {
    type: String,
    enum: ['Admin', 'Trainer', 'Member'],
    default: 'Member',
  },
  specialty: { // For Trainers
    type: String,
  },
  attendance: [{
    date: Date,
    status: { type: String, enum: ['Present', 'Absent'] }
  }],
  subscription: {
    status: { type: String, enum: ['active', 'inactive'], default: 'inactive' },
    stripeId: String,
    plan: String
  }
}, { timestamps: true });

// Hash password before saving
userSchema.pre('save', async function() {
  if (!this.isModified('password')) return;
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

// Match password
userSchema.methods.matchPassword = async function(enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
