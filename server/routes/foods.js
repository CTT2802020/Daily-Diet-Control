const router = require('express').Router();
const auth = require('../middleware/auth');
const rateLimit = require('express-rate-limit');
const { searchAndSave } = require('../services/usda');

// Limit: 20 imports per user per day
const importLimiter = rateLimit({
  windowMs: 24 * 60 * 60 * 1000,
  max: 20,
  keyGenerator: (req) => req.user ? req.user.id : req.ip,
  message: 'Bạn đã vượt quá số lần import thực phẩm trong ngày.'
});

router.post('/import', auth, importLimiter, async (req, res) => {
  try {
    const { query } = req.body;
    if (!query || query.trim() === '') {
      return res.status(400).json({ msg: 'Thiếu trường query' });
    }
    const food = await searchAndSave(query.trim());
    res.json(food);
  } catch (err) {
    console.error('USDA import error:', err.message);
    res.status(500).json({ msg: err.message || 'Lỗi server' });
  }
});

module.exports = router;