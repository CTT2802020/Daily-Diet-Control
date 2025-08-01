const express = require('express');
const { body, validationResult } = require('express-validator');
const Food = require('../models/Food');
const auth = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/nutrition/foods
// @desc    Lấy danh sách thực phẩm
// @access  Private
router.get('/foods', auth, async (req, res) => {
  try {
    const { search, category, page = 1, limit = 20 } = req.query;
    
    let query = {};
    
    // Tìm kiếm theo tên
    if (search) {
      query = { $text: { $search: search } };
    }
    
    // Lọc theo danh mục
    if (category) {
      query.category = category;
    }
    
    const skip = (page - 1) * limit;

    let foods;
    let total;

    if (search) {
      foods = await Food.find(query, { score: { $meta: "textScore" } })
        .sort({ score: { $meta: "textScore" } })
        .limit(parseInt(limit))
        .skip(skip);
      
      total = await Food.countDocuments(query);
    } else {
      foods = await Food.find(query)
        .limit(parseInt(limit))
        .skip(skip)
        .sort({ name: 1 });
      
      total = await Food.countDocuments(query);
    }
        
    console.log('--- API /api/nutrition/foods ---');
    console.log('Query:', query);
    console.log('Số lượng món trả về:', foods.length);
    foods.forEach(f => console.log(`- ${f.name}`));
    res.json({
      foods,
      pagination: {
        current: parseInt(page),
        total: Math.ceil(total / limit),
        hasNext: skip + foods.length < total,
        hasPrev: page > 1
      }
    });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Lỗi server');
  }
});

// @route   GET /api/nutrition/foods/:id
// @desc    Lấy thông tin chi tiết thực phẩm
// @access  Private
router.get('/foods/:id', auth, async (req, res) => {
  try {
    const food = await Food.findById(req.params.id);
    if (!food) {
      return res.status(404).json({ message: 'Không tìm thấy thực phẩm' });
    }
    res.json(food);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Lỗi server');
  }
});

// @route   POST /api/nutrition/foods
// @desc    Tạo thực phẩm mới (custom)
// @access  Private
router.post('/foods', auth, [
  body('name', 'Tên thực phẩm không được để trống').not().isEmpty(),
  body('category', 'Danh mục không hợp lệ').isIn(['vegetables', 'fruits', 'grains', 'proteins', 'dairy', 'fats', 'beverages', 'snacks', 'other']),
  body('calories', 'Calories phải là số dương').isFloat({ min: 0 }),
  body('protein', 'Protein phải là số dương').isFloat({ min: 0 }),
  body('carbs', 'Carbs phải là số dương').isFloat({ min: 0 }),
  body('fat', 'Fat phải là số dương').isFloat({ min: 0 })
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const foodData = {
      ...req.body,
      isCustom: true,
      createdBy: req.user.id
    };

    const food = new Food(foodData);
    await food.save();

    res.json(food);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Lỗi server');
  }
});

// @route   PUT /api/nutrition/foods/:id
// @desc    Cập nhật thực phẩm (chỉ custom foods)
// @access  Private
router.put('/foods/:id', auth, async (req, res) => {
  try {
    const food = await Food.findById(req.params.id);
    if (!food) {
      return res.status(404).json({ message: 'Không tìm thấy thực phẩm' });
    }

    // Chỉ cho phép cập nhật thực phẩm custom của user
    if (!food.isCustom || food.createdBy.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Không có quyền cập nhật thực phẩm này' });
    }

    const updatedFood = await Food.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    res.json(updatedFood);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Lỗi server');
  }
});

// @route   DELETE /api/nutrition/foods/:id
// @desc    Xóa thực phẩm (chỉ custom foods)
// @access  Private
router.delete('/foods/:id', auth, async (req, res) => {
  try {
    const food = await Food.findById(req.params.id);
    if (!food) {
      return res.status(404).json({ message: 'Không tìm thấy thực phẩm' });
    }

    // Chỉ cho phép xóa thực phẩm custom của user
    if (!food.isCustom || food.createdBy.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Không có quyền xóa thực phẩm này' });
    }

    await Food.findByIdAndDelete(req.params.id);
    res.json({ message: 'Đã xóa thực phẩm' });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Lỗi server');
  }
});

// @route   GET /api/nutrition/categories
// @desc    Lấy danh sách danh mục thực phẩm
// @access  Private
router.get('/categories', auth, async (req, res) => {
  try {
    const categories = await Food.distinct('category');
    res.json(categories);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Lỗi server');
  }
});

// @route   POST /api/nutrition/calculate
// @desc    Tính toán dinh dưỡng cho thực phẩm
// @access  Private
router.post('/calculate', auth, [
  body('foodId', 'ID thực phẩm không được để trống').not().isEmpty(),
  body('amount', 'Khối lượng phải là số dương').isFloat({ min: 0 })
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { foodId, amount } = req.body;

    const food = await Food.findById(foodId);
    if (!food) {
      return res.status(404).json({ message: 'Không tìm thấy thực phẩm' });
    }

    const nutrition = food.calculateNutrition(amount);

    res.json({
      food: {
        id: food._id,
        name: food.name,
        nameVietnamese: food.nameVietnamese,
        category: food.category
      },
      amount,
      nutrition
    });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Lỗi server');
  }
});

// @route   POST /api/nutrition/bulk-calculate
// @desc    Tính toán dinh dưỡng cho nhiều thực phẩm
// @access  Private
router.post('/bulk-calculate', auth, async (req, res) => {
  try {
    const { items } = req.body; // [{ foodId, amount }]

    if (!Array.isArray(items)) {
      return res.status(400).json({ message: 'Items phải là mảng' });
    }

    const results = [];
    let totalCalories = 0;
    let totalProtein = 0;
    let totalCarbs = 0;
    let totalFat = 0;
    let totalFiber = 0;
    let totalSugar = 0;
    let totalSodium = 0;

    for (const item of items) {
      const food = await Food.findById(item.foodId);
      if (food) {
        const nutrition = food.calculateNutrition(item.amount);
        
        results.push({
          food: {
            id: food._id,
            name: food.name,
            nameVietnamese: food.nameVietnamese,
            category: food.category
          },
          amount: item.amount,
          nutrition
        });

        totalCalories += nutrition.calories;
        totalProtein += nutrition.protein;
        totalCarbs += nutrition.carbs;
        totalFat += nutrition.fat;
        totalFiber += nutrition.fiber;
        totalSugar += nutrition.sugar;
        totalSodium += nutrition.sodium;
      }
    }

    res.json({
      items: results,
      totals: {
        calories: Math.round(totalCalories),
        protein: Math.round(totalProtein * 10) / 10,
        carbs: Math.round(totalCarbs * 10) / 10,
        fat: Math.round(totalFat * 10) / 10,
        fiber: Math.round(totalFiber * 10) / 10,
        sugar: Math.round(totalSugar * 10) / 10,
        sodium: Math.round(totalSodium * 10) / 10
      }
    });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Lỗi server');
  }
});

module.exports = router; 