const mongoose = require('mongoose');
const Session = require('./models/Session');
const dotenv = require('dotenv');
const path = require('path');
dotenv.config({ path: path.join(__dirname, '.env') });

const checkSessions = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    const sessions = await Session.find({});
    console.log('--- SESSION CHECK ---');
    console.log(`Total Sessions Found: ${sessions.length}`);
    sessions.forEach((s, i) => {
      console.log(`${i+1}. Title: ${s.title}, Participants: ${s.participants ? s.participants.length : 'UNDEFINED'}`);
    });
    console.log('----------------------');
    process.exit();
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

checkSessions();
