import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { toast } from 'react-hot-toast';
import { Zap, BrainCircuit, Utensils, Check } from 'lucide-react';
import axios from 'axios';

const MealPlanner = () => {
  const { user, token } = useAuth();
  const navigate = useNavigate();
  const [foods, setFoods] = useState([]);
  const [selectedFoods, setSelectedFoods] = useState(new Set());
  const [numMeals, setNumMeals] = useState(3);
  const [generatedPlan, setGeneratedPlan] = useState(null);
  const [planName, setPlanName] = useState('');
  // Tuỳ chỉnh tỉ lệ calo cho từng bữa
  const [useCustomRatios, setUseCustomRatios] = useState(false);
  const [mealRatios, setMealRatios] = useState({ breakfast: 0.3, lunch: 0.4, dinner: 0.3 });
  const [customCalories, setCustomCalories] = useState('');
  const [customProtein, setCustomProtein] = useState('');
  const [customCarbs, setCustomCarbs] = useState('');
  const [customFat, setCustomFat] = useState('');
  const [savedPlans, setSavedPlans] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [showPlanModal, setShowPlanModal] = useState(false);
  const [planToView, setPlanToView] = useState(null);

  const fetchAllFoods = useCallback(async () => {
    try {
      const response = await fetch('/api/nutrition/foods?limit=500', {
        headers: { 'x-auth-token': token }
      });
      const data = await response.json();
      if (response.ok) {
        setFoods(data.foods || []);
      } else {
        throw new Error(data.message || 'Failed to fetch foods');
      }
    } catch (err) {
      setError(err.message);
      toast.error(`Lỗi tải thực phẩm: ${err.message}`);
    }
  }, [token]);

  const fetchSavedPlans = useCallback(async () => {
    try {
      const response = await axios.get('/api/meal-plans', {
        headers: { 'x-auth-token': token }
      });
      setSavedPlans(response.data);
    } catch (err) {
      toast.error('Không thể tải các thực đơn đã lưu.');
    }
  }, [token]);

  useEffect(() => {
    if(token) {
      fetchAllFoods();
      fetchSavedPlans();
    }
  }, [fetchAllFoods, token, fetchSavedPlans]);

  const handleFoodToggle = (foodId) => {
    setSelectedFoods(prev => {
      const newSelection = new Set(prev);
      if (newSelection.has(foodId)) {
        newSelection.delete(foodId);
      } else {
        newSelection.add(foodId);
      }
      return newSelection;
    });
  };

  const handleGeneratePlan = async () => {
    if (selectedFoods.size === 0) {
      toast.error('Vui lòng chọn ít nhất một loại thực phẩm.');
      return;
    }
    if (useCustomRatios) {
      const totalRatio = Object.values(mealRatios).reduce((sum, v) => sum + Number(v || 0), 0);
      if (Math.abs(totalRatio - 1) > 0.01) {
        toast.error('Tổng tỉ lệ các bữa phải bằng 1.');
        return;
      }
    }
    setLoading(true);
    setGeneratedPlan(null);
    setError(null);
    try {
      const payload = {
        preferredFoodIds: Array.from(selectedFoods),
        numMeals: numMeals,
      };
      if (useCustomRatios) payload.mealRatios = mealRatios;
      if (customCalories) payload.calorieTarget = Number(customCalories);
      if (customProtein || customCarbs || customFat) {
        payload.macroTargets = {
          ...(customProtein ? { protein: Number(customProtein) } : {}),
          ...(customCarbs ? { carbs: Number(customCarbs) } : {}),
          ...(customFat ? { fat: Number(customFat) } : {}),
        };
      }

      const response = await axios.post('/api/meal-planner/generate', payload, {
        headers: { 'x-auth-token': token }
      });

      if (response.data) {
        setGeneratedPlan(response.data);
        toast.success('Đã tạo thực đơn thành công!');
      } else {
        throw new Error('No plan generated');
      }

    } catch (err) {
      const errorMessage = err.response?.data?.msg || 'Không thể tạo thực đơn. Vui lòng thử lại.';
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleSavePlan = async () => {
    if (!planName.trim()) {
      toast.error('Vui lòng nhập tên cho thực đơn.');
      return;
    }
    if (!generatedPlan) return;

    const toastId = toast.loading('Đang lưu thực đơn...');
    try {
      const planData = {
        name: planName,
        ...generatedPlan
      };
      await axios.post('/api/meal-plans', planData, {
        headers: { 'x-auth-token': token }
      });
      toast.success('Đã lưu thực đơn thành công!', { id: toastId });
      setPlanName('');
      fetchSavedPlans(); // Refresh the list
    } catch (err) {
      const errorMessage = err.response?.data?.errors?.[0]?.msg || 'Không thể lưu thực đơn.';
      toast.error(errorMessage, { id: toastId });
    }
  };

  const handleDeletePlan = async (planId) => {
    if (window.confirm('Bạn có chắc chắn muốn xóa thực đơn này?')) {
        const toastId = toast.loading('Đang xóa...');
        try {
            await axios.delete(`/api/meal-plans/${planId}`, {
                headers: { 'x-auth-token': token }
            });
            toast.success('Đã xóa thực đơn.', { id: toastId });
            fetchSavedPlans();
        } catch (err) {
            toast.error('Không thể xóa thực đơn.', { id: toastId });
        }
    }
  };

  const handleApplyPlan = async (planId) => {
    if (window.confirm('Thao tác này sẽ xóa tất cả bữa ăn hôm nay và thay thế bằng thực đơn này. Bạn có chắc chắn?')) {
        const toastId = toast.loading('Đang áp dụng thực đơn...');
        try {
            await axios.post('/api/meals/add-from-plan', { planId }, {
                headers: { 'x-auth-token': token }
            });
            toast.success('Đã áp dụng thực đơn cho hôm nay!', { id: toastId });
            navigate('/meals');
        } catch (err) {
            toast.error('Không thể áp dụng thực đơn.', { id: toastId });
        }
    }
  }

  const handleRenamePlan = async (planId, currentName) => {
    const newName = prompt('Nhập tên mới cho thực đơn', currentName);
    if (!newName || !newName.trim()) return;
    try {
      await axios.put(`/api/meal-plans/${planId}`, { name: newName.trim() }, { headers: { 'x-auth-token': token } });
      toast.success('Đã đổi tên thực đơn!');
      fetchSavedPlans();
    } catch (err) {
      toast.error('Không thể đổi tên.');
    }
  };

  const openPlanModal = (plan) => {
    setPlanToView(plan);
    setShowPlanModal(true);
  };
  const closePlanModal = () => setShowPlanModal(false);

  const categorizeFoods = () => {
    const proteinRich = foods.filter(f => f.protein > 15 && ['proteins', 'dairy'].includes(f.category));
    const carbRich = foods.filter(f => f.carbs > 15 && f.category === 'grains');
    const fatRich = foods.filter(f => f.fat > 20 && ['fats', 'proteins'].includes(f.category));
    const fiberRich = foods.filter(f => f.fiber > 3 && ['vegetables', 'fruits', 'grains'].includes(f.category));
    return { proteinRich, carbRich, fatRich, fiberRich };
  };
  
  const { proteinRich, carbRich, fatRich, fiberRich } = categorizeFoods();

  const FoodSelectionColumn = ({ title, foodList }) => (
    <div className="card">
      <h3 className="text-lg font-semibold mb-3">{title}</h3>
      <div className="space-y-2 max-h-96 overflow-y-auto pr-2">
        {foodList.map(food => (
          <div
            key={food._id}
            onClick={() => handleFoodToggle(food._id)}
            className={`flex items-center p-3 rounded-lg cursor-pointer transition-all duration-200 ${
              selectedFoods.has(food._id)
                ? 'bg-primary-100 border-primary-300 border-2 shadow-md'
                : 'bg-gray-50 hover:bg-gray-100'
            }`}
          >
            <div className="flex-1">
              <p className="font-medium">{food.nameVietnamese || food.name}</p>
              <p className="text-xs text-gray-500">
                {food.calories} cal | P: {food.protein}g | C: {food.carbs}g | F: {food.fat}g | Fiber: {food.fiber}g
              </p>
            </div>
            {selectedFoods.has(food._id) && <Check className="w-5 h-5 text-primary-600" />}
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="text-center">
        <BrainCircuit className="w-16 h-16 mx-auto text-primary-500" />
        <h1 className="text-3xl font-bold text-gray-900 mt-2">Trình Tạo Thực Đơn Thông Minh</h1>
        <p className="text-gray-600 max-w-2xl mx-auto">
          Chọn các loại thực phẩm bạn thích. AI sẽ tính toán khối lượng và phân chia bữa ăn để phù hợp với mục tiêu calo và dinh dưỡng của bạn.
        </p>
      </div>

      <div className="card max-w-sm mx-auto">
        <label htmlFor="num-meals-select" className="block text-sm font-medium text-gray-700 mb-2">
            Số bữa ăn mỗi ngày
        </label>
        <select
            id="num-meals-select"
            value={numMeals}
            onChange={(e) => setNumMeals(Number(e.target.value))}
            className="input w-full"
        >
            <option value={3}>3 bữa (Sáng, Trưa, Tối)</option>
            <option value={4}>4 bữa (Thêm bữa phụ 1)</option>
            <option value={5}>5 bữa (Thêm bữa phụ 1 & 2)</option>
        </select>
      </div>

      {/* Tổng calo mục tiêu */}
      <div className="card max-w-sm mx-auto">
        <label className="block text-sm font-medium text-gray-700 mb-2">Tổng calo mục tiêu (kcal, tuỳ chọn)</label>
        <input
          type="number"
          min="800"
          max="6000"
          placeholder={user?.targetCalories || 2000}
          value={customCalories}
          onChange={(e) => setCustomCalories(e.target.value)}
          className="input w-full"
        />
      </div>

      {/* Macro mục tiêu */}
      <div className="card max-w-sm mx-auto">
        <label className="block text-sm font-medium text-gray-700">Macro mục tiêu (gram / ngày, tuỳ chọn)</label>
        <div className="grid grid-cols-3 gap-3 mt-2">
          <input type="number" placeholder="Protein" value={customProtein} onChange={e=>setCustomProtein(e.target.value)} className="input" />
          <input type="number" placeholder="Carbs" value={customCarbs} onChange={e=>setCustomCarbs(e.target.value)} className="input" />
          <input type="number" placeholder="Fat" value={customFat} onChange={e=>setCustomFat(e.target.value)} className="input" />
        </div>
        <p className="text-xs text-gray-500 mt-1">Nếu để trống sẽ dùng mục tiêu mặc định.</p>
      </div>

      {/* Tuỳ chỉnh tỉ lệ calo */}
      <div className="card max-w-xl mx-auto">
        <div className="flex items-center mb-4">
          <input
            type="checkbox"
            id="custom-ratio-toggle"
            checked={useCustomRatios}
            onChange={(e) => setUseCustomRatios(e.target.checked)}
            className="mr-2"
          />
          <label htmlFor="custom-ratio-toggle" className="font-medium">Tuỳ chỉnh tỉ lệ calo cho từng bữa</label>
        </div>
        {useCustomRatios && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {['breakfast','lunch','dinner'].map(meal => (
              <div key={meal}>
                <label className="block text-sm font-medium capitalize mb-1">{meal}</label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  max="1"
                  value={mealRatios[meal]}
                  onChange={(e) => {
                    const val = parseFloat(e.target.value) || 0;
                    setMealRatios(prev => ({ ...prev, [meal]: val }));
                  }}
                  className="input w-full"
                />
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <FoodSelectionColumn title="Nguồn Protein" foodList={proteinRich} />
        <FoodSelectionColumn title="Nguồn Carb" foodList={carbRich} />
        <FoodSelectionColumn title="Nguồn Chất béo" foodList={fatRich} />
        <FoodSelectionColumn title="Nguồn Chất xơ" foodList={fiberRich} />
      </div>

      <div className="text-center">
        <button
          onClick={handleGeneratePlan}
          disabled={loading}
          className="btn-primary btn-lg flex items-center justify-center mx-auto"
        >
          {loading ? (
            <>
              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-3"></div>
              <span>Đang tính toán...</span>
            </>
          ) : (
            <>
              <Zap className="w-5 h-5 mr-2" />
              Tạo thực đơn ngay
            </>
          )}
        </button>
      </div>
      
      {generatedPlan && (
        <div className="card animate-fade-in-up">
          <h2 className="text-xl font-bold text-gray-800 mb-4">Thực đơn gợi ý của bạn</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {Object.entries(generatedPlan).map(([mealType, items]) => 
              mealType !== 'totals' && (
                <div key={mealType} className="bg-gray-50 p-4 rounded-lg">
                  <h3 className="text-lg font-semibold capitalize mb-2">{mealType}</h3>
                  <ul className="space-y-2">
                    {items.map(item => (
                      <li key={item.name} className="flex flex-col">
                        <div className="flex justify-between">
                          <span>{item.name}</span>
                          <span className="font-medium">{item.quantity}g</span>
                        </div>
                        <div className="text-xs text-gray-500 text-right">
                          {item.calories} kcal | P: {item.protein}g • C: {item.carbs}g • F: {item.fat}g
                        </div>
                      </li>
                    ))}
                  </ul>
                  {/* Tính tổng mỗi bữa */}
                  {(() => {
                    const totals = items.reduce((acc, it) => {
                      acc.calories += it.calories || 0;
                      acc.protein += it.protein || 0;
                      acc.carbs += it.carbs || 0;
                      acc.fat += it.fat || 0;
                      acc.fiber += it.fiber || 0;
                      return acc;
                    }, { calories: 0, protein: 0, carbs: 0, fat: 0, fiber: 0 });
                    return (
                      <div className="mt-2 pt-2 border-t text-sm font-medium text-right">
                        {totals.calories} kcal | P: {totals.protein.toFixed(1)}g • C: {totals.carbs.toFixed(1)}g • F: {totals.fat.toFixed(1)}g • Fi: {totals.fiber.toFixed(1)}g
                      </div>
                    );
                  })()}
                </div>
              )
            )}
          </div>
          <div className="mt-6 border-t pt-4 text-center">
            <h3 className="font-bold text-lg">Tổng cộng: {generatedPlan.totals.calories} kcal</h3>
            <p className="text-gray-600">
              Protein: {generatedPlan.totals.protein}g • 
              Carbs: {generatedPlan.totals.carbs}g • 
              Fat: {generatedPlan.totals.fat}g • 
              Fiber: {generatedPlan.totals.fiber}g
            </p>
          </div>
          <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-4">
            <input 
              type="text"
              value={planName}
              onChange={(e) => setPlanName(e.target.value)}
              placeholder="Đặt tên cho thực đơn này..."
              className="input flex-grow"
            />
            <button
              onClick={handleSavePlan}
              className="btn-success w-full sm:w-auto"
              disabled={!planName.trim()}
            >
              Lưu thực đơn
            </button>
          </div>
        </div>
      )}

      {savedPlans.length > 0 && (
        <div className="card mt-8">
          <h2 className="text-xl font-bold text-gray-800 mb-4">Thực đơn đã lưu</h2>
          <div className="space-y-3">
            {savedPlans.map(plan => (
              <div key={plan._id} className="border p-4 rounded-lg flex justify-between items-center bg-white hover:shadow-sm transition-shadow">
                <div>
                  <p className="font-semibold text-primary-700">{plan.name}</p>
                  <p className="text-sm text-gray-600">
                    Ngày tạo: {new Date(plan.createdAt).toLocaleDateString('vi-VN')}
                  </p>
                  <p className="text-sm text-gray-500">
                    {plan.totals.calories} kcal | P:{plan.totals.protein}g C:{plan.totals.carbs}g F:{plan.totals.fat}g
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => handleApplyPlan(plan._id)}
                    className="btn-primary-outline btn-sm"
                  >
                    Áp dụng
                  </button>
                  <button 
                    onClick={() => handleDeletePlan(plan._id)}
                    className="btn-danger-outline btn-sm"
                  >
                    Xóa
                  </button>
                  <button
                    onClick={() => handleRenamePlan(plan._id, plan.name)}
                    className="btn-warning-outline btn-sm"
                  >
                    Đổi tên
                  </button>
                  <button
                    onClick={() => openPlanModal(plan)}
                    className="btn-secondary-outline btn-sm"
                  >
                    Xem
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
      {showPlanModal && planToView && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-xl max-h-[90vh] overflow-y-auto">
            <h2 className="text-xl font-bold mb-4">{planToView.name}</h2>
            {['breakfast','lunch','dinner','snack1','snack2'].map(mealKey => (
              planToView[mealKey] && planToView[mealKey].length > 0 && (
                <div key={mealKey} className="mb-4">
                  <h3 className="font-semibold capitalize mb-2">{mealKey}</h3>
                  <ul className="space-y-1 text-sm">
                    {planToView[mealKey].map(item => (
                      <li key={item.foodId} className="flex justify-between">
                        <span>{item.name}</span>
                        <span>{item.quantity}g • {item.calories} kcal</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )
            ))}
            <div className="border-t pt-4 text-center font-medium">
              {planToView.totals.calories} kcal | P:{planToView.totals.protein}g C:{planToView.totals.carbs}g F:{planToView.totals.fat}g
            </div>
            <button onClick={closePlanModal} className="btn-primary mt-4 mx-auto">Đóng</button>
          </div>
        </div>
      )}
    </div>
  );
};

export default MealPlanner; 