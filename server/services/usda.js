const axios = require('axios');
const Food = require('../models/Food');

const API_KEY = process.env.USDA_API_KEY;
if (!API_KEY) {
  console.warn('USDA_API_KEY is not set. USDA import service will not work without it.');
}

// Map USDA nutrient numbers to keys in our Food schema
const NUTRIENT_MAP = {
  calories: '208', // Energy, kcal
  protein: '203',
  carbs: '205',
  fat: '204',
  fiber: '291',
};

function getNutrient(item, code) {
  const found = item.foodNutrients?.find(n => n.nutrientNumber === code);
  return found ? Number(found.value) : 0;
}

async function searchAndSave(query) {
  if (!API_KEY) throw new Error('USDA API key not configured');
  // 1. Check existing
  const existing = await Food.findOne({ name: new RegExp(`^${query}$`, 'i') });
  if (existing) return existing;

  // 2. Call USDA API
  const url = `https://api.nal.usda.gov/fdc/v1/foods/search?api_key=${API_KEY}&pageSize=1&query=${encodeURIComponent(query)}`;
  const { data } = await axios.get(url);
  if (!data.foods || data.foods.length === 0) {
    throw new Error('Không tìm thấy thực phẩm trên USDA');
  }
  const item = data.foods[0];

  // 3. Extract nutrients
  const calories = getNutrient(item, NUTRIENT_MAP.calories);
  const protein = getNutrient(item, NUTRIENT_MAP.protein);
  const carbs = getNutrient(item, NUTRIENT_MAP.carbs);
  const fat = getNutrient(item, NUTRIENT_MAP.fat);
  const fiber = getNutrient(item, NUTRIENT_MAP.fiber);

  if (calories === 0 && protein === 0 && carbs === 0 && fat === 0) {
    throw new Error('Dữ liệu USDA không đầy đủ');
  }

  const newFood = new Food({
    name: item.description,
    category: 'other',
    calories,
    protein,
    carbs,
    fat,
    fiber,
    tags: ['usda'],
    isCustom: true,
  });
  await newFood.save();
  return newFood;
}

module.exports = {
  searchAndSave,
};