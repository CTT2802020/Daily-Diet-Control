import React, { useState, useEffect, useCallback } from 'react';
import { Search, Plus, Trash2 } from 'lucide-react';
import axios from 'axios';
import { toast } from 'react-hot-toast';

const EditMealModal = ({ show, onClose, meal, onSave, token }) => {
  const [editSelectedFoods, setEditSelectedFoods] = useState([]);
  const [editSearchTerm, setEditSearchTerm] = useState('');
  const [foods, setFoods] = useState([]);
  const [editSelectedFood, setEditSelectedFood] = useState(null);
  const [editQuantity, setEditQuantity] = useState(100);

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
    if (meal) {
      setEditSelectedFoods(
        meal.foods.map(f => ({
          food: {
            _id: f.foodId,
            name: f.name || f.food?.name || 'Unknown Food',
          },
          quantity: f.quantity
        }))
      );
    }
  }, [meal]);
  
  useEffect(() => {
    const handler = setTimeout(() => {
      fetchFoods(editSearchTerm);
    }, 300);
    return () => clearTimeout(handler);
  }, [editSearchTerm, fetchFoods]);

  const importFromUsda = async () => {
    try {
      await axios.post('/api/foods/import', { query: editSearchTerm }, { headers: { 'x-auth-token': token } });
      toast.success('Đã nhập thực phẩm!');
      fetchFoods(editSearchTerm);
    } catch (err) {
      toast.error(err.response?.data?.msg || 'Không tìm USDA');
    }
  };

  const addFoodToEditMeal = () => {
    if (!editSelectedFood) return;
    setEditSelectedFoods(prev => {
        const idx = prev.findIndex(f => f.food._id === editSelectedFood._id);
        if (idx !== -1) {
            const updated = [...prev];
            updated[idx].quantity += editQuantity;
            return updated;
        }
        return [...prev, { food: editSelectedFood, quantity: editQuantity }];
    });
    setEditSelectedFood(null);
    setEditQuantity(100);
    setEditSearchTerm('');
  };

  const updateEditFoodQuantity = (foodId, newQuantity) => {
    setEditSelectedFoods(prev =>
      prev.map(f => (f.food._id === foodId ? { ...f, quantity: newQuantity } : f))
    );
  };

  const removeFoodFromEditMeal = (foodId) => {
    setEditSelectedFoods(prev => prev.filter(f => f.food._id !== foodId));
  };

  const handleSave = async () => {
    if (!meal) return;
    try {
        const items = editSelectedFoods.map(f => ({ foodId: f.food._id, quantity: f.quantity }));
        await axios.put(`/api/meals/${meal._id}`, { items }, {
            headers: { 'x-auth-token': token }
        });
        onSave();
    } catch (err) {
        alert('Lỗi khi lưu chỉnh sửa bữa ăn!');
    }
  };

  if (!show) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4 max-h-[90vh] overflow-y-auto">
            <h3 className="text-lg font-semibold mb-4">✏️ Chỉnh sửa bữa ăn</h3>
            <div className="mb-4">
                <label htmlFor="edit-food-search-input" className="block text-sm font-medium text-gray-700 mb-2">
                    🔍 Tìm thực phẩm
                </label>
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                        type="text"
                        id="edit-food-search-input"
                        placeholder="Nhập tên thực phẩm..."
                        value={editSearchTerm}
                        onChange={e => setEditSearchTerm(e.target.value)}
                        className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg"
                    />
                </div>
            </div>
            {editSearchTerm && (
                <div className="mb-4 max-h-40 overflow-y-auto border rounded-lg">
                    {foods.length > 0 ? (
                        foods.map(food => (
                            <div
                                key={food._id}
                                onClick={() => setEditSelectedFood(food)}
                                className="p-3 hover:bg-blue-50 cursor-pointer border-b"
                            >
                                <div className="font-medium">{food.name}</div>
                                <div className="text-sm text-gray-600">{food.calories} cal • {food.protein}g protein • {food.carbs}g carbs • {food.fat}g fat • {food.fiber}g fiber / 100g</div>
                            </div>
                        ))
                    ) : (
                        <div className="p-3 text-gray-500 text-center">
                          Không tìm thấy
                          <button onClick={importFromUsda} className="block mt-2 text-blue-600 hover:underline text-sm">
                            🔍 Tìm "{editSearchTerm}" trên USDA
                          </button>
                        </div>
                    )}
                </div>
            )}
            {editSelectedFood && (
              <div className="mb-4 p-4 bg-blue-50 rounded-lg">
                <div className="font-medium">{editSelectedFood.name}</div>
                <div className="text-sm text-gray-600 mt-1">
                  {Math.round((editSelectedFood.calories * editQuantity) / 100)} cal • {Math.round((editSelectedFood.protein * editQuantity) / 100)}g protein • {Math.round((editSelectedFood.carbs * editQuantity) / 100)}g carbs • {Math.round((editSelectedFood.fat * editQuantity) / 100)}g fat • {Math.round((editSelectedFood.fiber * editQuantity) / 100)}g fiber
                </div>
                <div className="mt-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Số lượng (gram)
                  </label>
                  <input
                    type="number"
                    value={editQuantity}
                    onChange={e => setEditQuantity(Number(e.target.value))}
                    min="1"
                    className="w-full border border-gray-300 rounded-lg px-3 py-2"
                  />
                  <button
                    onClick={addFoodToEditMeal}
                    className="mt-2 btn-success"
                  >
                    <Plus className="w-4 h-4 mr-1" />
                    Thêm vào bữa ăn
                  </button>
                </div>
              </div>
            )}
            {editSelectedFoods.length > 0 && (
                <div className="mb-4">
                    <h4 className="font-medium mb-2">Thực phẩm trong bữa ăn:</h4>
                    <div className="space-y-2">
                        {editSelectedFoods.map(f => (
                            <div key={f.food._id} className="flex items-center gap-2 border rounded p-2">
                                <div className="flex-1 font-medium">{f.food.name}</div>
                                <input
                                    type="number"
                                    value={f.quantity}
                                    min="1"
                                    onChange={e => updateEditFoodQuantity(f.food._id, Number(e.target.value))}
                                    className="w-20 border-gray-300 rounded p-1"
                                />
                                 <span>g</span>
                                <button onClick={() => removeFoodFromEditMeal(f.food._id)}>
                                    <Trash2 className="w-4 h-4 text-red-500" />
                                </button>
                            </div>
                        ))}
                    </div>
                </div>
            )}
            <div className="flex gap-3">
                <button onClick={onClose} className="btn-secondary flex-1">
                    Đóng
                </button>
                <button
                    onClick={handleSave}
                    disabled={editSelectedFoods.length === 0}
                    className="btn-primary flex-1"
                >
                    Lưu thay đổi
                </button>
            </div>
        </div>
    </div>
  );
};

export default EditMealModal;