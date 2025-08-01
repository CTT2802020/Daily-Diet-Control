const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const Food = require('./models/Food');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5001;

// Middleware
app.use(cors());
app.use(express.json());

// Database connection
const connStr = process.env.MONGODB_URI || 'mongodb://localhost:27017/diet_control';
console.log('BACKEND: Kết nối MongoDB URI:', connStr);
mongoose.connect(connStr)
  .then(async () => {
    console.log('Connected to MongoDB');
    const count = await Food.countDocuments();
    console.log('BACKEND: Số lượng món ăn thực tế trong DB:', count);
  })
  .catch(err => console.error('MongoDB connection error:', err));

const db = mongoose.connection;
db.on('error', console.error.bind(console, 'MongoDB connection error:'));
db.once('open', () => {
  console.log('Connected to MongoDB');
});

// Routes
app.use('/api/users', require('./routes/users'));
app.use('/api/meals', require('./routes/meals'));
app.use('/api/nutrition', require('./routes/nutrition'));
app.use('/api/body-metrics', require('./routes/bodyMetrics'));
app.use('/api/meal-planner', require('./routes/mealPlanner'));
app.use('/api/meal-plans', require('./routes/mealPlans'));
app.use('/api/foods', require('./routes/foods'));

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Diet Control API is running' });
});

// Remove environment variables logging in production
if (process.env.NODE_ENV === 'development') {
  console.log('ENVIRONMENT VARIABLES:', {
    NODE_ENV: process.env.NODE_ENV,
    PORT: process.env.PORT,
    MONGODB_URI: process.env.MONGODB_URI ? '[CONFIGURED]' : '[NOT SET]',
    JWT_SECRET: process.env.JWT_SECRET ? '[CONFIGURED]' : '[NOT SET]'
  });
}

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
}); 