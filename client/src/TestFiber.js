import React from 'react';

const TestFiber = () => {
  // Sample food data with fiber
  const sampleFood = {
    name: "Broccoli",
    calories: 34,
    protein: 2.8,
    carbs: 6.6,
    fat: 0.4,
    fiber: 2.6
  };

  const quantity = 100;

  return (
    <div style={{ padding: '20px', fontFamily: 'Arial, sans-serif' }}>
      <h2>🧪 Test Fiber Display</h2>
      
      <div style={{ border: '1px solid #ddd', padding: '15px', margin: '10px 0', borderRadius: '8px' }}>
        <h3>{sampleFood.name}</h3>
        <p><strong>Thông tin dinh dưỡng (per {quantity}g):</strong></p>
        <ul>
          <li>Calories: {(sampleFood.calories * quantity / 100).toFixed(1)}</li>
          <li>Protein: {(sampleFood.protein * quantity / 100).toFixed(1)}g</li>
          <li>Carbs: {(sampleFood.carbs * quantity / 100).toFixed(1)}g</li>
          <li>Fat: {(sampleFood.fat * quantity / 100).toFixed(1)}g</li>
          <li style={{ color: 'purple', fontWeight: 'bold' }}>
            🌾 Fiber: {(sampleFood.fiber * quantity / 100).toFixed(1)}g
          </li>
        </ul>
      </div>

      <div style={{ border: '1px solid #ddd', padding: '15px', margin: '10px 0', borderRadius: '8px' }}>
        <h3>Compact Display Test:</h3>
        <p style={{ fontSize: '14px', color: '#666' }}>
          {Math.round((sampleFood.calories * quantity) / 100)} cal • {' '}
          {Math.round((sampleFood.protein * quantity) / 100)}g protein • {' '}
          {Math.round((sampleFood.carbs * quantity) / 100)}g carbs • {' '}
          {Math.round((sampleFood.fat * quantity) / 100)}g fat • {' '}
          <span style={{ color: 'purple', fontWeight: 'bold' }}>
            {Math.round((sampleFood.fiber * quantity) / 100)}g fiber
          </span>
        </p>
      </div>

      <div style={{ backgroundColor: '#f0f0f0', padding: '10px', borderRadius: '5px' }}>
        <p><strong>✅ Nếu bạn thấy text màu tím "Fiber" ở trên, nghĩa là fiber display đang hoạt động!</strong></p>
        <p>Nếu không thấy, có thể là vấn đề với browser cache hoặc server.</p>
      </div>
    </div>
  );
};

export default TestFiber; 