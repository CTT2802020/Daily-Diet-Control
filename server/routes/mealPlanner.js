const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const User = require('../models/User');
const Food = require('../models/Food');

// @route   POST api/meal-planner/generate
// @desc    Generate a meal plan based on user preferences and goals
// @access  Private
router.post('/generate', auth, async (req, res) => {
  try {
    // Người dùng có thể truyền mealRatios để tuỳ chỉnh tỉ lệ calo/macro cho từng bữa
    // mealRatios ví dụ: { breakfast: 0.3, lunch: 0.4, dinner: 0.3 }
    const { preferredFoodIds, numMeals = 3, mealRatios, calorieTarget, macroTargets } = req.body; // macroTargets: {protein, carbs, fat}
    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({ msg: 'User not found' });
    }

    if (!preferredFoodIds || preferredFoodIds.length === 0) {
      return res.status(400).json({ msg: 'Please select at least one food' });
    }

    const preferredFoods = await Food.find({ '_id': { $in: preferredFoodIds } });
    
    const mealPlan = generatePlanV2(user, preferredFoods, numMeals, mealRatios, calorieTarget, macroTargets);

    res.json(mealPlan);

  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// Hàm sinh thực đơn v2 – nay hỗ trợ mealRatios (object) để user tự quyết định phân bổ calo
const generatePlanV2 = (user, foods, numMeals, mealRatios = null, calorieTarget = null, macroTargets = null) => {
    // 1. Phân loại thực phẩm
    const foodSources = {
        proteins: foods.filter(f => f.category === 'proteins' || f.name.toLowerCase().includes('thịt') || f.name.toLowerCase().includes('cá') || f.name.toLowerCase().includes('trứng')),
        carbs: foods.filter(f => f.category === 'grains' || f.name.toLowerCase().includes('cơm') || f.name.toLowerCase().includes('bún') || f.name.toLowerCase().includes('phở')),
        fats: foods.filter(f => f.category === 'fats'),
        vegetables: foods.filter(f => f.category === 'vegetables'),
        fruits: foods.filter(f => f.category === 'fruits')
    };

    // ---------------------------------------------
    // Đa dạng hoá thực phẩm: tránh lặp lại giữa bữa
    // ---------------------------------------------
    const usedFoodIds = new Set();

    const chooseFood = (candidates, dominantKey = 'calories') => {
        if (!candidates || candidates.length === 0) return null;
        // Ưu tiên món chưa dùng
        const fresh = candidates.filter(c => !usedFoodIds.has(c._id.toString()));
        const pool = fresh.length > 0 ? fresh : candidates;
        // Chọn món có dominantKey cao nhất
        return pool.reduce((best, f) => (f[dominantKey] > best[dominantKey] ? f : best), pool[0]);
    };

    // 2. Xác định mục tiêu dinh dưỡng cho mỗi bữa ăn
    const mealNames = ['breakfast', 'lunch', 'dinner'];
    if (numMeals >= 4) mealNames.push('snack1');
    if (numMeals >= 5) mealNames.push('snack2');

    // Tính tỉ lệ calo cho từng bữa
    const ratios = {};
    if (mealRatios && typeof mealRatios === 'object' && Object.keys(mealRatios).length > 0) {
        // Nếu user cung cấp một phần tỉ lệ, phần còn lại chia đều
        let providedTotal = 0;
        mealNames.forEach(n => {
            if (mealRatios[n] !== undefined) {
                ratios[n] = Number(mealRatios[n]);
                providedTotal += ratios[n];
            }
        });
        const remainingMeals = mealNames.filter(n => ratios[n] === undefined);
        const remainingRatio = Math.max(0, 1 - providedTotal);
        const defaultRatio = remainingMeals.length ? remainingRatio / remainingMeals.length : 0;
        remainingMeals.forEach(n => ratios[n] = defaultRatio);
    } else {
        // Mặc định: 80% cho bữa chính, 20% cho bữa phụ
        const mainMealRatio = 0.8 / 3;
        const snackRatio = numMeals > 3 ? 0.2 / (numMeals - 3) : 0;
        mealNames.forEach(name => {
            const isSnack = name.includes('snack');
            ratios[name] = isSnack ? snackRatio : mainMealRatio;
        });
    }

    const mealTargets = {};
    const baseCalories = calorieTarget && calorieTarget > 0 ? calorieTarget : user.targetCalories;
    const baseProtein = (macroTargets && macroTargets.protein) ? macroTargets.protein : user.proteinTarget;
    const baseCarb = (macroTargets && macroTargets.carbs) ? macroTargets.carbs : user.carbTarget;
    const baseFat = (macroTargets && macroTargets.fat) ? macroTargets.fat : user.fatTarget;

    mealNames.forEach(name => {
        const ratio = ratios[name] || 0;
        mealTargets[name] = {
            calories: baseCalories * ratio,
            protein: baseProtein * ratio,
            carbs: baseCarb * ratio,
            fat: baseFat * ratio,
        };
    });

    const plan = {};
    const finalTotals = { calories: 0, protein: 0, carbs: 0, fat: 0, fiber: 0 };
    
    // 3. Xây dựng từng bữa ăn
    for (const mealType of mealNames) {
        const target = mealTargets[mealType];
        const meal = [];
        let currentMacros = { calories: 0, protein: 0, carbs: 0, fat: 0, fiber: 0 };
        const isSnack = mealType.includes('snack');

        // Bữa chính: Protein + Carb + Rau
        if (!isSnack) {
            // Thêm Protein
            if (foodSources.proteins.length > 0) {
                const food = chooseFood(foodSources.proteins, 'protein');
                const quantity = food && food.protein > 0 ? (target.protein / food.protein) * 100 * 0.7 : 0;
                if (quantity > 10 && food) {
                    addFoodToMeal(meal, currentMacros, food, quantity);
                    usedFoodIds.add(food._id.toString());
                }
            }
             // Thêm Carb
             if (foodSources.carbs.length > 0) {
                const food = chooseFood(foodSources.carbs, 'carbs');
                const quantity = food && food.carbs > 0 ? (target.carbs / food.carbs) * 100 * 0.8 : 0;
                if (quantity > 10 && food) {
                    addFoodToMeal(meal, currentMacros, food, quantity);
                    usedFoodIds.add(food._id.toString());
                }
            }
            // Thêm Rau
            if (foodSources.vegetables.length > 0) {
                const food = chooseFood(foodSources.vegetables, 'fiber') || foodSources.vegetables[0];
                addFoodToMeal(meal, currentMacros, food, 150);
                usedFoodIds.add(food._id.toString());
            }
        }
        // Bữa phụ: Trái cây hoặc nguồn fat/protein nhẹ
        else {
            if (foodSources.fruits.length > 0 && Math.random() > 0.5) {
                const food = chooseFood(foodSources.fruits, 'fiber');
                if (food) {
                    addFoodToMeal(meal, currentMacros, food, 100);
                    usedFoodIds.add(food._id.toString());
                }
            } else if (foodSources.fats.length > 0) {
                const food = chooseFood(foodSources.fats, 'fat');
                 const remainingCals = target.calories - currentMacros.calories;
                 if (remainingCals > 0 && food && food.calories > 0) {
                     const quantity = (remainingCals / food.calories) * 100;
                     if (quantity > 5) addFoodToMeal(meal, currentMacros, food, quantity);
                     if (food) usedFoodIds.add(food._id.toString());
                 }
            }
        }

        // Điều chỉnh để gần đạt mục tiêu hơn (<=10% sai số mỗi macro)
        adjustMealMacros(meal, currentMacros, target, foodSources, foods);

        plan[mealType] = meal;
        Object.keys(finalTotals).forEach(key => {
            finalTotals[key] += currentMacros[key];
        });
    }

    // 4. Tổng hợp kết quả
    plan.totals = {
        calories: Math.round(finalTotals.calories),
        protein: Math.round(finalTotals.protein),
        carbs: Math.round(finalTotals.carbs),
        fat: Math.round(finalTotals.fat),
        fiber: Math.round(finalTotals.fiber)
    };

    // -------------------------------------------------
    // 5. Điều chỉnh nếu vượt quá mục tiêu calo >5%
    // -------------------------------------------------
    const calorieLimit = baseCalories;
    if (plan.totals.calories > calorieLimit * 1.05) {
        const ratio = calorieLimit / plan.totals.calories;
        Object.keys(plan).forEach(mealKey => {
            if (mealKey === 'totals') return;
            plan[mealKey] = plan[mealKey].map(item => {
                const newQuantity = Math.max(5, Math.round(item.quantity * ratio / 5) * 5);
                const factor = newQuantity / item.quantity;
                return {
                    ...item,
                    quantity: newQuantity,
                    calories: Math.round(item.calories * factor),
                    protein: Math.round(item.protein * factor * 10) / 10,
                    carbs: Math.round(item.carbs * factor * 10) / 10,
                    fat: Math.round(item.fat * factor * 10) / 10,
                    fiber: Math.round((item.fiber || 0) * factor * 10) / 10
                };
            });
        });

        // Recalculate totals
        const newTotals = { calories: 0, protein: 0, carbs: 0, fat: 0, fiber: 0 };
        Object.keys(plan).forEach(mealKey => {
            if (mealKey === 'totals') return;
            plan[mealKey].forEach(it => {
                newTotals.calories += it.calories;
                newTotals.protein += it.protein;
                newTotals.carbs += it.carbs;
                newTotals.fat += it.fat;
                newTotals.fiber += it.fiber || 0;
            });
        });
        plan.totals = {
            calories: Math.round(newTotals.calories),
            protein: Math.round(newTotals.protein),
            carbs: Math.round(newTotals.carbs),
            fat: Math.round(newTotals.fat),
            fiber: Math.round(newTotals.fiber)
        };
    }

    return plan;
};

const addFoodToMeal = (meal, currentMacros, food, quantity) => {
    const roundedQuantity = Math.round(quantity / 5) * 5; // Làm tròn đến 5g
    if (roundedQuantity === 0) return;
    
    const nutrition = food.calculateNutrition(roundedQuantity);
    
    meal.push({
        foodId: food._id,
        name: food.nameVietnamese || food.name,
        quantity: roundedQuantity,
        ...nutrition
    });

    Object.keys(currentMacros).forEach(key => {
        if (nutrition[key] !== undefined) {
            currentMacros[key] += nutrition[key];
        }
    });
};

// ------------------------------------------------------------
// Hàm hỗ trợ: điều chỉnh thêm thực phẩm để giảm sai số macro
// ------------------------------------------------------------
const adjustMealMacros = (meal, currentMacros, target, foodSources, allFoods) => {
    const macroKeys = ['protein', 'carbs', 'fat'];

    macroKeys.forEach(key => {
        const deficit = target[key] - currentMacros[key];
        if (deficit > target[key] * 0.1) { // chỉ thêm nếu thiếu >10%
            let candidates = [];
            if (key === 'protein') candidates = foodSources.proteins;
            if (key === 'carbs') candidates = foodSources.carbs;
            if (key === 'fat') candidates = foodSources.fats.length ? foodSources.fats : foodSources.proteins;

            if (candidates.length > 0) {
                // chọn thực phẩm có tỉ lệ macro cao nhất
                const food = candidates.reduce((best, f) => (f[key] > best[key] ? f : best), candidates[0]);
                const quantity = (deficit / (food[key] || 1)) * 100;
                if (quantity > 5) {
                    addFoodToMeal(meal, currentMacros, food, quantity);
                }
            }
        }
    });

    // Bổ sung calo nếu vẫn thiếu đáng kể
    const remainingCalories = target.calories - currentMacros.calories;
    if (remainingCalories > 50) {
        const pool = foodSources.carbs.concat(foodSources.fats).concat(foodSources.proteins);
        if (pool.length > 0) {
            const randomFood = pool[Math.floor(Math.random() * pool.length)];
            const quantity = (remainingCalories / (randomFood.calories || 1)) * 100;
            if (quantity > 5) {
                addFoodToMeal(meal, currentMacros, randomFood, quantity);
            }
        }
    }
};


module.exports = router;
