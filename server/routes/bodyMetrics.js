const express = require('express');
const { body, validationResult } = require('express-validator');
const BodyMetric = require('../models/BodyMetric');
const auth = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/body-metrics
// @desc    Lấy lịch sử chỉ số cơ thể
// @access  Private
router.get('/', auth, async (req, res) => {
  try {
    const { startDate, endDate, limit = 30 } = req.query;
    
    const query = { user: req.user.id };
    
    if (startDate || endDate) {
      query.date = {};
      if (startDate) {
        query.date.$gte = new Date(startDate);
      }
      if (endDate) {
        query.date.$lte = new Date(endDate);
      }
    }
    
    const metrics = await BodyMetric.find(query)
      .sort({ date: -1 })
      .limit(parseInt(limit));
    
    res.json(metrics);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Lỗi server');
  }
});

// @route   GET /api/body-metrics/:id
// @desc    Lấy chi tiết chỉ số cơ thể
// @access  Private
router.get('/:id', auth, async (req, res) => {
  try {
    const metric = await BodyMetric.findOne({ _id: req.params.id, user: req.user.id });
    
    if (!metric) {
      return res.status(404).json({ message: 'Không tìm thấy chỉ số cơ thể' });
    }
    
    // Tính thay đổi so với lần đo trước
    const changes = await metric.getChanges();
    
    res.json({
      ...metric.toObject(),
      changes
    });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Lỗi server');
  }
});

// @route   POST /api/body-metrics
// @desc    Tạo chỉ số cơ thể mới
// @access  Private
router.post('/', auth, [
  body('weight', 'Cân nặng phải là số từ 20-500 kg').optional().isFloat({ min: 20, max: 500 }),
  body('height', 'Chiều cao phải là số từ 50-300 cm').optional().isFloat({ min: 50, max: 300 }),
  body('waist', 'Vòng bụng phải là số dương').optional().isFloat({ min: 0 }),
  body('chest', 'Vòng ngực phải là số dương').optional().isFloat({ min: 0 }),
  body('hips', 'Vòng mông phải là số dương').optional().isFloat({ min: 0 }),
  body('biceps', 'Vòng bắp tay phải là số dương').optional().isFloat({ min: 0 }),
  body('thighs', 'Vòng đùi phải là số dương').optional().isFloat({ min: 0 }),
  body('calves', 'Vòng bắp chân phải là số dương').optional().isFloat({ min: 0 }),
  body('neck', 'Vòng cổ phải là số dương').optional().isFloat({ min: 0 }),
  body('bodyFatPercentage', 'Tỷ lệ mỡ phải là số từ 0-100').optional().isFloat({ min: 0, max: 100 }),
  body('muscleMass', 'Khối lượng cơ phải là số dương').optional().isFloat({ min: 0 }),
  body('waterPercentage', 'Tỷ lệ nước phải là số từ 0-100').optional().isFloat({ min: 0, max: 100 }),
  body('mood', 'Tâm trạng không hợp lệ').optional().isIn(['excellent', 'good', 'okay', 'bad', 'terrible']),
  body('energy', 'Năng lượng không hợp lệ').optional().isIn(['very_high', 'high', 'medium', 'low', 'very_low']),
  body('sleep', 'Giờ ngủ phải là số từ 0-24').optional().isFloat({ min: 0, max: 24 }),
  body('stress', 'Mức độ stress không hợp lệ').optional().isIn(['very_low', 'low', 'medium', 'high', 'very_high'])
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const metricData = {
      user: req.user.id,
      ...req.body,
      date: req.body.date ? new Date(req.body.date) : new Date()
    };

    const metric = new BodyMetric(metricData);
    await metric.save();

    // Tính thay đổi so với lần đo trước
    const changes = await metric.getChanges();
    
    res.json({
      ...metric.toObject(),
      changes
    });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Lỗi server');
  }
});

// @route   PUT /api/body-metrics/:id
// @desc    Cập nhật chỉ số cơ thể
// @access  Private
router.put('/:id', auth, async (req, res) => {
  try {
    const metric = await BodyMetric.findOne({ _id: req.params.id, user: req.user.id });
    
    if (!metric) {
      return res.status(404).json({ message: 'Không tìm thấy chỉ số cơ thể' });
    }

    // Cập nhật các trường
    const updateFields = [
      'weight', 'height', 'waist', 'chest', 'hips', 'biceps', 'thighs', 'calves', 'neck',
      'bodyFatPercentage', 'muscleMass', 'waterPercentage', 'notes', 'mood', 'energy', 'sleep', 'stress'
    ];

    updateFields.forEach(field => {
      if (req.body[field] !== undefined) {
        metric[field] = req.body[field];
      }
    });

    // Cập nhật photos nếu có
    if (req.body.photos) {
      metric.photos = req.body.photos;
    }

    await metric.save();

    // Tính thay đổi so với lần đo trước
    const changes = await metric.getChanges();
    
    res.json({
      ...metric.toObject(),
      changes
    });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Lỗi server');
  }
});

// @route   DELETE /api/body-metrics/:id
// @desc    Xóa chỉ số cơ thể
// @access  Private
router.delete('/:id', auth, async (req, res) => {
  try {
    const metric = await BodyMetric.findOneAndDelete({ _id: req.params.id, user: req.user.id });
    
    if (!metric) {
      return res.status(404).json({ message: 'Không tìm thấy chỉ số cơ thể' });
    }
    
    res.json({ message: 'Đã xóa chỉ số cơ thể' });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Lỗi server');
  }
});

// @route   GET /api/body-metrics/trends
// @desc    Lấy xu hướng chỉ số cơ thể
// @access  Private
router.get('/trends', auth, async (req, res) => {
  try {
    const { period = '30' } = req.query; // Số ngày
    const days = parseInt(period);
    
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);
    
    const metrics = await BodyMetric.find({
      user: req.user.id,
      date: { $gte: startDate }
    }).sort({ date: 1 });

    // Tính xu hướng cho các chỉ số chính
    const trends = {
      weight: calculateTrend(metrics, 'weight'),
      waist: calculateTrend(metrics, 'waist'),
      bodyFat: calculateTrend(metrics, 'bodyFatPercentage'),
      muscleMass: calculateTrend(metrics, 'muscleMass')
    };

    res.json({
      period: days,
      metrics,
      trends
    });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Lỗi server');
  }
});

// @route   GET /api/body-metrics/summary
// @desc    Lấy tổng kết chỉ số cơ thể
// @access  Private
router.get('/summary', auth, async (req, res) => {
  try {
    const { period = '30' } = req.query;
    const days = parseInt(period);
    
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);
    
    const metrics = await BodyMetric.find({
      user: req.user.id,
      date: { $gte: startDate }
    }).sort({ date: -1 });

    if (metrics.length === 0) {
      return res.json({
        period: days,
        latest: null,
        changes: null,
        averages: null
      });
    }

    const latest = metrics[0];
    const oldest = metrics[metrics.length - 1];

    // Tính thay đổi
    const changes = {};
    if (latest.weight && oldest.weight) {
      changes.weight = {
        value: latest.weight - oldest.weight,
        percentage: ((latest.weight - oldest.weight) / oldest.weight * 100).toFixed(2)
      };
    }

    if (latest.waist && oldest.waist) {
      changes.waist = {
        value: latest.waist - oldest.waist,
        percentage: ((latest.waist - oldest.waist) / oldest.waist * 100).toFixed(2)
      };
    }

    if (latest.bodyFatPercentage && oldest.bodyFatPercentage) {
      changes.bodyFat = {
        value: latest.bodyFatPercentage - oldest.bodyFatPercentage,
        percentage: ((latest.bodyFatPercentage - oldest.bodyFatPercentage) / oldest.bodyFatPercentage * 100).toFixed(2)
      };
    }

    // Tính trung bình
    const averages = {};
    const fields = ['weight', 'waist', 'bodyFatPercentage', 'muscleMass'];
    
    fields.forEach(field => {
      const values = metrics.filter(m => m[field]).map(m => m[field]);
      if (values.length > 0) {
        averages[field] = values.reduce((sum, val) => sum + val, 0) / values.length;
      }
    });

    res.json({
      period: days,
      latest,
      changes,
      averages,
      totalRecords: metrics.length
    });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Lỗi server');
  }
});

// Helper function để tính xu hướng
function calculateTrend(metrics, field) {
  const values = metrics.filter(m => m[field]).map(m => ({ date: m.date, value: m[field] }));
  
  if (values.length < 2) {
    return { trend: 'insufficient_data', slope: 0 };
  }

  // Tính slope bằng linear regression đơn giản
  const n = values.length;
  const sumX = values.reduce((sum, _, i) => sum + i, 0);
  const sumY = values.reduce((sum, v) => sum + v.value, 0);
  const sumXY = values.reduce((sum, v, i) => sum + i * v.value, 0);
  const sumXX = values.reduce((sum, _, i) => sum + i * i, 0);

  const slope = (n * sumXY - sumX * sumY) / (n * sumXX - sumX * sumX);
  
  let trend = 'stable';
  if (slope > 0.1) trend = 'increasing';
  else if (slope < -0.1) trend = 'decreasing';

  return {
    trend,
    slope: slope.toFixed(3),
    dataPoints: values.length
  };
}

module.exports = router; 