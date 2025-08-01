const mongoose = require('mongoose');
const User = require('../models/User');

async function seedTestUser() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/diet_control');
  const email = 'testuser@example.com';
  const password = '123456';
  const name = 'Test User';
  const age = 25;
  const gender = 'male';
  const height = 170;
  const weight = 65;
  const activityLevel = 'moderately_active';
  const goal = 'maintain_weight';

  // Xóa user cũ nếu đã tồn tại
  await User.deleteOne({ email });

  const user = new User({
    email,
    password,
    name,
    age,
    gender,
    height,
    weight,
    activityLevel,
    goal
  });
  await user.save();
  console.log('Đã seed user test:', email, '/', password);
  process.exit(0);
}

seedTestUser().catch(console.error); 