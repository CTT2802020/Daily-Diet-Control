import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../contexts/AuthContext';

const TestMeal = () => {
  const { token, isAuthenticated } = useAuth();
  const [foods, setFoods] = useState([]);
  const [selectedFood, setSelectedFood] = useState(null);
  const [quantity, setQuantity] = useState(100);
  const [result, setResult] = useState('');

  const fetchFoods = useCallback(async () => {
    try {
      console.log('Fetching foods with token:', token);
      const response = await fetch('/api/nutrition/foods', {
        headers: {
          'x-auth-token': token
        }
      });
      const data = await response.json();
      console.log('Foods response:', data);
      setFoods(data.foods || []);
    } catch (error) {
      console.error('Error fetching foods:', error);
      setResult('Lỗi khi tải danh sách thực phẩm: ' + error.message);
    }
  }, [token]);

  useEffect(() => {
    if (isAuthenticated && token) {
      fetchFoods();
    }
  }, [isAuthenticated, token, fetchFoods]);

  const saveMeal = async () => {
    if (!selectedFood) {
      setResult('Vui lòng chọn thực phẩm');
      return;
    }

    try {
      console.log('Saving meal with:', { selectedFood, quantity, token });
      
      const response = await fetch('/api/meals', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-auth-token': token
        },
        body: JSON.stringify({
          date: new Date().toISOString().split('T')[0],
          mealType: 'breakfast',
          foods: [{
            foodId: selectedFood._id,
            quantity: quantity
          }]
        })
      });

      const data = await response.json();
      console.log('Save meal response:', data);
      
      if (response.ok) {
        setResult('Lưu bữa ăn thành công!');
        setSelectedFood(null);
        setQuantity(100);
      } else {
        setResult('Lỗi: ' + (data.message || JSON.stringify(data)));
      }
    } catch (error) {
      console.error('Error saving meal:', error);
      setResult('Lỗi: ' + error.message);
    }
  };

  if (!isAuthenticated) {
    return <div className="p-4">Vui lòng đăng nhập để test</div>;
  }

  return (
    <div className="p-4 max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold mb-4">Test Thêm Bữa Ăn</h1>
      
      <div className="mb-4">
        <p>Token: {token ? 'Có' : 'Không có'}</p>
        <p>Số lượng thực phẩm: {foods.length}</p>
      </div>

      <div className="mb-4">
        <label className="block mb-2">Chọn thực phẩm:</label>
        <select 
          className="w-full p-2 border rounded"
          onChange={(e) => {
            const food = foods.find(f => f._id === e.target.value);
            setSelectedFood(food);
          }}
        >
          <option value="">-- Chọn thực phẩm --</option>
          {foods.map(food => (
            <option key={food._id} value={food._id}>
              {food.nameVietnamese || food.name} ({food.calories} cal/100g)
            </option>
          ))}
        </select>
      </div>

      <div className="mb-4">
        <label className="block mb-2">Số lượng (gram):</label>
        <input
          type="number"
          value={quantity}
          onChange={(e) => setQuantity(Number(e.target.value))}
          className="w-full p-2 border rounded"
          min="1"
        />
      </div>

      {selectedFood && (
        <div className="mb-4 p-4 bg-gray-100 rounded">
          <h3 className="font-bold">Thông tin dinh dưỡng:</h3>
          <p>Calories: {(selectedFood.calories * quantity / 100).toFixed(1)}</p>
          <p>Protein: {(selectedFood.protein * quantity / 100).toFixed(1)}g</p>
          <p>Carbs: {(selectedFood.carbs * quantity / 100).toFixed(1)}g</p>
          <p>Fat: {(selectedFood.fat * quantity / 100).toFixed(1)}g</p>
          <p>Fiber: {(selectedFood.fiber * quantity / 100).toFixed(1)}g</p>
        </div>
      )}

      <button
        onClick={saveMeal}
        className="w-full bg-blue-500 text-white p-2 rounded hover:bg-blue-600"
      >
        Lưu Bữa Ăn
      </button>

      {result && (
        <div className="mt-4 p-4 bg-gray-100 rounded">
          <h3 className="font-bold">Kết quả:</h3>
          <p>{result}</p>
        </div>
      )}
    </div>
  );
};

export default TestMeal; 