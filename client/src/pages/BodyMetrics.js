import React, { useState, useEffect, useCallback } from 'react';
import { Activity, Plus, TrendingUp, TrendingDown, Target, Scale } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { useAuth } from '../contexts/AuthContext';

const BodyMetrics = () => {
  const { user } = useAuth();
  const [metrics, setMetrics] = useState([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [newMetric, setNewMetric] = useState({
    date: new Date().toISOString().split('T')[0],
    weight: '',
    height: user?.height || '',
    bodyFat: '',
    muscleMass: '',
    waist: '',
    chest: '',
    arms: '',
    thighs: '',
    notes: ''
  });

  const [currentStats, setCurrentStats] = useState({
    bmi: 0,
    bmiCategory: '',
    weightChange: 0,
    weightChangePercent: 0,
    weeklyAverage: 0
  });

  const calculateCurrentStats = useCallback(() => {
    if (metrics.length === 0) return;

    const latest = metrics[0];
    const previous = metrics[1];
    
    const heightInMeters = (user?.height || latest.height) / 100;
    const bmi = latest.weight / (heightInMeters * heightInMeters);
    
    let bmiCategory = '';
    if (bmi < 18.5) bmiCategory = 'Thiếu cân';
    else if (bmi < 25) bmiCategory = 'Bình thường';
    else if (bmi < 30) bmiCategory = 'Thừa cân';
    else bmiCategory = 'Béo phì';

    const weightChange = previous ? latest.weight - previous.weight : 0;
    const weightChangePercent = previous ? ((weightChange / previous.weight) * 100) : 0;

    const lastWeek = metrics.slice(0, 7);
    const weeklyAverage = lastWeek.length > 0 
      ? lastWeek.reduce((sum, m) => sum + m.weight, 0) / lastWeek.length 
      : latest.weight;

    setCurrentStats({
      bmi,
      bmiCategory,
      weightChange,
      weightChangePercent,
      weeklyAverage
    });
  }, [metrics, user]);

  const fetchMetrics = useCallback(async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/body-metrics', {
        headers: {
          'x-auth-token': localStorage.getItem('token')
        }
      });
      const data = await response.json();
      setMetrics(data.sort((a, b) => new Date(b.date) - new Date(a.date)));
    } catch (error) {
      console.error('Error fetching metrics:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMetrics();
  }, [fetchMetrics]);

  useEffect(() => {
    if (metrics.length > 0) {
      calculateCurrentStats();
    }
  }, [metrics, calculateCurrentStats]);

  const handleInputChange = (field, value) => {
    setNewMetric(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const saveMetric = async () => {
    try {
      const response = await fetch('/api/body-metrics', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-auth-token': localStorage.getItem('token')
        },
        body: JSON.stringify(newMetric)
      });

      if (response.ok) {
        setShowAddModal(false);
        setNewMetric({
          date: new Date().toISOString().split('T')[0],
          weight: '',
          height: user?.height || '',
          bodyFat: '',
          muscleMass: '',
          waist: '',
          chest: '',
          arms: '',
          thighs: '',
          notes: ''
        });
        fetchMetrics();
      }
    } catch (error) {
      console.error('Error saving metric:', error);
    }
  };

  const deleteMetric = async (metricId) => {
    try {
      const response = await fetch(`/api/body-metrics/${metricId}`, {
        method: 'DELETE',
        headers: {
          'x-auth-token': localStorage.getItem('token')
        }
      });

      if (response.ok) {
        fetchMetrics();
      }
    } catch (error) {
      console.error('Error deleting metric:', error);
    }
  };

  const getBMIColor = (bmi) => {
    if (bmi < 18.5) return 'text-blue-600';
    if (bmi < 25) return 'text-green-600';
    if (bmi < 30) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getWeightChangeColor = (change) => {
    if (change > 0) return 'text-red-600';
    if (change < 0) return 'text-green-600';
    return 'text-gray-600';
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  };

  const getWeightHistoryEvery3Days = () => {
    if (metrics.length === 0) return [];
    const sorted = [...metrics].sort((a, b) => new Date(a.date) - new Date(b.date));
    const result = [];
    let lastDate = null;
    for (let i = 0; i < sorted.length; i++) {
      const m = sorted[i];
      if (!lastDate || (new Date(m.date) - lastDate) >= 3 * 24 * 60 * 60 * 1000) {
        result.push({
          date: formatDate(m.date),
          weight: m.weight
        });
        lastDate = new Date(m.date);
      }
    }
    if (result.length === 0 || result[result.length-1].date !== formatDate(sorted[sorted.length-1].date)) {
      result.push({
        date: formatDate(sorted[sorted.length-1].date),
        weight: sorted[sorted.length-1].weight
      });
    }
    return result;
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Chỉ số cơ thể</h1>
          <p className="text-gray-600">Theo dõi và phân tích các chỉ số cơ thể</p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="btn-primary flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          Thêm chỉ số
        </button>
      </div>

      {metrics.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="card text-center">
            <div className="flex items-center justify-center mb-2">
              <Scale className="w-6 h-6 text-blue-600" />
            </div>
            <div className="text-2xl font-bold text-blue-600">
              {metrics[0]?.weight?.toFixed(1)} kg
            </div>
            <div className="text-sm text-gray-600">Cân nặng hiện tại</div>
            {currentStats.weightChange !== 0 && (
              <div className={`text-xs mt-1 flex items-center justify-center gap-1 ${
                getWeightChangeColor(currentStats.weightChange)
              }`}>
                {currentStats.weightChange > 0 ? (
                  <TrendingUp className="w-3 h-3" />
                ) : (
                  <TrendingDown className="w-3 h-3" />
                )}
                {Math.abs(currentStats.weightChange).toFixed(1)} kg
                ({Math.abs(currentStats.weightChangePercent).toFixed(1)}%)
              </div>
            )}
          </div>

          <div className="card text-center">
            <div className="flex items-center justify-center mb-2">
              <Target className="w-6 h-6 text-green-600" />
            </div>
            <div className={`text-2xl font-bold ${getBMIColor(currentStats.bmi)}`}>
              {currentStats.bmi.toFixed(1)}
            </div>
            <div className="text-sm text-gray-600">BMI</div>
            <div className="text-xs text-gray-500 mt-1">
              {currentStats.bmiCategory}
            </div>
          </div>

          <div className="card text-center">
            <div className="flex items-center justify-center mb-2">
              <Activity className="w-6 h-6 text-purple-600" />
            </div>
            <div className="text-2xl font-bold text-purple-600">
              {currentStats.weeklyAverage.toFixed(1)} kg
            </div>
            <div className="text-sm text-gray-600">Trung bình tuần</div>
          </div>

          <div className="card text-center">
            <div className="flex items-center justify-center mb-2">
              <TrendingUp className="w-6 h-6 text-orange-600" />
            </div>
            <div className="text-2xl font-bold text-orange-600">
              {metrics.length}
            </div>
            <div className="text-sm text-gray-600">Số lần đo</div>
          </div>
        </div>
      )}

      {metrics.length > 0 && (
        <div className="card mb-6">
          <h3 className="text-lg font-semibold mb-4">Biểu đồ thay đổi cân nặng (3 ngày/lần)</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={getWeightHistoryEvery3Days()} margin={{ top: 20, right: 30, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" angle={-45} textAnchor="end" height={60} />
                <YAxis domain={['auto', 'auto']} unit=" kg" />
                <Tooltip />
                <Line type="monotone" dataKey="weight" stroke="#2563eb" strokeWidth={3} dot={{ r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {metrics.length > 0 && (
        <div className="card">
          <h3 className="text-lg font-semibold mb-4">Biểu đồ BMI</h3>
          <div className="h-64 bg-gray-50 rounded-lg p-4 flex items-end justify-between">
            {metrics.slice(0, 10).reverse().map((metric, index) => {
              const heightInMeters = (user?.height || metric.height) / 100;
              const bmi = metric.weight / (heightInMeters * heightInMeters);
              const maxBMI = 40;
              const height = (bmi / maxBMI) * 100;
              
              return (
                <div key={metric._id} className="flex flex-col items-center">
                  <div 
                    className={`w-8 rounded-t-sm ${
                      bmi < 18.5 ? 'bg-blue-500' :
                      bmi < 25 ? 'bg-green-500' :
                      bmi < 30 ? 'bg-yellow-500' : 'bg-red-500'
                    }`}
                    style={{ height: `${height}%` }}
                  ></div>
                  <div className="text-xs text-gray-500 mt-2 transform -rotate-45 origin-left">
                    {formatDate(metric.date)}
                  </div>
                </div>
              );
            })}
          </div>
          <div className="flex justify-center gap-4 mt-4 text-xs">
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 bg-blue-500 rounded"></div>
              <span>Thiếu cân</span>
            </div>
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 bg-green-500 rounded"></div>
              <span>Bình thường</span>
            </div>
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 bg-yellow-500 rounded"></div>
              <span>Thừa cân</span>
            </div>
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 bg-red-500 rounded"></div>
              <span>Béo phì</span>
            </div>
          </div>
        </div>
      )}

      <div className="card">
        <h3 className="text-lg font-semibold mb-4">Lịch sử đo</h3>
        {loading ? (
          <div className="text-center py-8">Đang tải...</div>
        ) : metrics.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            Chưa có dữ liệu đo nào
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3 px-4 font-medium">Ngày</th>
                  <th className="text-left py-3 px-4 font-medium">Cân nặng</th>
                  <th className="text-left py-3 px-4 font-medium">BMI</th>
                  <th className="text-left py-3 px-4 font-medium">Mỡ cơ thể</th>
                  <th className="text-left py-3 px-4 font-medium">Cơ bắp</th>
                  <th className="text-left py-3 px-4 font-medium">Vòng eo</th>
                  <th className="text-left py-3 px-4 font-medium">Ghi chú</th>
                  <th className="text-left py-3 px-4 font-medium">Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {metrics.map((metric, index) => {
                  const heightInMeters = (user?.height || metric.height) / 100;
                  const bmi = metric.weight / (heightInMeters * heightInMeters);
                  
                  return (
                    <tr key={metric._id} className="border-b border-gray-100 hover:bg-gray-50">
                      <td className="py-3 px-4">{formatDate(metric.date)}</td>
                      <td className="py-3 px-4 font-medium">{metric.weight?.toFixed(1)} kg</td>
                      <td className="py-3 px-4">
                        <span className={`font-medium ${getBMIColor(bmi)}`}>
                          {bmi.toFixed(1)}
                        </span>
                      </td>
                      <td className="py-3 px-4">{metric.bodyFat ? `${metric.bodyFat}%` : '-'}</td>
                      <td className="py-3 px-4">{metric.muscleMass ? `${metric.muscleMass}kg` : '-'}</td>
                      <td className="py-3 px-4">{metric.waist ? `${metric.waist}cm` : '-'}</td>
                      <td className="py-3 px-4 text-sm text-gray-600 max-w-xs truncate">
                        {metric.notes || '-'}
                      </td>
                      <td className="py-3 px-4">
                        <button
                          onClick={() => deleteMetric(metric._id)}
                          className="text-red-500 hover:text-red-700 text-sm"
                        >
                          Xóa
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showAddModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4 max-h-[90vh] overflow-y-auto">
            <h3 className="text-lg font-semibold mb-4">Thêm chỉ số mới</h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Ngày đo
                </label>
                <input
                  type="date"
                  value={newMetric.date}
                  onChange={(e) => handleInputChange('date', e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Cân nặng (kg) *
                </label>
                <input
                  type="number"
                  step="0.1"
                  value={newMetric.weight}
                  onChange={(e) => handleInputChange('weight', e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="70.5"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Chiều cao (cm)
                </label>
                <input
                  type="number"
                  value={newMetric.height}
                  onChange={(e) => handleInputChange('height', e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="170"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Mỡ cơ thể (%)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    value={newMetric.bodyFat}
                    onChange={(e) => handleInputChange('bodyFat', e.target.value)}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="15.5"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Cơ bắp (kg)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    value={newMetric.muscleMass}
                    onChange={(e) => handleInputChange('muscleMass', e.target.value)}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="45.2"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Vòng eo (cm)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    value={newMetric.waist}
                    onChange={(e) => handleInputChange('waist', e.target.value)}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="80.5"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Vòng ngực (cm)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    value={newMetric.chest}
                    onChange={(e) => handleInputChange('chest', e.target.value)}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="95.0"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Vòng tay (cm)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    value={newMetric.arms}
                    onChange={(e) => handleInputChange('arms', e.target.value)}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="30.5"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Vòng đùi (cm)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    value={newMetric.thighs}
                    onChange={(e) => handleInputChange('thighs', e.target.value)}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="55.0"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Ghi chú
                </label>
                <textarea
                  value={newMetric.notes}
                  onChange={(e) => handleInputChange('notes', e.target.value)}
                  rows="3"
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Ghi chú về tình trạng cơ thể..."
                />
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setShowAddModal(false)}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
              >
                Hủy
              </button>
              <button
                onClick={saveMetric}
                disabled={!newMetric.weight}
                className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Lưu
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default BodyMetrics; 