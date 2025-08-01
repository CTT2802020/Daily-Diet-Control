const express = require('express');
const util = require('util');
const jwt = require('jsonwebtoken');
const { body, validationResult } = require('express-validator');
const User = require('../models/User');
const auth = require('../middleware/auth');

const router = express.Router();
const signToken = util.promisify(jwt.sign);

// @route   POST /api/users/register
// @desc    Đăng ký người dùng mới
// @access  Public
router.post('/register', [
  body('email', 'Email không hợp lệ').isEmail(),
  body('password', 'Mật khẩu phải có ít nhất 6 ký tự').isLength({ min: 6 }),
  body('name', 'Tên không được để trống').not().isEmpty(),
  body('age', 'Tuổi phải là số từ 1-120').isInt({ min: 1, max: 120 }),
  body('gender', 'Giới tính không hợp lệ').isIn(['male', 'female', 'other']),
  body('height', 'Chiều cao phải là số từ 50-300 cm').isFloat({ min: 50, max: 300 }),
  body('weight', 'Cân nặng phải là số từ 20-500 kg').isFloat({ min: 20, max: 500 }),
  body('activityLevel', 'Mức độ vận động không hợp lệ').isIn(['sedentary', 'lightly_active', 'moderately_active', 'very_active', 'extremely_active']),
  body('goal', 'Mục tiêu không hợp lệ').isIn(['lose_weight', 'maintain_weight', 'gain_muscle'])
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { email, password, name, age, gender, height, weight, activityLevel, goal } = req.body;

    // Kiểm tra email đã tồn tại
    let user = await User.findOne({ email });
    if (user) {
      return res.status(400).json({ message: 'Email đã được sử dụng' });
    }

    // Tạo user mới
    user = new User({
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

    // Tạo JWT token
    const payload = {
      user: {
        id: user.id
      }
    };

    const token = await signToken(payload, process.env.JWT_SECRET || 'your-secret-key', { expiresIn: '7d' });

    res.json({
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        bmi: user.bmi,
        bmr: user.bmr,
        tdee: user.tdee,
        targetCalories: user.targetCalories,
        proteinTarget: user.proteinTarget,
        carbTarget: user.carbTarget,
        fatTarget: user.fatTarget
      }
    });
  } catch (err) {
    if (err.name === 'ValidationError') {
      return res.status(400).json({ message: 'Dữ liệu không hợp lệ', error: err.message });
    }
    console.error(err.message);
    res.status(500).send('Lỗi server');
  }
});

// @route   POST /api/users/login
// @desc    Đăng nhập người dùng
// @access  Public
router.post('/login', [
  body('email', 'Email không hợp lệ').isEmail(),
  body('password', 'Mật khẩu không được để trống').exists()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { email, password } = req.body;

    // Kiểm tra user tồn tại
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: 'Thông tin đăng nhập không chính xác' });
    }

    // Kiểm tra password
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Thông tin đăng nhập không chính xác' });
    }

    // Tạo JWT token
    const payload = {
      user: {
        id: user.id
      }
    };

    const token = await signToken(payload, process.env.JWT_SECRET || 'your-secret-key', { expiresIn: '7d' });

    res.json({
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        bmi: user.bmi,
        bmr: user.bmr,
        tdee: user.tdee,
        targetCalories: user.targetCalories,
        proteinTarget: user.proteinTarget,
        carbTarget: user.carbTarget,
        fatTarget: user.fatTarget
      }
    });
  } catch (err) {
    console.error('Lỗi đăng nhập:', err);
    res.status(500).send('Lỗi server');
  }
});

// @route   GET /api/users/profile
// @desc    Lấy thông tin profile người dùng
// @access  Private
router.get('/profile', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    res.json(user);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Lỗi server');
  }
});

// @route   PUT /api/users/profile
// @desc    Cập nhật thông tin profile
// @access  Private
router.put('/profile', auth, [
  body('name', 'Tên không được để trống').optional().not().isEmpty(),
  body('age', 'Tuổi phải là số từ 1-120').optional().isInt({ min: 1, max: 120 }),
  body('height', 'Chiều cao phải là số từ 50-300 cm').optional().isFloat({ min: 50, max: 300 }),
  body('weight', 'Cân nặng phải là số từ 20-500 kg').optional().isFloat({ min: 20, max: 500 }),
  body('activityLevel', 'Mức độ vận động không hợp lệ').optional().isIn(['sedentary', 'lightly_active', 'moderately_active', 'very_active', 'extremely_active']),
  body('goal', 'Mục tiêu không hợp lệ').optional().isIn(['lose_weight', 'maintain_weight', 'gain_muscle'])
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const updateFields = {};
    const allowedFields = ['name', 'age', 'gender', 'height', 'weight', 'activityLevel', 'goal', 'preferences'];
    
    allowedFields.forEach(field => {
      if (req.body[field] !== undefined) {
        updateFields[field] = req.body[field];
      }
    });

    const user = await User.findByIdAndUpdate(
      req.user.id,
      { $set: updateFields },
      { new: true, runValidators: true }
    ).select('-password');

    res.json(user);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Lỗi server');
  }
});

// @route   POST /api/users/calculate-nutrition
// @desc    Tính toán lại các chỉ số dinh dưỡng
// @access  Private
router.post('/calculate-nutrition', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    user.calculateNutritionalIndices();
    await user.save();
    
    res.json({
      bmi: user.bmi,
      bmr: user.bmr,
      tdee: user.tdee,
      targetCalories: user.targetCalories,
      proteinTarget: user.proteinTarget,
      carbTarget: user.carbTarget,
      fatTarget: user.fatTarget
    });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Lỗi server');
  }
});

module.exports = router; 