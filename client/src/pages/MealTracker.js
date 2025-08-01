import React, { useState, useEffect, useCallback } from 'react';
import { Utensils, Plus, Search, Trash2, Calendar, Target, Flame, Activity, Edit3 } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import axios from 'axios';
import AddMealModal from '../components/meal/AddMealModal';
import EditMealModal from '../components/meal/EditMealModal';

const MealTracker = () => {
  const { user, token } = useAuth();
  const [meals, setMeals] = useState([]);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [mealTypeForAdd, setMealTypeForAdd] = useState('breakfast');
  const [showAddModal, setShowAddModal] = useState(false);
  const [dailyNutrition, setDailyNutrition] = useState({
    calories: 0,
    protein: 0,
    carbs: 0,
    fat: 0,
    fiber: 0
  });
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingMeal, setEditingMeal] = useState(null);

  const mealTypes = [
    { value: 'breakfast', label: 'Bữa sáng', icon: '🌅' },
    { value: 'lunch', label: 'Bữa trưa', icon: '☀️' },
    { value: 'dinner', label: 'Bữa tối', icon: '🌙' },
    { value: 'snack', label: 'Bữa phụ', icon: '🍎' }
  ];

  const fetchDailySummary = useCallback(async () => {
    try {
      const res = await axios.get(`/api/meals/daily-summary/${selectedDate}`, {
        headers: { 'x-auth-token': token }
      });
      setDailyNutrition(res.data.totals || {
        calories: 0,
        protein: 0,
        carbs: 0,
        fat: 0,
        fiber: 0
      });
    } catch (err) {
      setDailyNutrition({ calories: 0, protein: 0, carbs: 0, fat: 0, fiber: 0 });
    }
  }, [selectedDate, token]);

  const fetchMeals = useCallback(async () => {
    try {
      const response = await fetch(`/api/meals?date=${selectedDate}`, {
        headers: {
          'x-auth-token': token
        }
      });
      const data = await response.json();
      setMeals(data);
    } catch (error) {
      console.error('Error fetching meals:', error);
      setMeals([]);
    }
  }, [selectedDate, token]);

  const saveMeal = async (mealData) => {
    try {
      const response = await fetch('/api/meals', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-auth-token': token
        },
        body: JSON.stringify({
          date: selectedDate,
          ...mealData
        })
      });
      if (response.ok) {
        setShowAddModal(false);
        fetchMeals();
        fetchDailySummary();
      } else {
        const result = await response.json();
        alert('Có lỗi khi lưu bữa ăn: ' + (result.message || 'Unknown error'));
      }
    } catch (error) {
      alert('Có lỗi khi lưu bữa ăn. Vui lòng thử lại.');
    }
  };

  const handleEditSave = () => {
    setShowEditModal(false);
    setEditingMeal(null);
    fetchMeals();
    fetchDailySummary();
  }

  const deleteMeal = async (mealId) => {
    try {
      const response = await fetch(`/api/meals/${mealId}`, {
        method: 'DELETE',
        headers: {
          'x-auth-token': token
        }
      });

      if (response.ok) {
        fetchMeals();
        fetchDailySummary();
      } else {
        const errorData = await response.json();
        console.error('Error deleting meal:', errorData);
        alert('Có lỗi khi xóa bữa ăn. Vui lòng thử lại.');
      }
    } catch (error) {
      console.error('Error deleting meal:', error);
      alert('Có lỗi khi xóa bữa ăn. Vui lòng thử lại.');
    }
  };
  
  const getProgressPercentage = (current, goal) => {
    if (!goal) return 0;
    return Math.min((current / goal) * 100, 100);
  };

  const getProgressColor = (percentage) => {
    if (percentage >= 100) return 'bg-red-500';
    if (percentage >= 80) return 'bg-yellow-500';
    return 'bg-green-500';
  };

  useEffect(() => {
    if (token) {
      fetchMeals();
      fetchDailySummary();
    }
  }, [token, selectedDate, fetchMeals, fetchDailySummary]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">📊 Theo dõi bữa ăn</h1>
          <p className="text-gray-600">Nhập và theo dõi lượng thức ăn đã tiêu thụ hàng ngày</p>
        </div>
        <button
          onClick={() => {
            setMealTypeForAdd('breakfast');
            setShowAddModal(true);
          }}
          className="btn-primary flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          Thêm bữa ăn
        </button>
      </div>

      {/* Date Selector */}
      <div className="card">
        <div className="flex items-center gap-4">
          <Calendar className="w-5 h-5 text-gray-500" />
          <label htmlFor="date-input" className="sr-only">Chọn ngày</label>
          <input
            type="date"
            id="date-input"
            name="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="border border-gray-300 rounded-lg px-3 py-2"
          />
        </div>
      </div>

      {/* Daily Nutrition Summary */}
      <div className="card bg-gradient-to-r from-blue-50 to-purple-50">
        <div className="text-center mb-4">
          <h2 className="text-xl font-bold text-gray-800">Tổng kết dinh dưỡng</h2>
          <p className="text-gray-600">Ngày {new Date(selectedDate).toLocaleDateString('vi-VN')}</p>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          {[
            { label: 'Calories', value: dailyNutrition.calories, target: user?.targetCalories, unit: '', icon: Flame, color: 'orange' },
            { label: 'Protein', value: dailyNutrition.protein, target: user?.proteinTarget, unit: 'g', icon: Activity, color: 'green' },
            { label: 'Carbs', value: dailyNutrition.carbs, target: user?.carbTarget, unit: 'g', icon: Target, color: 'yellow' },
            { label: 'Fat', value: dailyNutrition.fat, target: user?.fatTarget, unit: 'g', icon: Utensils, color: 'red' },
            { label: 'Fiber', value: dailyNutrition.fiber, target: user?.fiberTarget || 25, unit: 'g', icon: Activity, color: 'purple' }
          ].map(item => (
            <div key={item.label} className="text-center p-3 bg-white rounded-lg shadow-sm">
              <item.icon className={`w-6 h-6 mx-auto text-${item.color}-500 mb-1`} />
              <div className={`text-xl font-bold text-${item.color}-600`}>{Math.round(item.value)}{item.unit}</div>
              <div className="text-xs text-gray-500">/ {item.target}{item.unit}</div>
              <div className="mt-2 bg-gray-200 rounded-full h-1.5">
                <div 
                  className={`h-1.5 rounded-full bg-${item.color}-500`}
                  style={{ width: `${getProgressPercentage(item.value, item.target)}%` }}
                ></div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Meals List */}
      <div className="space-y-4">
        {mealTypes.map(type => {
          const typeMeals = Array.isArray(meals) ? meals.filter(meal => meal.mealType === type.value) : [];
          const totalFoods = typeMeals.reduce((sum, meal) => sum + (meal.foods?.length || 0), 0);
          const typeTotalCalories = typeMeals.reduce((total, meal) => total + (meal.totalCalories || 0), 0);

          return (
            <div key={type.value} className="card">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <span className="text-2xl">{type.icon}</span>
                  <div>
                    <h3 className="text-lg font-semibold">{type.label}</h3>
                    {totalFoods > 0 && <span className="text-sm text-gray-500">{totalFoods} món</span>}
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-lg font-bold text-blue-600">{Math.round(typeTotalCalories)} cal</div>
                </div>
              </div>
              
              {typeMeals.length === 0 ? (
                <div className="text-center py-6 text-gray-500 bg-gray-50 rounded-lg">
                  <p>Chưa có bữa ăn nào</p>
                  <button
                    onClick={() => {
                      setMealTypeForAdd(type.value);
                      setShowAddModal(true);
                    }}
                    className="mt-2 text-blue-600 hover:underline text-sm font-semibold"
                  >
                    + Thêm món
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  {typeMeals.map(meal => (
                    <div key={meal._id} className="border rounded-lg p-3 bg-white">
                      <div className="flex justify-between items-start">
                        <div className="flex-1 space-y-1">
                          {meal.foods?.map((food, idx) => (
                            <div key={food.foodId || idx} className="text-sm">
                              <span className="font-medium">{food.name || 'Unknown'}</span> - {food.quantity}g
                            </div>
                          ))}
                        </div>
                        <div className="flex gap-1">
                          <button
                            onClick={() => { setEditingMeal(meal); setShowEditModal(true); }}
                            className="p-2 hover:bg-gray-100 rounded-full" title="Chỉnh sửa"
                          >
                            <Edit3 className="w-4 h-4 text-gray-600" />
                          </button>
                          <button
                            onClick={() => deleteMeal(meal._id)}
                            className="p-2 hover:bg-gray-100 rounded-full" title="Xóa"
                          >
                            <Trash2 className="w-4 h-4 text-red-500" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <AddMealModal 
        show={showAddModal}
        onClose={() => setShowAddModal(false)}
        onSave={saveMeal}
        token={token}
        initialMealType={mealTypeForAdd}
      />

      {editingMeal && (
        <EditMealModal
            show={showEditModal}
            onClose={() => setShowEditModal(false)}
            onSave={handleEditSave}
            meal={editingMeal}
            token={token}
        />
      )}
    </div>
  );
};

export default MealTracker; 