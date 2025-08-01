const mongoose = require('mongoose');

const bodyMetricSchema = new mongoose.Schema({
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
  // Các chỉ số cơ thể
  weight: {
    type: Number,
    min: 20,
    max: 500
  },
  height: {
    type: Number,
    min: 50,
    max: 300
  },
  // Số đo cơ thể
  waist: {
    type: Number,
    min: 0
  },
  chest: {
    type: Number,
    min: 0
  },
  hips: {
    type: Number,
    min: 0
  },
  biceps: {
    type: Number,
    min: 0
  },
  thighs: {
    type: Number,
    min: 0
  },
  calves: {
    type: Number,
    min: 0
  },
  neck: {
    type: Number,
    min: 0
  },
  // Chỉ số cơ thể
  bodyFatPercentage: {
    type: Number,
    min: 0,
    max: 100
  },
  muscleMass: {
    type: Number,
    min: 0
  },
  waterPercentage: {
    type: Number,
    min: 0,
    max: 100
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
  // Ảnh (có thể lưu URL hoặc base64)
  photos: [{
    type: String, // URL hoặc base64
    description: String,
    bodyPart: String
  }],
  // Ghi chú
  notes: {
    type: String,
    trim: true
  },
  // Cảm nhận
  mood: {
    type: String,
    enum: ['excellent', 'good', 'okay', 'bad', 'terrible']
  },
  energy: {
    type: String,
    enum: ['very_high', 'high', 'medium', 'low', 'very_low']
  },
  sleep: {
    type: Number,
    min: 0,
    max: 24
  },
  stress: {
    type: String,
    enum: ['very_low', 'low', 'medium', 'high', 'very_high']
  }
}, {
  timestamps: true
});

// Tính toán các chỉ số trước khi lưu
bodyMetricSchema.pre('save', function(next) {
  if (this.weight && this.height) {
    const heightInMeters = this.height / 100;
    this.bmi = this.weight / (heightInMeters * heightInMeters);
  }
  next();
});

// Index để tìm kiếm nhanh
bodyMetricSchema.index({ user: 1, date: -1 });

// Method để tính thay đổi so với lần đo trước
bodyMetricSchema.methods.getChanges = async function() {
  const previousMetric = await this.constructor.findOne({
    user: this.user,
    date: { $lt: this.date }
  }).sort({ date: -1 });

  if (!previousMetric) return null;

  const changes = {};
  
  if (this.weight && previousMetric.weight) {
    changes.weight = this.weight - previousMetric.weight;
    changes.weightPercentage = ((changes.weight / previousMetric.weight) * 100).toFixed(2);
  }
  
  if (this.waist && previousMetric.waist) {
    changes.waist = this.waist - previousMetric.waist;
  }
  
  if (this.chest && previousMetric.chest) {
    changes.chest = this.chest - previousMetric.chest;
  }
  
  if (this.hips && previousMetric.hips) {
    changes.hips = this.hips - previousMetric.hips;
  }
  
  if (this.bodyFatPercentage && previousMetric.bodyFatPercentage) {
    changes.bodyFat = this.bodyFatPercentage - previousMetric.bodyFatPercentage;
  }
  
  if (this.muscleMass && previousMetric.muscleMass) {
    changes.muscleMass = this.muscleMass - previousMetric.muscleMass;
  }
  
  return changes;
};

module.exports = mongoose.model('BodyMetric', bodyMetricSchema); 