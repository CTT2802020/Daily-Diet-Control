import React, { useState, useEffect, useCallback } from 'react';
import { Search, Plus, Trash2 } from 'lucide-react';
import axios from 'axios';
import { toast } from 'react-hot-toast';

const AddMealModal = ({ show, onClose, onSave, token, initialMealType = 'breakfast' }) => {
  const [selectedFoods, setSelectedFoods] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [foods, setFoods] = useState([]);
  const [selectedFood, setSelectedFood] = useState(null);
  const [quantity, setQuantity] = useState(100);
  const [mealType, setMealType] = useState(initialMealType);

  const mealTypes = [
    { value: 'breakfast', label: 'Bữa sáng' },
    { value: 'lunch', label: 'Bữa trưa' },
    { value: 'dinner', label: 'Bữa tối' },
    { value: 'snack', label: 'Bữa phụ' }
  ];

  const fetchFoods = useCallback(async (search) => {
    if (!search) {
      setFoods([]);
      return;
    }
    try {
      const url = `/api/nutrition/foods?search=${encodeURIComponent(search)}`;
      const response = await fetch(url, {
        headers: { 'x-auth-token': token }
      });
      const data = await response.json();
      setFoods(data.foods || []);
    } catch (error) {
      console.error('Error fetching foods:', error);
      setFoods([]);
    }
  }, [token]);

  useEffect(() => {
    const handler = setTimeout(() => {
      fetchFoods(searchTerm);
    }, 300);
    return () => clearTimeout(handler);
  }, [searchTerm, fetchFoods]);

  const importFromUsda = async () => {
    try {
      await axios.post('/api/foods/import', { query: searchTerm }, { headers: { 'x-auth-token': token } });
      toast.success('Đã nhập thực phẩm!');
      fetchFoods(searchTerm);
    } catch (err) {
      toast.error(err.response?.data?.msg || 'Không tìm USDA');
    }
  };

  const addFoodToMeal = () => {
    if (!selectedFood) return;
    setSelectedFoods(prev => {
      const idx = prev.findIndex(f => f.food._id === selectedFood._id);
      if (idx !== -1) {
        const updated = [...prev];
        updated[idx].quantity += quantity;
        return updated;
      }
      return [...prev, { food: selectedFood, quantity: quantity }];
    });
    setSelectedFood(null);
    setQuantity(100);
    setSearchTerm('');
  };

  const updateFoodQuantity = (foodId, newQuantity) => {
    setSelectedFoods(prev =>
      prev.map(f => (f.food._id === foodId ? { ...f, quantity: newQuantity } : f))
    );
  };

  const removeFoodFromMeal = (foodId) => {
    setSelectedFoods(prev => prev.filter(f => f.food._id !== foodId));
  };

  const handleSave = async () => {
    if (selectedFoods.length === 0) {
      toast.error('Vui lòng chọn ít nhất một món ăn');
      return;
    }

    try {
      const items = selectedFoods.map(f => ({ foodId: f.food._id, quantity: f.quantity }));
      await onSave({ mealType, items });
      setSelectedFoods([]);
      setSearchTerm('');
      setSelectedFood(null);
      setQuantity(100);
    } catch (err) {
      toast.error('Lỗi khi lưu bữa ăn!');
    }
  };

  if (!show) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold">Thêm bữa ăn</h2>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
            ✕
          </button>
        </div>

        {/* Meal Type Selection */}
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">Loại bữa ăn</label>
          <div className="grid grid-cols-2 gap-2">
            {mealTypes.map(type => (
              <button
                key={type.value}
                onClick={() => setMealType(type.value)}
                className={`p-2 rounded-lg border ${
                  mealType === type.value
                    ? 'border-blue-500 bg-blue-50 text-blue-700'
                    : 'border-gray-300 hover:border-gray-400'
                }`}
              >
                {type.label}
              </button>
            ))}
          </div>
        </div>

        {/* Food Search */}
        <div className="mb-4">
          <div className="flex gap-2">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input
                type="text"
                placeholder="Tìm kiếm thực phẩm..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            <button
              onClick={importFromUsda}
              className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
            >
              USDA
            </button>
          </div>

          {/* Search Results */}
          {foods.length > 0 && (
            <div className="mt-2 max-h-40 overflow-y-auto border border-gray-200 rounded-lg">
              {foods.map(food => (
                <div
                  key={food._id}
                  onClick={() => setSelectedFood(food)}
                  className="p-2 hover:bg-gray-100 cursor-pointer border-b border-gray-100"
                >
                  <div className="font-medium">{food.nameVietnamese || food.name}</div>
                  <div className="text-sm text-gray-500">
                    {food.calories} cal / 100g | P: {food.protein}g C: {food.carbs}g F: {food.fat}g
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Selected Food */}
        {selectedFood && (
          <div className="mb-4 p-3 bg-blue-50 rounded-lg">
            <div className="flex justify-between items-center">
              <div>
                <div className="font-medium">{selectedFood.nameVietnamese || selectedFood.name}</div>
                <div className="text-sm text-gray-600">
                  {selectedFood.calories} cal / 100g
                </div>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  value={quantity}
                  onChange={(e) => setQuantity(Number(e.target.value))}
                  className="w-20 px-2 py-1 border border-gray-300 rounded"
                  min="1"
                />
                <span className="text-sm">g</span>
                <button
                  onClick={addFoodToMeal}
                  className="px-3 py-1 bg-blue-600 text-white rounded hover:bg-blue-700"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Selected Foods List */}
        {selectedFoods.length > 0 && (
          <div className="mb-4">
            <h3 className="font-medium mb-2">Thực phẩm đã chọn:</h3>
            <div className="space-y-2">
              {selectedFoods.map((item, index) => (
                <div key={index} className="flex justify-between items-center p-2 bg-gray-50 rounded">
                  <div>
                    <div className="font-medium">{item.food.nameVietnamese || item.food.name}</div>
                    <div className="text-sm text-gray-600">
                      {Math.round((item.food.calories * item.quantity) / 100)} cal
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      value={item.quantity}
                      onChange={(e) => updateFoodQuantity(item.food._id, Number(e.target.value))}
                      className="w-20 px-2 py-1 border border-gray-300 rounded"
                      min="1"
                    />
                    <span className="text-sm">g</span>
                    <button
                      onClick={() => removeFoodFromMeal(item.food._id)}
                      className="p-1 text-red-600 hover:bg-red-100 rounded"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex justify-end gap-2">
          <button
            onClick={onClose}
            className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
          >
            Hủy
          </button>
          <button
            onClick={handleSave}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Lưu bữa ăn
          </button>
        </div>
      </div>
    </div>
  );
};

export default AddMealModal;
