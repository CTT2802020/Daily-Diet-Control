import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { format } from 'date-fns';
import { vi } from 'date-fns/locale';
import { 
  Target, 
  Flame, 
  Activity, 
  TrendingUp, 
  Calendar,
  Utensils,
  Scale,
  BarChart3
} from 'lucide-react';
import axios from 'axios';
import { toast } from 'react-hot-toast';

const Dashboard = () => {
  const { user } = useAuth();
  const [todaySummary, setTodaySummary] = useState(null);
  const [weeklyData, setWeeklyData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const today = format(new Date(), 'yyyy-MM-dd');
      
      const [todayRes, weeklyRes] = await Promise.all([
        axios.get(`/api/meals/daily-summary/${today}`),
        axios.get('/api/meals/weekly-summary')
      ]);

      setTodaySummary(todayRes.data);
      setWeeklyData(weeklyRes.data);

    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      toast.error('Không thể tải dữ liệu dashboard');
      // Set default values to prevent errors
      setTodaySummary({
        totals: {
          calories: 0,
          protein: 0,
          carbs: 0,
          fat: 0,
          fiber: 0,
          sugar: 0,
          sodium: 0
        },
        meals: {
          breakfast: [],
          lunch: [],
          dinner: [],
          snack: []
        }
      });
    } finally {
      setLoading(false);
    }
  };

  const getGoalLabel = (goal) => {
    switch (goal) {
      case 'lose_weight': return 'Giảm cân';
      case 'maintain_weight': return 'Duy trì cân nặng';
      case 'gain_muscle': return 'Tăng cơ';
      default: return goal;
    }
  };

  const getActivityLabel = (activity) => {
    switch (activity) {
      case 'sedentary': return 'Ít vận động';
      case 'lightly_active': return 'Vận động nhẹ';
      case 'moderately_active': return 'Vận động vừa';
      case 'very_active': return 'Vận động nhiều';
      case 'extremely_active': return 'Vận động rất nhiều';
      default: return activity;
    }
  };

  const getBMICategory = (bmi) => {
    if (bmi < 18.5) return { category: 'Thiếu cân', color: 'text-warning-600', bg: 'bg-warning-50' };
    if (bmi < 25) return { category: 'Bình thường', color: 'text-success-600', bg: 'bg-success-50' };
    if (bmi < 30) return { category: 'Thừa cân', color: 'text-warning-600', bg: 'bg-warning-50' };
    return { category: 'Béo phì', color: 'text-danger-600', bg: 'bg-danger-50' };
  };

  const bmiInfo = user?.bmi ? getBMICategory(user.bmi) : null;

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Welcome Illustration */}
      <div className="flex flex-col items-center animate-fade-in mb-2">
        <svg width="180" height="100" viewBox="0 0 180 100" fill="none" xmlns="http://www.w3.org/2000/svg">
          <ellipse cx="90" cy="90" rx="80" ry="10" fill="#bae6fd" fillOpacity="0.5"/>
          <circle cx="50" cy="50" r="30" fill="url(#dash1)"/>
          <circle cx="130" cy="40" r="22" fill="url(#dash2)"/>
          <rect x="80" y="20" width="20" height="40" rx="10" fill="#22c55e" fillOpacity="0.7"/>
          <rect x="110" y="60" width="12" height="24" rx="6" fill="#0ea5e9" fillOpacity="0.7"/>
          <rect x="40" y="70" width="16" height="16" rx="8" fill="#fbbf24" fillOpacity="0.7"/>
          <defs>
            <linearGradient id="dash1" x1="20" y1="20" x2="80" y2="80" gradientUnits="userSpaceOnUse">
              <stop stopColor="#0ea5e9"/>
              <stop offset="1" stopColor="#22c55e"/>
            </linearGradient>
            <linearGradient id="dash2" x1="108" y1="18" x2="152" y2="62" gradientUnits="userSpaceOnUse">
              <stop stopColor="#22c55e"/>
              <stop offset="1" stopColor="#0ea5e9"/>
            </linearGradient>
          </defs>
        </svg>
      </div>
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          Chào mừng trở lại, {user?.name}!
        </h1>
        <p className="text-gray-600">
          Hôm nay là {format(new Date(), 'EEEE, dd/MM/yyyy', { locale: vi })}
        </p>
      </div>

      {/* User Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="card">
          <div className="flex items-center">
            <div className="p-2 bg-primary-100 rounded-lg">
              <Target className="w-6 h-6 text-primary-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Mục tiêu</p>
              <p className="text-lg font-semibold text-gray-900">
                {getGoalLabel(user?.goal)}
              </p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="p-2 bg-success-100 rounded-lg">
              <Flame className="w-6 h-6 text-success-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Calories mục tiêu</p>
              <p className="text-lg font-semibold text-gray-900">
                {user?.targetCalories?.toLocaleString()} kcal
              </p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="p-2 bg-warning-100 rounded-lg">
              <Activity className="w-6 h-6 text-warning-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Hoạt động</p>
              <p className="text-lg font-semibold text-gray-900">
                {getActivityLabel(user?.activityLevel)}
              </p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="p-2 bg-info-100 rounded-lg">
              <Scale className="w-6 h-6 text-info-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">BMI</p>
              <p className="text-lg font-semibold text-gray-900">
                {user?.bmi?.toFixed(1) || 'N/A'}
              </p>
              {bmiInfo && (
                <p className={`text-xs ${bmiInfo.color}`}>
                  {bmiInfo.category}
                </p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Today's Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <div className="card">
            <div className="card-header">
              <h3 className="card-title flex items-center">
                <Calendar className="w-5 h-5 mr-2" />
                Tổng kết hôm nay
              </h3>
            </div>
            
            {todaySummary && todaySummary.totals ? (
              <div className="space-y-4">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="text-center">
                    <p className="text-2xl font-bold text-primary-600">
                      {todaySummary.totals.calories || 0}
                    </p>
                    <p className="text-sm text-gray-600">Calories</p>
                  </div>
                  <div className="text-center">
                    <p className="text-2xl font-bold text-success-600">
                      {todaySummary.totals.protein || 0}g
                    </p>
                    <p className="text-sm text-gray-600">Protein</p>
                  </div>
                  <div className="text-center">
                    <p className="text-2xl font-bold text-warning-600">
                      {todaySummary.totals.carbs || 0}g
                    </p>
                    <p className="text-sm text-gray-600">Carbs</p>
                  </div>
                  <div className="text-center">
                    <p className="text-2xl font-bold text-danger-600">
                      {todaySummary.totals.fat || 0}g
                    </p>
                    <p className="text-sm text-gray-600">Fat</p>
                  </div>
                </div>

                <div className="border-t pt-4">
                  <h4 className="font-medium text-gray-900 mb-3">Bữa ăn hôm nay</h4>
                  <div className="space-y-2">
                    {todaySummary.meals && Object.entries(todaySummary.meals).map(([mealType, meals]) => (
                      meals && meals.length > 0 && (
                        <div key={mealType} className="flex justify-between items-center">
                          <span className="text-sm font-medium text-gray-700 capitalize">
                            {mealType === 'breakfast' ? 'Bữa sáng' :
                             mealType === 'lunch' ? 'Bữa trưa' :
                             mealType === 'dinner' ? 'Bữa tối' : 'Bữa phụ'}
                          </span>
                          <span className="text-sm text-gray-600">
                            {meals.length} món • {meals.reduce((sum, meal) => sum + (meal.totalCalories || 0), 0)} kcal
                          </span>
                        </div>
                      )
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-center py-8">
                <Utensils className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600">Chưa có dữ liệu bữa ăn hôm nay</p>
              </div>
            )}
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h3 className="card-title flex items-center">
              <BarChart3 className="w-5 h-5 mr-2" />
              Macro targets
            </h3>
          </div>
          
          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span>Protein</span>
                <span>{todaySummary?.totals?.protein || 0}g / {user?.proteinTarget || 0}g</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-success-600 h-2 rounded-full"
                  style={{ width: `${Math.min((todaySummary?.totals?.protein || 0) / (user?.proteinTarget || 1) * 100, 100)}%` }}
                ></div>
              </div>
            </div>

            <div>
              <div className="flex justify-between text-sm mb-1">
                <span>Carbs</span>
                <span>{todaySummary?.totals?.carbs || 0}g / {user?.carbTarget || 0}g</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-warning-600 h-2 rounded-full"
                  style={{ width: `${Math.min((todaySummary?.totals?.carbs || 0) / (user?.carbTarget || 1) * 100, 100)}%` }}
                ></div>
              </div>
            </div>

            <div>
              <div className="flex justify-between text-sm mb-1">
                <span>Fat</span>
                <span>{todaySummary?.totals?.fat || 0}g / {user?.fatTarget || 0}g</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-danger-600 h-2 rounded-full"
                  style={{ width: `${Math.min((todaySummary?.totals?.fat || 0) / (user?.fatTarget || 1) * 100, 100)}%` }}
                ></div>
              </div>
            </div>

            <div>
              <div className="flex justify-between text-sm mb-1">
                <span>Calories</span>
                <span>{todaySummary?.totals?.calories || 0} / {user?.targetCalories || 0} kcal</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-primary-600 h-2 rounded-full"
                  style={{ width: `${Math.min((todaySummary?.totals?.calories || 0) / (user?.targetCalories || 1) * 100, 100)}%` }}
                ></div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Weekly Overview */}
      {weeklyData && weeklyData.weeklyAverages ? (
        <div className="card">
          <div className="card-header">
            <h3 className="card-title flex items-center">
              <TrendingUp className="w-5 h-5 mr-2" />
              Tổng quan tuần
            </h3>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="text-center">
              <p className="text-2xl font-bold text-primary-600">
                {Math.round(weeklyData.weeklyAverages.calories || 0)}
              </p>
              <p className="text-sm text-gray-600">Calories/ngày (TB)</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-success-600">
                {Math.round((weeklyData.weeklyAverages.protein || 0) * 10) / 10}
              </p>
              <p className="text-sm text-gray-600">Protein/ngày (TB)</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-warning-600">
                {Math.round((weeklyData.weeklyAverages.carbs || 0) * 10) / 10}
              </p>
              <p className="text-sm text-gray-600">Carbs/ngày (TB)</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-danger-600">
                {Math.round((weeklyData.weeklyAverages.fat || 0) * 10) / 10}
              </p>
              <p className="text-sm text-gray-600">Fat/ngày (TB)</p>
            </div>
          </div>
        </div>
      ) : (
        <div className="card">
          <div className="card-header">
            <h3 className="card-title flex items-center">
              <TrendingUp className="w-5 h-5 mr-2" />
              Tổng quan tuần
            </h3>
          </div>
          <div className="text-center py-8">
            <p className="text-gray-600">Chưa có dữ liệu tuần</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard; 