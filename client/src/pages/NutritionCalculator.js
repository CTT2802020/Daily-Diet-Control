import React, { useState, useEffect, useCallback } from 'react';
import { Search, Plus, Trash2, Target } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

const NutritionCalculator = () => {
  const { user } = useAuth();
  const [foods, setFoods] = useState([]);
  const [selectedFoods, setSelectedFoods] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedFood, setSelectedFood] = useState(null);
  const [quantity, setQuantity] = useState(100);
  const [showAddModal, setShowAddModal] = useState(false);
  const [totalNutrition, setTotalNutrition] = useState({
    calories: 0,
    protein: 0,
    carbs: 0,
    fat: 0,
    fiber: 0,
    sugar: 0,
    sodium: 0
  });
  const [showCreateFoodModal, setShowCreateFoodModal] = useState(false);
  const [newFood, setNewFood] = useState({
    name: '',
    calories: '',
    protein: '',
    carbs: '',
    fat: '',
    fiber: '',
    sugar: '',
    sodium: ''
  });

  const fetchFoods = useCallback(async (search = '') => {
    try {
      const url = search
        ? `/api/nutrition/foods?search=${encodeURIComponent(search)}`
        : '/api/nutrition/foods';
      const response = await fetch(url, {
        headers: {
          'x-auth-token': localStorage.getItem('token')
        }
      });
      const data = await response.json();
      setFoods(data.foods || []);
    } catch (error) {
      setFoods([]);
    }
  }, []);

  const calculateTotalNutrition = useCallback(() => {
    const totals = {
      calories: 0,
      protein: 0,
      carbs: 0,
      fat: 0,
      fiber: 0,
      sugar: 0,
      sodium: 0
    };

    if (!Array.isArray(selectedFoods)) {
      setTotalNutrition(totals);
      return;
    }

    selectedFoods.forEach(item => {
      if (item.food && item.quantity > 0) {
        const multiplier = item.quantity / 100;
        totals.calories += (item.food.calories || 0) * multiplier;
        totals.protein += (item.food.protein || 0) * multiplier;
        totals.carbs += (item.food.carbs || 0) * multiplier;
        totals.fat += (item.food.fat || 0) * multiplier;
        totals.fiber += (item.food.fiber || 0) * multiplier;
        totals.sugar += (item.food.sugar || 0) * multiplier;
        totals.sodium += (item.food.sodium || 0) * multiplier;
      }
    });

    setTotalNutrition(totals);
  }, [selectedFoods]);

  useEffect(() => {
    if (searchTerm) {
      const debounceFetch = setTimeout(() => {
        fetchFoods(searchTerm);
      }, 300); // 300ms debounce
      return () => clearTimeout(debounceFetch);
    } else {
      setFoods([]); // Clear foods if search term is empty
    }
  }, [searchTerm, fetchFoods]);

  useEffect(() => {
    calculateTotalNutrition();
  }, [calculateTotalNutrition]);



  const addFood = () => {
    if (!selectedFood || quantity <= 0) return;

    // Lưu thông tin gốc, KHÔNG nhân calories/protein/... với quantity
    const foodWithQuantity = {
      ...selectedFood,
      quantity
    };

    setSelectedFoods([...selectedFoods, foodWithQuantity]);
    setSelectedFood(null);
    setQuantity(100);
    setSearchTerm('');
    setShowAddModal(false);
  };

  const removeFood = (index) => {
    const newFoods = selectedFoods.filter((_, i) => i !== index);
    setSelectedFoods(newFoods);
  };

  const updateQuantity = (index, newQuantity) => {
    const food = selectedFoods[index];
    // KHÔNG nhân lại calories/protein/... ở đây
    const updatedFood = {
      ...food,
      quantity: newQuantity
    };
    const newFoods = [...selectedFoods];
    newFoods[index] = updatedFood;
    setSelectedFoods(newFoods);
  };

  const clearAll = () => {
    setSelectedFoods([]);
  };

  const getNutritionPercentage = (current, target) => {
    if (!target || target === 0) return 0;
    return Math.min((current / target) * 100, 100);
  };

  const getNutritionColor = (current, target) => {
    const percentage = getNutritionPercentage(current, target);
    if (percentage >= 90) return 'text-green-600';
    if (percentage >= 70) return 'text-yellow-600';
    return 'text-red-600';
  };

  const handleCreateFood = async () => {
    try {
      const res = await fetch('/api/nutrition/foods', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-auth-token': localStorage.getItem('token')
        },
        body: JSON.stringify({
          name: newFood.name,
          category: 'other',
          calories: Number(newFood.calories),
          protein: Number(newFood.protein),
          carbs: Number(newFood.carbs),
          fat: Number(newFood.fat),
          fiber: Number(newFood.fiber),
          sugar: Number(newFood.sugar),
          sodium: Number(newFood.sodium)
        })
      });
      if (res.ok) {
        setShowCreateFoodModal(false);
        setNewFood({ name: '', calories: '', protein: '', carbs: '', fat: '', fiber: '', sugar: '', sodium: '' });
        fetchFoods();
        alert('Đã thêm món ăn mới!');
      } else {
        alert('Lỗi khi thêm món ăn!');
      }
    } catch (err) {
      alert('Lỗi khi thêm món ăn!');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Máy tính dinh dưỡng</h1>
          <p className="text-gray-600">Tính toán và phân tích dinh dưỡng của bữa ăn</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={clearAll}
            className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
          >
            Xóa tất cả
          </button>
          <button
            onClick={() => setShowAddModal(true)}
            className="btn-primary flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            Thêm thực phẩm
          </button>
        </div>
      </div>

      {/* Nutrition Summary */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4">
        <div className="card text-center">
          <div className="text-2xl font-bold text-blue-600">{Math.round(totalNutrition.calories)}</div>
          <div className="text-sm text-gray-600">Calories</div>
          {user?.nutritionTargets?.calories && (
            <div className="text-xs text-gray-500">
              {Math.round((totalNutrition.calories / user.nutritionTargets.calories) * 100)}% mục tiêu
            </div>
          )}
        </div>
        <div className="card text-center">
          <div className={`text-2xl font-bold ${getNutritionColor(totalNutrition.protein, user?.nutritionTargets?.protein)}`}>
            {Math.round(totalNutrition.protein)}g
          </div>
          <div className="text-sm text-gray-600">Protein</div>
          {user?.nutritionTargets?.protein && (
            <div className="text-xs text-gray-500">
              {Math.round((totalNutrition.protein / user.nutritionTargets.protein) * 100)}% mục tiêu
            </div>
          )}
        </div>
        <div className="card text-center">
          <div className={`text-2xl font-bold ${getNutritionColor(totalNutrition.carbs, user?.nutritionTargets?.carbs)}`}>
            {Math.round(totalNutrition.carbs)}g
          </div>
          <div className="text-sm text-gray-600">Carbs</div>
          {user?.nutritionTargets?.carbs && (
            <div className="text-xs text-gray-500">
              {Math.round((totalNutrition.carbs / user.nutritionTargets.carbs) * 100)}% mục tiêu
            </div>
          )}
        </div>
        <div className="card text-center">
          <div className={`text-2xl font-bold ${getNutritionColor(totalNutrition.fat, user?.nutritionTargets?.fat)}`}>
            {Math.round(totalNutrition.fat)}g
          </div>
          <div className="text-sm text-gray-600">Fat</div>
          {user?.nutritionTargets?.fat && (
            <div className="text-xs text-gray-500">
              {Math.round((totalNutrition.fat / user.nutritionTargets.fat) * 100)}% mục tiêu
            </div>
          )}
        </div>
        <div className="card text-center">
          <div className={`text-2xl font-bold ${getNutritionColor(totalNutrition.fiber, user?.fiberTarget || 25)}`}>
            {Math.round(totalNutrition.fiber)}g
          </div>
          <div className="text-sm text-gray-600">Fiber</div>
          {(user?.fiberTarget || 25) && (
            <div className="text-xs text-gray-500">
              {Math.round((totalNutrition.fiber / (user?.fiberTarget || 25)) * 100)}% mục tiêu
            </div>
          )}
        </div>
        <div className="card text-center">
          <div className="text-2xl font-bold text-orange-600">{Math.round(totalNutrition.sugar)}g</div>
          <div className="text-sm text-gray-600">Sugar</div>
        </div>
        <div className="card text-center">
          <div className="text-2xl font-bold text-indigo-600">{Math.round(totalNutrition.sodium)}mg</div>
          <div className="text-sm text-gray-600">Sodium</div>
        </div>
      </div>

      {/* Nutrition Progress Bars */}
      {user?.nutritionTargets && (
        <div className="card">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Target className="w-5 h-5" />
            So sánh với mục tiêu
          </h3>
          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span>Calories</span>
                <span>{Math.round(totalNutrition.calories)} / {user.nutritionTargets.calories}</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-blue-600 h-2 rounded-full" 
                  style={{ width: `${getNutritionPercentage(totalNutrition.calories, user.nutritionTargets.calories)}%` }}
                ></div>
              </div>
            </div>
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span>Protein</span>
                <span>{Math.round(totalNutrition.protein)}g / {user.nutritionTargets.protein}g</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-green-600 h-2 rounded-full" 
                  style={{ width: `${getNutritionPercentage(totalNutrition.protein, user.nutritionTargets.protein)}%` }}
                ></div>
              </div>
            </div>
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span>Carbs</span>
                <span>{Math.round(totalNutrition.carbs)}g / {user.nutritionTargets.carbs}g</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-yellow-600 h-2 rounded-full" 
                  style={{ width: `${getNutritionPercentage(totalNutrition.carbs, user.nutritionTargets.carbs)}%` }}
                ></div>
              </div>
            </div>
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span>Fat</span>
                <span>{Math.round(totalNutrition.fat)}g / {user.nutritionTargets.fat}g</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-red-600 h-2 rounded-full" 
                  style={{ width: `${getNutritionPercentage(totalNutrition.fat, user.nutritionTargets.fat)}%` }}
                ></div>
              </div>
            </div>
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span>Fiber</span>
                <span>{Math.round(totalNutrition.fiber)}g / {user?.fiberTarget || 25}g</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-purple-600 h-2 rounded-full" 
                  style={{ width: `${getNutritionPercentage(totalNutrition.fiber, user?.fiberTarget || 25)}%` }}
                ></div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Selected Foods List */}
      <div className="card">
        <h3 className="text-lg font-semibold mb-4">Thực phẩm đã chọn</h3>
        {selectedFoods.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            Chưa có thực phẩm nào được chọn
          </div>
        ) : (
          <div className="space-y-3">
            {selectedFoods.map((food, index) => (
              <div key={index} className="border border-gray-200 rounded-lg p-4">
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <div className="font-medium">{food.nameVietnamese || food.name}</div>
                    <div className="text-sm text-gray-600 mt-1">
                      {Math.round(food.calories * (food.quantity / 100))} cal • {Math.round(food.protein * (food.quantity / 100))}g protein • {Math.round(food.carbs * (food.quantity / 100))}g carbs • {Math.round(food.fat * (food.quantity / 100))}g fat • {Math.round(food.fiber * (food.quantity / 100))}g fiber
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      value={food.quantity}
                      onChange={(e) => updateQuantity(index, Number(e.target.value))}
                      min="1"
                      className="w-20 border border-gray-300 rounded px-2 py-1 text-sm"
                    />
                    <span className="text-sm text-gray-500">g</span>
                    <button
                      onClick={() => removeFood(index)}
                      className="text-red-500 hover:text-red-700 p-1"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add Food Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4">
            <h3 className="text-lg font-semibold mb-4">Thêm thực phẩm</h3>
            
            {/* Food Search */}
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Tìm thực phẩm
              </label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Tìm kiếm thực phẩm..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>

            {/* Nút tạo món ăn mới */}
            <div className="mb-4 text-right">
              <button
                onClick={() => setShowCreateFoodModal(true)}
                className="text-blue-600 hover:underline text-sm"
              >
                + Tạo món ăn mới
              </button>
            </div>

            {/* Food Results */}
            {searchTerm && (
              <div className="mb-4 max-h-40 overflow-y-auto border border-gray-200 rounded-lg">
                {foods.slice(0, 10).map(food => (
                  <div
                    key={food._id}
                    onClick={() => setSelectedFood(food)}
                    className="p-3 hover:bg-gray-50 cursor-pointer border-b border-gray-100 last:border-b-0"
                  >
                    <div className="font-medium">{food.nameVietnamese || food.name}</div>
                    <div className="text-sm text-gray-600">
                      {food.calories} cal / 100g
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Selected Food */}
            {selectedFood && (
              <div className="mb-4 p-3 bg-blue-50 rounded-lg">
                <div className="font-medium">{selectedFood.nameVietnamese || selectedFood.name}</div>
                <div className="text-sm text-gray-600">
                  {selectedFood.calories} cal, {selectedFood.protein}g protein, {selectedFood.carbs}g carbs, {selectedFood.fat}g fat, {selectedFood.fiber}g fiber
                </div>
              </div>
            )}

            {/* Quantity Input */}
            {selectedFood && (
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Số lượng (gram)
                </label>
                <input
                  type="number"
                  value={quantity}
                  onChange={(e) => setQuantity(Number(e.target.value))}
                  min="1"
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                {quantity > 0 && (
                  <div className="text-sm text-gray-600 mt-1">
                    {Math.round(selectedFood.calories * (quantity / 100))} cal
                  </div>
                )}
              </div>
            )}

            {/* Modal Actions */}
            <div className="flex gap-3">
              <button
                onClick={() => setShowAddModal(false)}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
              >
                Hủy
              </button>
              <button
                onClick={addFood}
                disabled={!selectedFood || quantity <= 0}
                className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Thêm
              </button>
            </div>
          </div>
        </div>
      )}
      {/* Modal tạo món ăn mới */}
      {showCreateFoodModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4">
            <h3 className="text-lg font-semibold mb-4">Tạo món ăn mới</h3>
            <div className="space-y-3">
              <input type="text" placeholder="Tên món ăn" value={newFood.name} onChange={e => setNewFood(f => ({...f, name: e.target.value}))} className="w-full border border-gray-300 rounded-lg px-3 py-2" />
              <input type="number" placeholder="Calories (kcal/100g)" value={newFood.calories} onChange={e => setNewFood(f => ({...f, calories: e.target.value}))} className="w-full border border-gray-300 rounded-lg px-3 py-2" />
              <input type="number" placeholder="Protein (g/100g)" value={newFood.protein} onChange={e => setNewFood(f => ({...f, protein: e.target.value}))} className="w-full border border-gray-300 rounded-lg px-3 py-2" />
              <input type="number" placeholder="Carbs (g/100g)" value={newFood.carbs} onChange={e => setNewFood(f => ({...f, carbs: e.target.value}))} className="w-full border border-gray-300 rounded-lg px-3 py-2" />
              <input type="number" placeholder="Fat (g/100g)" value={newFood.fat} onChange={e => setNewFood(f => ({...f, fat: e.target.value}))} className="w-full border border-gray-300 rounded-lg px-3 py-2" />
              <input type="number" placeholder="Fiber (g/100g)" value={newFood.fiber} onChange={e => setNewFood(f => ({...f, fiber: e.target.value}))} className="w-full border border-gray-300 rounded-lg px-3 py-2" />
              <input type="number" placeholder="Sugar (g/100g)" value={newFood.sugar} onChange={e => setNewFood(f => ({...f, sugar: e.target.value}))} className="w-full border border-gray-300 rounded-lg px-3 py-2" />
              <input type="number" placeholder="Sodium (mg/100g)" value={newFood.sodium} onChange={e => setNewFood(f => ({...f, sodium: e.target.value}))} className="w-full border border-gray-300 rounded-lg px-3 py-2" />
            </div>
            <div className="flex gap-3 mt-4">
              <button onClick={() => setShowCreateFoodModal(false)} className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50">Hủy</button>
              <button onClick={handleCreateFood} disabled={!newFood.name || !newFood.calories} className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed">Lưu</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default NutritionCalculator; 