const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const MealItemSchema = new Schema({
    foodId: { type: Schema.Types.ObjectId, ref: 'Food', required: true },
    name: { type: String, required: true },
    quantity: { type: Number, required: true },
    calories: { type: Number, required: true },
    protein: { type: Number, required: true },
    carbs: { type: Number, required: true },
    fat: { type: Number, required: true },
}, { _id: false });

const MealPlanSchema = new Schema({
    user: {
        type: Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    name: {
        type: String,
        required: [true, 'Plan name is required.'],
        trim: true,
        maxlength: [100, 'Plan name cannot be more than 100 characters.'],
    },
    date: {
        type: Date,
        default: Date.now,
    },
    breakfast: [MealItemSchema],
    lunch: [MealItemSchema],
    dinner: [MealItemSchema],
    snack1: [MealItemSchema],
    snack2: [MealItemSchema],
    totals: {
        calories: { type: Number, default: 0 },
        protein: { type: Number, default: 0 },
        carbs: { type: Number, default: 0 },
        fat: { type: Number, default: 0 },
    },
}, {
    timestamps: true
});

MealPlanSchema.index({ user: 1, date: -1 });

module.exports = mongoose.model('MealPlan', MealPlanSchema); 