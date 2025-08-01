const mongoose = require('mongoose');
const Meal = require('../models/Meal');

async function cleanup() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/diet_control');
  const meals = await Meal.find();
  let count = 0;
  for (const meal of meals) {
    let invalid = false;
    for (const item of meal.items) {
      const amount = Number(item.amount);
      if (!amount || isNaN(amount) || amount <= 0) {
        invalid = true;
        break;
      }
      const nutritionFields = ['calories','protein','carbs','fat','fiber','sugar','sodium'];
      for (const field of nutritionFields) {
        if (typeof item[field] !== 'number' || isNaN(item[field])) {
          invalid = true;
          break;
        }
      }
      if (invalid) break;
    }
    if (invalid) {
      await Meal.deleteOne({ _id: meal._id });
      count++;
    }
  }
  console.log('Deleted', count, 'meals with null food');
  process.exit(0);
}

cleanup().catch(console.error); 