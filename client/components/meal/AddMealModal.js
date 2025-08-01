import React, { useState, useEffect, useCallback } from 'react';
import { Search, Plus, Trash2 } from 'lucide-react';
import axios from 'axios';
import { toast } from 'react-hot-toast';

const mealTypes = [
  { value: 'breakfast', label: 'Bữa sáng', icon: '🌅' },
  { value: 'lunch', label: 'Bữa trưa', icon: '☀️' },
  { value: 'dinner', label: 'Bữa tối', icon: '🌙' },
  { value: 'snack', label: 'Bữa phụ', icon: '🍎' }
];

const AddMealModal = ({
  show,
  onClose,
  onSave,
  token,
  initialMealType = 'breakfast'
}) => {
  const [mealType, setMealType] = useState(initialMealType);
  const [searchTerm, setSearchTerm] = useState('');
  const [foods, setFoods] = useState([]);
  const [selectedFood, setSelectedFood] = useState(null);
  const [quantity, setQuantity] = useState(100);
  const [selectedFoods, setSelectedFoods] = useState([]);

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
  
  useEffect(() => {
    setMealType(initialMealType);
    setSelectedFoods([]);
    setSearchTerm('');
    setSelectedFood(null);
    setQuantity(100);
  }, [show, initialMealType]);

  const importFromUsda = async () => {
    try {
      await axios.post('/api/foods/import', { query: searchTerm }, { headers: { 'x-auth-token': token } });
      toast.success('Đã nhập thực phẩm!');
      fetchFoods(searchTerm);
    } catch (err) {
      toast.error(err.response?.data?.msg || 'Không tìm được USDA');
    }
  };

  const addFoodToList = () => {
    if (!selectedFood) return;
    const existingIndex = selectedFoods.findIndex(item => item.food._id === selectedFood._id);
    if (existingIndex > -1) {
      const updatedFoods = [...selectedFoods];
      updatedFoods[existingIndex].quantity += quantity;
      setSelectedFoods(updatedFoods);
    } else {
      setSelectedFoods([...selectedFoods, { food: selectedFood, quantity }]);
    }
    setSelectedFood(null);
    setSearchTerm('');
    setQuantity(100);
  };

  const updateFoodQuantity = (foodId, newQuantity) => {
    setSelectedFoods(
      selectedFoods.map(item =>
        item.food._id === foodId ? { ...item, quantity: newQuantity } : item
      )
    );
  };

  const removeFoodFromList = (foodId) => {
    setSelectedFoods(selectedFoods.filter(item => item.food._id !== foodId));
  };
  
  const handleSave = () => {
    onSave({
      mealType,
      foods: selectedFoods.map(f => ({ foodId: f.food._id, quantity: f.quantity }))
    });
  };

  if (!show) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4 max-h-[90vh] overflow-y-auto">
        <h3 className="text-lg font-semibold mb-4">🍽️ Thêm bữa ăn mới</h3>

        <div className="mb-4">
          <label htmlFor="meal-type-select" className="block text-sm font-medium text-gray-700 mb-2">
            Loại bữa ăn
          </label>
          <select
            id="meal-type-select"
            value={mealType}
            onChange={(e) => setMealType(e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-3 py-2"
          >
            {mealTypes.map(type => (
              <option key={type.value} value={type.value}>
                {type.icon} {type.label}
              </option>
            ))}
          </select>
        </div>

        <div className="mb-4">
          <label htmlFor="food-search-input" className="block text-sm font-medium text-gray-700 mb-2">
            🔍 Tìm thực phẩm
          </label>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              id="food-search-input"
              placeholder="Nhập tên thực phẩm..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg"
            />
          </div>
        </div>

        {searchTerm && (
          <div className="mb-4 max-h-40 overflow-y-auto border rounded-lg">
            {foods.length > 0 ? (
              foods.map(food => (
                <div
                  key={food._id}
                  onClick={() => setSelectedFood(food)}
                  className="p-3 hover:bg-blue-50 cursor-pointer border-b"
                >
                  <div className="font-medium">{food.name}</div>
                  <div className="text-sm text-gray-600">
                    {food.calories} cal • {food.protein}g protein • {food.carbs}g carbs • {food.fat}g fat • {food.fiber}g fiber / 100g
                  </div>
                </div>
              ))
            ) : (
              <div className="p-3 text-gray-500 text-center">
                Không tìm thấy
                <button onClick={importFromUsda} className="block mt-2 text-blue-600 hover:underline text-sm">
                  🔍 Tìm "{searchTerm}" trên USDA
                </button>
              </div>
            )}
          </div>
        )}

        {selectedFood && (
          <div className="mb-4 p-4 bg-blue-50 rounded-lg">
            <div className="font-medium">{selectedFood.name}</div>
            <div className="text-sm text-gray-600 mt-1">
              {Math.round((selectedFood.calories * quantity) / 100)} cal • {Math.round((selectedFood.protein * quantity) / 100)}g protein • {Math.round((selectedFood.carbs * quantity) / 100)}g carbs • {Math.round((selectedFood.fat * quantity) / 100)}g fat • {Math.round((selectedFood.fiber * quantity) / 100)}g fiber
            </div>
            <div className="mt-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Số lượng (gram)
              </label>
              <input
                type="number"
                value={quantity}
                onChange={e => setQuantity(Number(e.target.value))}
                min="1"
                className="w-full border border-gray-300 rounded-lg px-3 py-2"
              />
              <button
                onClick={addFoodToList}
                className="mt-2 btn-success"
              >
                <Plus className="w-4 h-4 mr-1" />
                Thêm vào danh sách
              </button>
            </div>
          </div>
        )}

        {selectedFoods.length > 0 && (
          <div className="mb-4">
            <h4 className="font-medium mb-2">Thực phẩm đã chọn:</h4>
            <div className="space-y-2">
              {selectedFoods.map(item => (
                <div key={item.food._id} className="flex items-center gap-2 border rounded p-2">
                  <div className="flex-1">
                    <div className="font-medium">{item.food.name}</div>
                  </div>
                  <input
                    type="number"
                    value={item.quantity}
                    min="1"
                    onChange={e => updateFoodQuantity(item.food._id, Number(e.target.value))}
                    className="w-20 border-gray-300 rounded p-1"
                  />
                  <span>g</span>
                  <button onClick={() => removeFoodFromList(item.food._id)}>
                    <Trash2 className="w-4 h-4 text-red-500" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="flex gap-3">
          <button onClick={onClose} className="btn-secondary flex-1">
            Hủy
          </button>
          <button
            onClick={handleSave}
            disabled={selectedFoods.length === 0}
            className="btn-primary flex-1"
          >
            Lưu bữa ăn
          </button>
        </div>
      </div>
    </div>
  );
};

export default AddMealModal;