const mongoose = require('mongoose');
const Food = require('../models/Food');

async function cleanupFoods() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/diet_control');
  const result = await Food.deleteMany({});
  console.log('Đã xóa', result.deletedCount, 'món ăn trong collection foods');
  process.exit(0);
}

cleanupFoods().catch(console.error); 