const mongoose = require('mongoose');
const User = require('./models/User');
const dotenv = require('dotenv');
const path = require('path');
dotenv.config({ path: path.join(__dirname, '.env') });

const checkDB = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  const users = await User.find({});
  console.log('--- DATABASE CHECK ---');
  console.log(`Total Users Found: ${users.length}`);
  users.forEach(u => {
    console.log(`- Name: ${u.name}, Email: ${u.email}, Role: ${u.role}`);
  });
  console.log('----------------------');
  process.exit();
};

checkDB();
