const express = require('express');
const { body, validationResult, check } = require('express-validator');
const Meal = require('../models/Meal');
const Food = require('../models/Food');
const MealPlan = require('../models/MealPlan');
const auth = require('../middleware/auth');
const mongoose = require('mongoose');

const router = express.Router();

// @route   GET /api/meals/test
// @desc    Test route không cần auth
// @access  Public
router.get('/test', (req, res) => {
  res.json({ message: 'Meals API working!' });
});

// @route   POST api/meals/add-from-plan
// @desc    Add meals for today from a saved meal plan
// @access  Private
router.post('/add-from-plan', [
    auth,
    [ check('planId', 'Plan ID is required').not().isEmpty() ]
], async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
    }

    try {
        const { planId } = req.body;
        const plan = await MealPlan.findById(planId);

        if (!plan || plan.user.toString() !== req.user.id) {
            return res.status(404).json({ msg: 'Plan not found or not authorized' });
        }

        const today = new Date().toISOString().split('T')[0];

        // Delete existing meals for today to avoid duplicates
        await Meal.deleteMany({ user: req.user.id, date: today });

        const mealsToCreate = [];

        for (const mealType of ['breakfast', 'lunch', 'dinner']) {
            if (plan[mealType] && plan[mealType].length > 0) {
                mealsToCreate.push({
                    user: req.user.id,
                    date: today,
                    mealType: mealType,
                    foods: plan[mealType].map(item => ({
                        foodId: item.foodId,
                        quantity: item.quantity,
                        name: item.name,
                        calories: item.calories,
                        protein: item.protein,
                        carbs: item.carbs,
                        fat: item.fat,
                    }))
                });
            }
        }

        if (mealsToCreate.length > 0) {
            await Meal.insertMany(mealsToCreate);
        }

        res.json({ msg: 'Meal plan applied successfully for today.' });

    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});


// @route   GET /api/meals
// @desc    Lấy danh sách bữa ăn theo ngày
// @access  Private
router.get('/', auth, async (req, res) => {
  try {
    const { date, mealType } = req.query;
    
    const query = { user: req.user.id };
    
    if (date) {
      const startDate = new Date(date);
      startDate.setHours(0, 0, 0, 0);
      const endDate = new Date(date);
      endDate.setHours(23, 59, 59, 999);
      query.date = { $gte: startDate, $lte: endDate };
    }
    
    if (mealType) {
      query.mealType = mealType;
    }
    
    const meals = await Meal.find(query)
      .populate('items.food', 'name nameVietnamese category')
      .sort({ date: -1, mealType: 1 });
    
    // Chuyển đổi dữ liệu để phù hợp với frontend
    const formattedMeals = meals.map(meal => ({
      _id: meal._id,
      date: meal.date,
      mealType: meal.mealType,
      foods: meal.items.map(item => ({
        foodId: item.food && item.food._id ? item.food._id : null,
        name: item.food && (item.food.name || item.food.nameVietnamese) ? (item.food.name || item.food.nameVietnamese) : 'Unknown Food',
        category: item.food && item.food.category ? item.food.category : '',
        quantity: item.amount,
        calories: item.calories,
        protein: item.protein,
        carbs: item.carbs,
        fat: item.fat,
        fiber: item.fiber
      })),
      notes: meal.notes
    }));
    
    res.json(formattedMeals);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ message: 'Lỗi server', error: err.message });
  }
});

// @route   GET /api/meals/weekly-summary
// @desc    Lấy tổng kết dinh dưỡng theo khoảng thời gian
// @access  Private
router.get('/weekly-summary', auth, async (req, res) => {
  try {
    const { range = 'week' } = req.query;
    
    // Tính toán khoảng thời gian
    const endDate = new Date();
    let startDate = new Date();
    
    switch (range) {
      case 'week':
        startDate.setDate(endDate.getDate() - 7);
        break;
      case 'month':
        startDate.setMonth(endDate.getMonth() - 1);
        break;
      case 'quarter':
        startDate.setMonth(endDate.getMonth() - 3);
        break;
      case 'year':
        startDate.setFullYear(endDate.getFullYear() - 1);
        break;
      default:
        startDate.setDate(endDate.getDate() - 7);
    }
    
    // Lấy dữ liệu bữa ăn trong khoảng thời gian
    const meals = await Meal.find({
      user: req.user.id,
      date: { $gte: startDate, $lte: endDate }
    }).populate('items.food');
    
    // Tính toán dữ liệu hàng ngày
    const dailyData = [];
    const dailyTotals = {};
    
    meals.forEach(meal => {
      const date = meal.date.toISOString().split('T')[0];
      if (!dailyTotals[date]) {
        dailyTotals[date] = {
          calories: 0,
          protein: 0,
          carbs: 0,
          fat: 0,
          fiber: 0
        };
      }
      
      meal.items.forEach(item => {
        dailyTotals[date].calories += item.calories || 0;
        dailyTotals[date].protein += item.protein || 0;
        dailyTotals[date].carbs += item.carbs || 0;
        dailyTotals[date].fat += item.fat || 0;
        dailyTotals[date].fiber += item.fiber || 0;
      });
    });
    
    // Chuyển đổi thành mảng
    Object.keys(dailyTotals).forEach(date => {
      dailyData.push({
        date,
        ...dailyTotals[date]
      });
    });
    
    // Sắp xếp theo ngày
    dailyData.sort((a, b) => new Date(a.date) - new Date(b.date));
    
    // Tính trung bình
    const totalDays = dailyData.length || 1;
    const averages = {
      calories: dailyData.reduce((sum, day) => sum + day.calories, 0) / totalDays,
      protein: dailyData.reduce((sum, day) => sum + day.protein, 0) / totalDays,
      carbs: dailyData.reduce((sum, day) => sum + day.carbs, 0) / totalDays,
      fat: dailyData.reduce((sum, day) => sum + day.fat, 0) / totalDays,
      fiber: dailyData.reduce((sum, day) => sum + day.fiber, 0) / totalDays
    };
    
    res.json({
      startDate: startDate.toISOString().split('T')[0],
      endDate: endDate.toISOString().split('T')[0],
      dailyData,
      weeklyAverages: {
        calories: averages.calories,
        protein: averages.protein,
        carbs: averages.carbs,
        fat: averages.fat,
        fiber: averages.fiber
      },
      averageCalories: averages.calories,
      averageProtein: averages.protein,
      averageCarbs: averages.carbs,
      averageFat: averages.fat,
      averageFiber: averages.fiber,
      totalMeals: meals.length
    });
  } catch (err) {
    console.error('Weekly summary error:', err.message);
    res.status(500).json({ message: 'Lỗi server', error: err.message });
  }
});

// @route   GET /api/meals/stats
// @desc    Lấy thống kê bữa ăn
// @access  Private
router.get('/stats', auth, async (req, res) => {
  try {
    const { range = 'week' } = req.query;
    
    // Tính toán khoảng thời gian
    const endDate = new Date();
    let startDate = new Date();
    
    switch (range) {
      case 'week':
        startDate.setDate(endDate.getDate() - 7);
        break;
      case 'month':
        startDate.setMonth(endDate.getMonth() - 1);
        break;
      case 'quarter':
        startDate.setMonth(endDate.getMonth() - 3);
        break;
      case 'year':
        startDate.setFullYear(endDate.getFullYear() - 1);
        break;
      default:
        startDate.setDate(endDate.getDate() - 7);
    }
    
    // Lấy dữ liệu bữa ăn
    const meals = await Meal.find({
      user: req.user.id,
      date: { $gte: startDate, $lte: endDate }
    });
    
    // Tính toán thống kê
    const totalMeals = meals.length;
    const daysWithMeals = new Set(meals.map(meal => meal.date.toISOString().split('T')[0])).size;
    const averageMealsPerDay = daysWithMeals > 0 ? totalMeals / daysWithMeals : 0;
    
    // Phân bố loại bữa ăn
    const mealTypeDistribution = {};
    meals.forEach(meal => {
      mealTypeDistribution[meal.mealType] = (mealTypeDistribution[meal.mealType] || 0) + 1;
    });
    
    res.json({
      totalMeals,
      averageMealsPerDay,
      mealTypeDistribution,
      daysWithMeals
    });
  } catch (err) {
    console.error('Stats error:', err.message);
    res.status(500).json({ message: 'Lỗi server', error: err.message });
  }
});

// @route   GET /api/meals/top-foods
// @desc    Lấy top thực phẩm được ăn nhiều nhất
// @access  Private
router.get('/top-foods', auth, async (req, res) => {
  try {
    const { range = 'week' } = req.query;
    
    // Tính toán khoảng thời gian
    const endDate = new Date();
    let startDate = new Date();
    
    switch (range) {
      case 'week':
        startDate.setDate(endDate.getDate() - 7);
        break;
      case 'month':
        startDate.setMonth(endDate.getMonth() - 1);
        break;
      case 'quarter':
        startDate.setMonth(endDate.getMonth() - 3);
        break;
      case 'year':
        startDate.setFullYear(endDate.getFullYear() - 1);
        break;
      default:
        startDate.setDate(endDate.getDate() - 7);
    }
    
    // Lấy dữ liệu bữa ăn
    const meals = await Meal.find({
      user: req.user.id,
      date: { $gte: startDate, $lte: endDate }
    }).populate('items.food');
    
    // Tính toán top foods
    const foodStats = {};
    
    meals.forEach(meal => {
      meal.items.forEach(item => {
        const foodId = item.food && item.food._id ? item.food._id.toString() : null;
        if (!foodId) return; // Skip if food is null
        if (!foodStats[foodId]) {
          foodStats[foodId] = {
            _id: foodId,
            name: item.food && item.food.name ? item.food.name : '',
            count: 0,
            totalQuantity: 0,
            totalCalories: 0
          };
        }
        
        foodStats[foodId].count += 1;
        foodStats[foodId].totalQuantity += item.amount || 0;
        foodStats[foodId].totalCalories += item.calories || 0;
      });
    });
    
    // Chuyển đổi thành mảng và sắp xếp
    const topFoods = Object.values(foodStats)
      .sort((a, b) => b.totalCalories - a.totalCalories)
      .slice(0, 10);
    
    res.json(topFoods);
  } catch (err) {
    console.error('Top foods error:', err.message);
    res.status(500).json({ message: 'Lỗi server', error: err.message });
  }
});

// @route   GET /api/meals/:id
// @desc    Lấy chi tiết bữa ăn
// @access  Private
router.get('/:id', auth, async (req, res) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return res.status(404).json({ message: 'Không tìm thấy bữa ăn' });
  }
  try {
    const meal = await Meal.findOne({ _id: req.params.id, user: req.user.id })
      .populate('items.food', 'name nameVietnamese category calories protein carbs fat fiber sugar sodium');
    if (!meal) {
      return res.status(404).json({ message: 'Không tìm thấy bữa ăn' });
    }
    // Đảm bảo không truy cập thuộc tính food nếu food là null
    const mealObj = meal.toObject();
    mealObj.items = mealObj.items.map(item => ({
      ...item,
      food: item.food ? item.food : null
    }));
    res.json(mealObj);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ message: 'Lỗi server', error: err.message });
  }
});

// @route   POST /api/meals
// @desc    Tạo bữa ăn mới
// @access  Private
router.post('/', auth, async (req, res) => {
  try {
    const { date, mealType, foods, notes } = req.body;

    // Tính toán dinh dưỡng cho từng food
    const mealItems = [];
    for (const foodItem of foods) {
      const food = await Food.findById(foodItem.foodId);
      if (!food) {
        return res.status(404).json({ message: `Không tìm thấy thực phẩm: ${foodItem.foodId}` });
      }

      // Sử dụng hàm calculateNutrition của Food model
      const nutrition = food.calculateNutrition(foodItem.quantity);
      mealItems.push({
        food: foodItem.foodId,
        amount: foodItem.quantity,
        unit: 'g',
        ...nutrition
      });
    }

    const meal = new Meal({
      user: req.user.id,
      date: date ? new Date(date) : new Date(),
      mealType,
      items: mealItems,
      notes,
      mealTime: date ? new Date(date) : new Date()
    });

    await meal.save();
    
    const populatedMeal = await Meal.findById(meal._id)
      .populate('items.food', 'name nameVietnamese category');

    res.json(populatedMeal);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ message: 'Lỗi server', error: err.message });
  }
});

// @route   PUT /api/meals/:id
// @desc    Cập nhật bữa ăn
// @access  Private
router.put('/:id', auth, async (req, res) => {
  try {
    const meal = await Meal.findOne({ _id: req.params.id, user: req.user.id });
    if (!meal) {
      return res.status(404).json({ message: 'Không tìm thấy bữa ăn' });
    }

    const { items, notes, mealTime, location, mood, rating } = req.body;

    // Nếu có items mới, tính toán lại dinh dưỡng
    if (items && Array.isArray(items)) {
      const mealItems = [];
      for (const item of items) {
        const food = await Food.findById(item.foodId);
        if (!food || (!food.name && !food.nameVietnamese)) {
          continue;
        }
        // Kiểm tra amount hợp lệ
        const amount = Number(item.amount);
        if (!amount || isNaN(amount) || amount <= 0) {
          continue;
        }
        // Sử dụng hàm calculateNutrition của Food model
        const nutrition = food.calculateNutrition(amount);
        // Đảm bảo mọi trường dinh dưỡng là số
        const validNutrition = Object.entries(nutrition).every(([k, v]) => typeof v === 'number' && !isNaN(v));
        if (!validNutrition) continue;
        mealItems.push({
          food: item.foodId,
          amount,
          unit: item.unit || 'g',
          ...nutrition
        });
      }
      if (mealItems.length === 0) {
        return res.status(400).json({ message: 'Không còn thực phẩm hợp lệ trong bữa ăn. Vui lòng xóa bữa ăn này.' });
      }
      meal.items = mealItems;
    }

    // Cập nhật các trường khác
    if (notes !== undefined) meal.notes = notes;
    if (mealTime !== undefined) meal.mealTime = new Date(mealTime);
    if (location !== undefined) meal.location = location;
    if (mood !== undefined) meal.mood = mood;
    if (rating !== undefined) meal.rating = rating;

    await meal.save();
    
    const updatedMeal = await Meal.findById(meal._id)
      .populate('items.food', 'name nameVietnamese category');

    res.json(updatedMeal);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ message: 'Lỗi server', error: err.message });
  }
});

// @route   DELETE /api/meals/:id
// @desc    Xóa bữa ăn
// @access  Private
router.delete('/:id', auth, async (req, res) => {
  try {
    const meal = await Meal.findOneAndDelete({ _id: req.params.id, user: req.user.id });
    if (!meal) {
      return res.status(404).json({ message: 'Không tìm thấy bữa ăn' });
    }
    
    res.json({ message: 'Đã xóa bữa ăn' });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ message: 'Lỗi server', error: err.message });
  }
});

// @route   GET /api/meals/daily-summary/:date
// @desc    Lấy tổng kết dinh dưỡng theo ngày
// @access  Private
router.get('/daily-summary/:date', auth, async (req, res) => {
  try {
    const { date } = req.params;
    const startDate = new Date(date);
    startDate.setHours(0, 0, 0, 0);
    const endDate = new Date(date);
    endDate.setHours(23, 59, 59, 999);

    const meals = await Meal.find({
      user: req.user.id,
      date: { $gte: startDate, $lte: endDate }
    }).populate('items.food', 'name nameVietnamese category');

    // Tính tổng dinh dưỡng từ items
    let totalCalories = 0;
    let totalProtein = 0;
    let totalCarbs = 0;
    let totalFat = 0;
    let totalFiber = 0;
    let totalSugar = 0;
    let totalSodium = 0;

    const mealsByType = {
      breakfast: [],
      lunch: [],
      dinner: [],
      snack: []
    };

    meals.forEach(meal => {
      // Tính tổng dinh dưỡng từ items của bữa ăn
      let mealCalories = 0;
      let mealProtein = 0;
      let mealCarbs = 0;
      let mealFat = 0;
      let mealFiber = 0;
      let mealSugar = 0;
      let mealSodium = 0;

      meal.items.forEach(item => {
        mealCalories += item.calories || 0;
        mealProtein += item.protein || 0;
        mealCarbs += item.carbs || 0;
        mealFat += item.fat || 0;
        mealFiber += item.fiber || 0;
        mealSugar += item.sugar || 0;
        mealSodium += item.sodium || 0;
      });

      // Cộng vào tổng
      totalCalories += mealCalories;
      totalProtein += mealProtein;
      totalCarbs += mealCarbs;
      totalFat += mealFat;
      totalFiber += mealFiber;
      totalSugar += mealSugar;
      totalSodium += mealSodium;

      // Thêm bữa ăn vào danh sách theo loại
      const mealWithTotals = {
        ...meal.toObject(),
        totalCalories: mealCalories,
        totalProtein: mealProtein,
        totalCarbs: mealCarbs,
        totalFat: mealFat,
        totalFiber: mealFiber,
        totalSugar: mealSugar,
        totalSodium: mealSodium
      };

      mealsByType[meal.mealType].push(mealWithTotals);
    });

    res.json({
      date,
      meals: mealsByType,
      totals: {
        calories: Math.round(totalCalories),
        protein: Math.round(totalProtein * 10) / 10,
        carbs: Math.round(totalCarbs * 10) / 10,
        fat: Math.round(totalFat * 10) / 10,
        fiber: Math.round(totalFiber * 10) / 10,
        sugar: Math.round(totalSugar * 10) / 10,
        sodium: Math.round(totalSodium * 10) / 10
      },
      mealCount: meals.length
    });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ message: 'Lỗi server', error: err.message });
  }
});

module.exports = router; 