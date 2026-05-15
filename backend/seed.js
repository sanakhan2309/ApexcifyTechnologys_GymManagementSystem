const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');
const Session = require('./models/Session');

dotenv.config();

const seedData = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    // Clear existing data
    await User.deleteMany({});
    await Session.deleteMany({});

    // Create Admin
    const admin = await User.create({
      name: 'Admin User',
      email: 'admin@gym.com',
      password: '12345678',
      role: 'Admin',
    });

    // Create Trainer
    const trainer = await User.create({
      name: 'John Trainer',
      email: 'trainer@gym.com',
      password: '12345678',
      role: 'Trainer',
      specialty: 'Yoga & Pilates',
    });

    // Create Member
    const member = await User.create({
      name: 'Jane Member',
      email: 'member@gym.com',
      password: '12345678',
      role: 'Member',
    });

    // Create Default Sessions
    const sessions = [
      {
        title: 'Morning Yoga',
        description: 'Start your day with a relaxing yoga session.',
        trainer: trainer._id,
        date: new Date(Date.now() + 86400000), // Tomorrow
        duration: 60,
        maxParticipants: 15,
        participants: []
      },
      {
        title: 'HIIT Blast',
        description: 'High-intensity interval training to burn fat.',
        trainer: trainer._id,
        date: new Date(Date.now() + 172800000), // Day after tomorrow
        duration: 45,
        maxParticipants: 10,
        participants: []
      },
      {
        title: 'Cardio Core',
        description: 'Intense cardio and core strengthening exercises.',
        trainer: trainer._id,
        date: new Date(Date.now() + 259200000), // 3 days later
        duration: 50,
        maxParticipants: 12,
        participants: []
      }
    ];

    await Session.insertMany(sessions);

    console.log('Data Seeded Successfully with Sessions!');
    process.exit();
  } catch (error) {
    console.error('Error seeding data:', error);
    process.exit(1);
  }
};

seedData();
