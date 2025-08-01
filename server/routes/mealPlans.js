const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const MealPlan = require('../models/MealPlan');
const { check, validationResult } = require('express-validator');

// @route   POST api/meal-plans
// @desc    Save a new meal plan
// @access  Private
router.post('/', [
    auth,
    [
        check('name', 'Plan name is required').not().isEmpty(),
        check('breakfast', 'Breakfast is required').isArray(),
        check('lunch', 'Lunch is required').isArray(),
        check('dinner', 'Dinner is required').isArray(),
        check('snack1', 'Snack1 must be an array').optional().isArray(),
        check('snack2', 'Snack2 must be an array').optional().isArray(),
        check('totals', 'Totals are required').isObject(),
    ]
], async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
    }

    try {
        const { name, breakfast, lunch, dinner, snack1 = [], snack2 = [], totals } = req.body;

        const newMealPlan = new MealPlan({
            user: req.user.id,
            name,
            breakfast,
            lunch,
            dinner,
            snack1,
            snack2,
            totals,
        });

        const mealPlan = await newMealPlan.save();
        res.json(mealPlan);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @route   GET api/meal-plans
// @desc    Get all saved meal plans for a user
// @access  Private
router.get('/', auth, async (req, res) => {
    try {
        const mealPlans = await MealPlan.find({ user: req.user.id }).sort({ date: -1 });
        res.json(mealPlans);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @route   DELETE api/meal-plans/:id
// @desc    Delete a meal plan
// @access  Private
router.delete('/:id', auth, async (req, res) => {
    try {
        let mealPlan = await MealPlan.findById(req.params.id);

        if (!mealPlan) {
            return res.status(404).json({ msg: 'Meal plan not found' });
        }

        // Make sure user owns the meal plan
        if (mealPlan.user.toString() !== req.user.id) {
            return res.status(401).json({ msg: 'Not authorized' });
        }

        await MealPlan.findByIdAndRemove(req.params.id);

        res.json({ msg: 'Meal plan removed' });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

router.put('/:id', [
    auth,
    [
        check('name', 'Plan name is required').optional().isString(),
        check('breakfast', 'Breakfast must be an array').optional().isArray(),
        check('lunch', 'Lunch must be an array').optional().isArray(),
        check('dinner', 'Dinner must be an array').optional().isArray(),
        check('snack1', 'Snack1 must be an array').optional().isArray(),
        check('snack2', 'Snack2 must be an array').optional().isArray(),
        check('totals', 'Totals must be an object').optional().isObject(),
    ]
], async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
    }
    try {
        let plan = await MealPlan.findById(req.params.id);
        if (!plan) {
            return res.status(404).json({ msg: 'Meal plan not found' });
        }
        if (plan.user.toString() !== req.user.id) {
            return res.status(401).json({ msg: 'Not authorized' });
        }

        const fields = ['name', 'breakfast', 'lunch', 'dinner', 'totals'];
        fields.forEach(field => {
            if (req.body[field] !== undefined) plan[field] = req.body[field];
        });

        await plan.save();
        res.json(plan);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});


module.exports = router; 