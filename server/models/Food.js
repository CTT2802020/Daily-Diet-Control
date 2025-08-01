const mongoose = require('mongoose');

const foodSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  nameVietnamese: {
    type: String,
    trim: true
  },
  category: {
    type: String,
    enum: ['vegetables', 'fruits', 'grains', 'proteins', 'dairy', 'fats', 'beverages', 'snacks', 'other'],
    required: true
  },
  // Thông tin dinh dưỡng per 100g
  calories: {
    type: Number,
    required: true,
    min: 0
  },
  protein: {
    type: Number,
    required: true,
    min: 0
  },
  carbs: {
    type: Number,
    required: true,
    min: 0
  },
  fat: {
    type: Number,
    required: true,
    min: 0
  },
  fiber: {
    type: Number,
    default: 0,
    min: 0
  },
  sugar: {
    type: Number,
    default: 0,
    min: 0
  },
  sodium: {
    type: Number,
    default: 0,
    min: 0
  },
  // Vitamin và khoáng chất
  vitamins: {
    vitaminA: { type: Number, default: 0 },
    vitaminC: { type: Number, default: 0 },
    vitaminD: { type: Number, default: 0 },
    vitaminE: { type: Number, default: 0 },
    vitaminK: { type: Number, default: 0 },
    vitaminB1: { type: Number, default: 0 },
    vitaminB2: { type: Number, default: 0 },
    vitaminB3: { type: Number, default: 0 },
    vitaminB6: { type: Number, default: 0 },
    vitaminB12: { type: Number, default: 0 },
    folate: { type: Number, default: 0 }
  },
  minerals: {
    calcium: { type: Number, default: 0 },
    iron: { type: Number, default: 0 },
    magnesium: { type: Number, default: 0 },
    phosphorus: { type: Number, default: 0 },
    potassium: { type: Number, default: 0 },
    zinc: { type: Number, default: 0 }
  },
  // Thông tin bổ sung
  servingSize: {
    type: String,
    default: '100g'
  },
  commonServingSizes: [{
    name: String,
    amount: Number,
    unit: String
  }],
  tags: [String], // Để tìm kiếm dễ dàng
  isCustom: {
    type: Boolean,
    default: false
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }
}, {
  timestamps: true
});

// Index để tìm kiếm nhanh
foodSchema.index({ name: 'text', nameVietnamese: 'text', tags: 'text' });

// Method để tính dinh dưỡng theo khối lượng
foodSchema.methods.calculateNutrition = function(amount) {
  const multiplier = amount / 100; // Vì dữ liệu được lưu per 100g
  
  return {
    calories: Math.round(this.calories * multiplier),
    protein: Math.round(this.protein * multiplier * 10) / 10,
    carbs: Math.round(this.carbs * multiplier * 10) / 10,
    fat: Math.round(this.fat * multiplier * 10) / 10,
    fiber: Math.round(this.fiber * multiplier * 10) / 10,
    sugar: Math.round(this.sugar * multiplier * 10) / 10,
    sodium: Math.round(this.sodium * multiplier * 10) / 10
  };
};

module.exports = mongoose.model('Food', foodSchema); 