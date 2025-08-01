import React, { useState, useEffect, useCallback } from 'react';
import { BarChart3, TrendingUp, Calendar, Download, Target } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

const Reports = () => {
  const { user } = useAuth();
  const [timeRange, setTimeRange] = useState('week');
  const [loading, setLoading] = useState(false);
  const [nutritionData, setNutritionData] = useState([]);
  const [weightData, setWeightData] = useState([]);
  const [mealStats, setMealStats] = useState({});
  const [topFoods, setTopFoods] = useState([]);

  const fetchReportData = useCallback(async () => {
    setLoading(true);
    try {
      const headers = { 'x-auth-token': localStorage.getItem('token') };
      
      const [nutritionResponse, weightResponse, mealStatsResponse, topFoodsResponse] = await Promise.all([
        fetch(`/api/meals/weekly-summary?range=${timeRange}`, { headers }),
        fetch('/api/body-metrics', { headers }),
        fetch(`/api/meals/stats?range=${timeRange}`, { headers }),
        fetch(`/api/meals/top-foods?range=${timeRange}`, { headers })
      ]);

      const nutritionData = await nutritionResponse.json();
      const weightData = await weightResponse.json();
      const mealStatsData = await mealStatsResponse.json();
      const topFoodsData = await topFoodsResponse.json();

      setNutritionData(nutritionData);
      setWeightData(weightData.sort((a, b) => new Date(a.date) - new Date(b.date)));
      setMealStats(mealStatsData);
      setTopFoods(topFoodsData);

    } catch (error) {
      console.error('Error fetching report data:', error);
    } finally {
      setLoading(false);
    }
  }, [timeRange]);

  useEffect(() => {
    fetchReportData();
  }, [fetchReportData]);

  const getTimeRangeLabel = () => {
    switch (timeRange) {
      case 'week': return 'Tuần này';
      case 'month': return 'Tháng này';
      case 'quarter': return '3 tháng';
      case 'year': return 'Năm nay';
      default: return 'Tuần này';
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('vi-VN', {
      day: '2-digit',
      month: '2-digit'
    });
  };

  const calculateWeightTrend = () => {
    if (weightData.length < 2) return { trend: 0, percentage: 0 };
    
    const latest = weightData[weightData.length - 1];
    const earliest = weightData[0];
    const change = latest.weight - earliest.weight;
    const percentage = ((change / earliest.weight) * 100);
    
    return { trend: change, percentage };
  };

  const getNutritionProgress = (current, target) => {
    if (!target) return 0;
    return Math.min((current / target) * 100, 100);
  };

  const exportData = () => {
    const data = {
      timeRange: getTimeRangeLabel(),
      nutritionData,
      weightData,
      mealStats,
      topFoods,
      exportDate: new Date().toISOString()
    };

    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `diet-report-${timeRange}-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const weightTrend = calculateWeightTrend();

  const getWeeklyBodyReport = () => {
    if (weightData.length < 2) return null;
    const sorted = [...weightData].sort((a, b) => new Date(a.date) - new Date(b.date));
    const last7 = sorted.slice(-7);
    if (last7.length < 2) return null;
    const start = last7[0];
    const end = last7[last7.length - 1];
    const weightChange = end.weight - start.weight;
    const weightChangePercent = (weightChange / start.weight) * 100;
    const getBMI = (m) => m.height ? m.weight / Math.pow(m.height/100, 2) : null;
    const bmiStart = getBMI(start);
    const bmiEnd = getBMI(end);
    const bmiCategory = (bmi) => {
      if (!bmi) return '';
      if (bmi < 18.5) return 'Thiếu cân';
      if (bmi < 25) return 'Bình thường';
      if (bmi < 30) return 'Thừa cân';
      return 'Béo phì';
    };
    let review = '';
    let suggestion = '';
    if (weightChange < -0.3) {
      review = 'Bạn đã giảm cân tuần này!';
      suggestion = 'Tiếp tục duy trì chế độ hiện tại. Nếu cảm thấy mệt mỏi, hãy tăng nhẹ lượng calories hoặc giảm cường độ tập luyện.';
      if (weightChange < -1) suggestion += ' Lưu ý: Giảm cân quá nhanh có thể ảnh hưởng sức khỏe.';
    } else if (weightChange > 0.3) {
      review = 'Cân nặng của bạn tăng lên tuần này.';
      suggestion = 'Nếu mục tiêu là giảm cân, hãy xem lại lượng calories nạp vào hoặc tăng vận động. Nếu muốn tăng cân, bạn đang đi đúng hướng!';
    } else {
      review = 'Cân nặng của bạn khá ổn định.';
      suggestion = 'Tiếp tục duy trì chế độ hiện tại.';
    }
    let bmiWarn = '';
    if (bmiEnd && bmiEnd >= 30) bmiWarn = '⚠️ BMI của bạn ở mức béo phì, nên tham khảo ý kiến chuyên gia.';
    if (bmiEnd && bmiEnd < 18.5) bmiWarn = '⚠️ BMI của bạn ở mức thiếu cân, nên chú ý chế độ ăn uống.';
    let note = '• Đảm bảo đo cân nặng đều đặn, đúng cách.\n• Theo dõi thêm các chỉ số khác như body fat, muscle mass nếu có.\n• Đặt mục tiêu mới nếu đã đạt mục tiêu cũ.';
    return {
      startWeight: start.weight,
      endWeight: end.weight,
      weightChange,
      weightChangePercent,
      bmiStart,
      bmiEnd,
      bmiCategoryStart: bmiCategory(bmiStart),
      bmiCategoryEnd: bmiCategory(bmiEnd),
      review,
      suggestion,
      bmiWarn,
      note
    };
  };

  const weeklyBodyReport = getWeeklyBodyReport();

  return (
    <div className="space-y-6">
      {weeklyBodyReport && (
        <div className="card bg-blue-50 border-blue-200 mb-4">
          <h2 className="text-xl font-bold mb-2 text-blue-800">Báo cáo chỉ số cơ thể tuần này</h2>
          <div className="mb-2">
            <span className="font-semibold">Cân nặng:</span> {weeklyBodyReport.startWeight.toFixed(1)}kg → {weeklyBodyReport.endWeight.toFixed(1)}kg ({weeklyBodyReport.weightChange > 0 ? '+' : ''}{weeklyBodyReport.weightChange.toFixed(1)}kg, {weeklyBodyReport.weightChangePercent.toFixed(1)}%)
          </div>
          <div className="mb-2">
            <span className="font-semibold">BMI:</span> {weeklyBodyReport.bmiStart ? weeklyBodyReport.bmiStart.toFixed(1) : 'N/A'} ({weeklyBodyReport.bmiCategoryStart}) → {weeklyBodyReport.bmiEnd ? weeklyBodyReport.bmiEnd.toFixed(1) : 'N/A'} ({weeklyBodyReport.bmiCategoryEnd})
          </div>
          <div className="mb-2">
            <span className="font-semibold">Đánh giá:</span> {weeklyBodyReport.review}
          </div>
          {weeklyBodyReport.bmiWarn && <div className="mb-2 text-red-600 font-semibold">{weeklyBodyReport.bmiWarn}</div>}
          <div className="mb-2">
            <span className="font-semibold">Gợi ý cho tuần tiếp theo:</span> {weeklyBodyReport.suggestion}
          </div>
          <div className="text-xs text-gray-600 whitespace-pre-line">{weeklyBodyReport.note}</div>
        </div>
      )}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Báo cáo & Thống kê</h1>
          <p className="text-gray-600">Phân tích và theo dõi tiến độ dinh dưỡng</p>
        </div>
        <div className="flex gap-2">
          <select
            value={timeRange}
            onChange={(e) => setTimeRange(e.target.value)}
            className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="week">Tuần này</option>
            <option value="month">Tháng này</option>
            <option value="quarter">3 tháng</option>
            <option value="year">Năm nay</option>
          </select>
          <button
            onClick={exportData}
            className="btn-secondary flex items-center gap-2"
          >
            <Download className="w-4 h-4" />
            Xuất báo cáo
          </button>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Đang tải dữ liệu...</p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="card text-center">
              <div className="flex items-center justify-center mb-2">
                <Target className="w-6 h-6 text-blue-600" />
              </div>
              <div className="text-2xl font-bold text-blue-600">
                {nutritionData.averageCalories ? Math.round(nutritionData.averageCalories) : 0}
              </div>
              <div className="text-sm text-gray-600">Calories TB/ngày</div>
              {user?.nutritionTargets?.calories && (
                <div className="text-xs text-gray-500 mt-1">
                  {Math.round((nutritionData.averageCalories / user.nutritionTargets.calories) * 100)}% mục tiêu
                </div>
              )}
            </div>

            <div className="card text-center">
              <div className="flex items-center justify-center mb-2">
                <TrendingUp className="w-6 h-6 text-green-600" />
              </div>
              <div className={`text-2xl font-bold ${weightTrend.trend > 0 ? 'text-red-600' : weightTrend.trend < 0 ? 'text-green-600' : 'text-gray-600'}`}>
                {weightTrend.trend > 0 ? '+' : ''}{weightTrend.trend.toFixed(1)} kg
              </div>
              <div className="text-sm text-gray-600">Thay đổi cân nặng</div>
              <div className="text-xs text-gray-500 mt-1">
                {weightTrend.percentage.toFixed(1)}%
              </div>
            </div>

            <div className="card text-center">
              <div className="flex items-center justify-center mb-2">
                <Calendar className="w-6 h-6 text-purple-600" />
              </div>
              <div className="text-2xl font-bold text-purple-600">
                {mealStats.totalMeals || 0}
              </div>
              <div className="text-sm text-gray-600">Tổng bữa ăn</div>
              <div className="text-xs text-gray-500 mt-1">
                {getTimeRangeLabel()}
              </div>
            </div>

            <div className="card text-center">
              <div className="flex items-center justify-center mb-2">
                <BarChart3 className="w-6 h-6 text-orange-600" />
              </div>
              <div className="text-2xl font-bold text-orange-600">
                {mealStats.averageMealsPerDay ? mealStats.averageMealsPerDay.toFixed(1) : 0}
              </div>
              <div className="text-sm text-gray-600">Bữa ăn TB/ngày</div>
            </div>
          </div>

          {user?.nutritionTargets && (
            <div className="card">
              <h3 className="text-lg font-semibold mb-4">Tiến độ dinh dưỡng {getTimeRangeLabel()}</h3>
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span>Calories</span>
                    <span>{Math.round(nutritionData.averageCalories || 0)} / {user.nutritionTargets.calories}</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-blue-600 h-2 rounded-full" 
                      style={{ width: `${getNutritionProgress(nutritionData.averageCalories, user.nutritionTargets.calories)}%` }}
                    ></div>
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span>Protein</span>
                    <span>{Math.round(nutritionData.averageProtein || 0)}g / {user.nutritionTargets.protein}g</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-green-600 h-2 rounded-full" 
                      style={{ width: `${getNutritionProgress(nutritionData.averageProtein, user.nutritionTargets.protein)}%` }}
                    ></div>
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span>Carbs</span>
                    <span>{Math.round(nutritionData.averageCarbs || 0)}g / {user.nutritionTargets.carbs}g</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-yellow-600 h-2 rounded-full" 
                      style={{ width: `${getNutritionProgress(nutritionData.averageCarbs, user.nutritionTargets.carbs)}%` }}
                    ></div>
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span>Fat</span>
                    <span>{Math.round(nutritionData.averageFat || 0)}g / {user.nutritionTargets.fat}g</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-red-600 h-2 rounded-full" 
                      style={{ width: `${getNutritionProgress(nutritionData.averageFat, user.nutritionTargets.fat)}%` }}
                    ></div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {weightData.length > 0 && (
            <div className="card">
              <h3 className="text-lg font-semibold mb-4">Xu hướng cân nặng</h3>
              <div className="h-64 bg-gray-50 rounded-lg p-4 flex items-end justify-between">
                {weightData.slice(-10).map((metric, index) => {
                  const maxWeight = Math.max(...weightData.map(m => m.weight));
                  const minWeight = Math.min(...weightData.map(m => m.weight));
                  const range = maxWeight - minWeight;
                  const height = range > 0 ? ((metric.weight - minWeight) / range) * 100 : 50;
                  
                  return (
                    <div key={metric._id} className="flex flex-col items-center">
                      <div className="bg-blue-500 w-6 rounded-t-sm" style={{ height: `${height}%` }}></div>
                      <div className="text-xs text-gray-500 mt-2 transform -rotate-45 origin-left">
                        {formatDate(metric.date)}
                      </div>
                    </div>
                  );
                })}
              </div>
              <div className="flex justify-between text-sm text-gray-600 mt-2">
                <span>Min: {Math.min(...weightData.map(m => m.weight)).toFixed(1)}kg</span>
                <span>Max: {Math.max(...weightData.map(m => m.weight)).toFixed(1)}kg</span>
              </div>
            </div>
          )}

          {topFoods.length > 0 && (
            <div className="card">
              <h3 className="text-lg font-semibold mb-4">Thực phẩm được ăn nhiều nhất</h3>
              <div className="space-y-3">
                {topFoods.slice(0, 5).map((food, index) => (
                  <div key={food._id} className="flex items-center justify-between p-3 border border-gray-200 rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 font-bold text-sm">
                        {index + 1}
                      </div>
                      <div>
                        <div className="font-medium">{food.name}</div>
                        <div className="text-sm text-gray-600">
                          {food.totalCalories} cal • {food.count} lần
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-medium">{food.totalQuantity}g</div>
                      <div className="text-sm text-gray-600">Tổng lượng</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {mealStats.mealTypeDistribution && (
            <div className="card">
              <h3 className="text-lg font-semibold mb-4">Phân bố loại bữa ăn</h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {Object.entries(mealStats.mealTypeDistribution).map(([type, count]) => (
                  <div key={type} className="text-center p-4 border border-gray-200 rounded-lg">
                    <div className="text-2xl font-bold text-blue-600">{count}</div>
                    <div className="text-sm text-gray-600 capitalize">
                      {type === 'breakfast' ? 'Bữa sáng' :
                       type === 'lunch' ? 'Bữa trưa' :
                       type === 'dinner' ? 'Bữa tối' : 'Bữa phụ'}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {nutritionData.dailyData && nutritionData.dailyData.length > 0 && (
            <div className="card">
              <h3 className="text-lg font-semibold mb-4">Calories theo ngày</h3>
              <div className="h-64 bg-gray-50 rounded-lg p-4 flex items-end justify-between">
                {nutritionData.dailyData.map((day, index) => {
                  const maxCalories = Math.max(...nutritionData.dailyData.map(d => d.calories));
                  const height = maxCalories > 0 ? (day.calories / maxCalories) * 100 : 0;
                  
                  return (
                    <div key={index} className="flex flex-col items-center">
                      <div className="bg-green-500 w-8 rounded-t-sm" style={{ height: `${height}%` }}></div>
                      <div className="text-xs text-gray-500 mt-2 transform -rotate-45 origin-left">
                        {formatDate(day.date)}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default Reports; 