const mongoose = require('mongoose');

const mealItemSchema = new mongoose.Schema({
  food: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Food',
    required: true
  },
  amount: {
    type: Number,
    required: true,
    min: 0
  },
  unit: {
    type: String,
    default: 'g'
  },
  // Dinh dưỡng đã tính toán
  calories: {
    type: Number,
    required: true
  },
  protein: {
    type: Number,
    required: true
  },
  carbs: {
    type: Number,
    required: true
  },
  fat: {
    type: Number,
    required: true
  },
  fiber: {
    type: Number,
    default: 0
  },
  sugar: {
    type: Number,
    default: 0
  },
  sodium: {
    type: Number,
    default: 0
  }
});

const mealSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  date: {
    type: Date,
    required: true,
    default: Date.now
  },
  mealType: {
    type: String,
    enum: ['breakfast', 'lunch', 'dinner', 'snack'],
    required: true
  },
  items: [mealItemSchema],
  // Tổng dinh dưỡng của bữa ăn
  totalCalories: {
    type: Number,
    default: 0
  },
  totalProtein: {
    type: Number,
    default: 0
  },
  totalCarbs: {
    type: Number,
    default: 0
  },
  totalFat: {
    type: Number,
    default: 0
  },
  totalFiber: {
    type: Number,
    default: 0
  },
  totalSugar: {
    type: Number,
    default: 0
  },
  totalSodium: {
    type: Number,
    default: 0
  },
  // Thông tin bổ sung
  notes: {
    type: String,
    trim: true
  },
  mealTime: {
    type: Date
  },
  location: {
    type: String,
    trim: true
  },
  mood: {
    type: String,
    enum: ['great', 'good', 'okay', 'bad', 'terrible']
  },
  // Đánh giá bữa ăn
  rating: {
    type: Number,
    min: 1,
    max: 5
  },
  isCompleted: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Tính tổng dinh dưỡng trước khi lưu
mealSchema.pre('save', function(next) {
  this.calculateTotals();
  next();
});

mealSchema.methods.calculateTotals = function() {
  this.totalCalories = this.items.reduce((sum, item) => sum + item.calories, 0);
  this.totalProtein = this.items.reduce((sum, item) => sum + item.protein, 0);
  this.totalCarbs = this.items.reduce((sum, item) => sum + item.carbs, 0);
  this.totalFat = this.items.reduce((sum, item) => sum + item.fat, 0);
  this.totalFiber = this.items.reduce((sum, item) => sum + item.fiber, 0);
  this.totalSugar = this.items.reduce((sum, item) => sum + item.sugar, 0);
  this.totalSodium = this.items.reduce((sum, item) => sum + item.sodium, 0);
};

// Index để tìm kiếm nhanh
mealSchema.index({ user: 1, date: 1, mealType: 1 });

module.exports = mongoose.model('Meal', mealSchema); 