const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  password: {
    type: String,
    required: true,
    minlength: 6
  },
  name: {
    type: String,
    required: true,
    trim: true
  },
  // Thông tin cơ thể
  age: {
    type: Number,
    required: true,
    min: 1,
    max: 120
  },
  gender: {
    type: String,
    enum: ['male', 'female', 'other'],
    required: true
  },
  height: {
    type: Number, // cm
    required: true,
    min: 50,
    max: 300
  },
  weight: {
    type: Number, // kg
    required: true,
    min: 20,
    max: 500
  },
  activityLevel: {
    type: String,
    enum: ['sedentary', 'lightly_active', 'moderately_active', 'very_active', 'extremely_active'],
    required: true
  },
  // Mục tiêu dinh dưỡng
  goal: {
    type: String,
    enum: ['lose_weight', 'maintain_weight', 'gain_muscle'],
    required: true
  },
  // Chỉ số tính toán
  bmi: {
    type: Number
  },
  bmr: {
    type: Number
  },
  tdee: {
    type: Number
  },
  targetCalories: {
    type: Number
  },
  // Macro targets
  proteinTarget: {
    type: Number // grams
  },
  carbTarget: {
    type: Number // grams
  },
  fatTarget: {
    type: Number // grams
  },
  fiberTarget: {
    type: Number, // grams
    default: 25
  },
  // Cài đặt
  preferences: {
    dietaryRestrictions: [String],
    allergies: [String],
    favoriteFoods: [String]
  }
}, {
  timestamps: true
});

// Hash password và tính toán các chỉ số trước khi lưu
userSchema.pre('save', async function(next) {
  // Tính toán các chỉ số nếu có sự thay đổi thông tin cơ thể
  if (this.isModified('height') || this.isModified('weight') || this.isModified('age') || this.isModified('gender') || this.isModified('activityLevel') || this.isModified('goal')) {
    this.calculateNutritionalIndices();
  }

  // Hash password nếu nó được sửa đổi
  if (!this.isModified('password')) return next();
  
  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Compare input password with hashed password
userSchema.methods.comparePassword = async function(candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

// Calculate BMI, BMR, TDEE and macro targets
userSchema.methods.calculateNutritionalIndices = function() {
  // BMI
  const heightM = this.height / 100;
  if (heightM) {
    this.bmi = Number((this.weight / (heightM * heightM)).toFixed(2));
  }

  // BMR using Mifflin-St Jeor
  let bmr;
  if (this.gender === 'male') {
    bmr = 10 * this.weight + 6.25 * this.height - 5 * this.age + 5;
  } else if (this.gender === 'female') {
    bmr = 10 * this.weight + 6.25 * this.height - 5 * this.age - 161;
  } else {
    bmr = 10 * this.weight + 6.25 * this.height - 5 * this.age - 78; // average
  }
  this.bmr = Math.round(bmr);

  // Activity multipliers
  const multipliers = {
    sedentary: 1.2,
    lightly_active: 1.375,
    moderately_active: 1.55,
    very_active: 1.725,
    extremely_active: 1.9
  };
  this.tdee = Math.round(this.bmr * (multipliers[this.activityLevel] || 1.2));

  // Calorie adjustment based on goal
  let calorieAdjustment = 0;
  switch (this.goal) {
    case 'lose_weight':
      calorieAdjustment = -500;
      break;
    case 'gain_muscle':
      calorieAdjustment = 250;
      break;
    default:
      calorieAdjustment = 0;
  }
  this.targetCalories = this.tdee + calorieAdjustment;

  // Macro targets (basic rule of thumb)
  this.proteinTarget = Math.round(this.weight * 1.6); // grams
  this.fatTarget = Math.round(this.weight * 0.8); // grams
  const remainingCalories = this.targetCalories - (this.proteinTarget * 4 + this.fatTarget * 9);
  this.carbTarget = Math.round(remainingCalories / 4);
};

module.exports = mongoose.model('User', userSchema); 