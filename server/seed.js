const mongoose = require('mongoose');
const { seedFoods } = require('./utils/seedData');
const Food = require('./models/Food');
require('dotenv').config();

async function main() {
  const connStr = process.env.MONGODB_URI || 'mongodb://localhost:27017/diet_control';
  console.log('SEED: Kết nối MongoDB URI:', connStr);
  
  try {
    await mongoose.connect(connStr);
    console.log('SEED: Đã kết nối MongoDB.');
    
    await seedFoods();
    
    const count = await Food.countDocuments();
    console.log(`SEED: Hoàn tất! Số lượng món ăn trong DB: ${count}`);
    
  } catch (error) {
    console.error('SEED: Gặp lỗi trong quá trình seed:', error);
  } finally {
    await mongoose.disconnect();
    console.log('SEED: Đã ngắt kết nối MongoDB.');
    process.exit(0);
  }
}

main(); 