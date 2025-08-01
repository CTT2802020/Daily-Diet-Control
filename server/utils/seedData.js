const mongoose = require('mongoose');
const Food = require('../models/Food');

const foodData = [
  // Rau củ
  {
    name: 'Broccoli',
    nameVietnamese: 'Bông cải xanh',
    category: 'vegetables',
    calories: 34, protein: 2.8, carbs: 6.6, fat: 0.4, fiber: 2.6, sugar: 1.7, sodium: 33,
    tags: ['rau', 'xanh', 'vitamin', 'chất xơ']
  },
  {
    name: 'Spinach',
    nameVietnamese: 'Rau bina',
    category: 'vegetables',
    calories: 23, protein: 2.9, carbs: 3.6, fat: 0.4, fiber: 2.2, sugar: 0.4, sodium: 79,
    tags: ['rau', 'xanh', 'sắt', 'vitamin']
  },
  {
    name: 'Carrot',
    nameVietnamese: 'Cà rốt',
    category: 'vegetables',
    calories: 41, protein: 0.9, carbs: 9.6, fat: 0.2, fiber: 2.8, sugar: 4.7, sodium: 69,
    tags: ['rau', 'củ', 'cam', 'vitamin A', 'beta carotene']
  },
  {
    name: 'Tomato',
    nameVietnamese: 'Cà chua',
    category: 'vegetables',
    calories: 18, protein: 0.9, carbs: 3.9, fat: 0.2, fiber: 1.2, sugar: 2.6, sodium: 5,
    tags: ['rau', 'quả', 'đỏ', 'lycopene', 'vitamin C']
  },
  {
    name: 'Cucumber',
    nameVietnamese: 'Dưa chuột',
    category: 'vegetables',
    calories: 15, protein: 0.7, carbs: 3.6, fat: 0.1, fiber: 0.5, sugar: 1.7, sodium: 2,
    tags: ['rau', 'quả', 'nước', 'vitamin K']
  },
  {
    name: 'Bell Pepper',
    nameVietnamese: 'Ớt chuông',
    category: 'vegetables',
    calories: 31, protein: 1, carbs: 6, fat: 0.3, fiber: 2.1, sugar: 4.2, sodium: 4,
    tags: ['rau', 'ớt', 'vitamin C', 'antioxidant']
  },
  {
    name: 'Onion',
    nameVietnamese: 'Hành tây',
    category: 'vegetables',
    calories: 40, protein: 1.1, carbs: 9.3, fat: 0.1, fiber: 1.7, sugar: 4.2, sodium: 4,
    tags: ['rau', 'củ', 'hành', 'vitamin C', 'quercetin']
  },
  {
    name: 'Garlic',
    nameVietnamese: 'Tỏi',
    category: 'vegetables',
    calories: 149, protein: 6.4, carbs: 33.1, fat: 0.5, fiber: 2.1, sugar: 1, sodium: 17,
    tags: ['gia vị', 'tỏi', 'allicin', 'kháng sinh tự nhiên']
  },
  {
    name: 'Cabbage',
    nameVietnamese: 'Bắp cải',
    category: 'vegetables',
    calories: 25, protein: 1.3, carbs: 5.8, fat: 0.1, fiber: 2.5, sugar: 3.2, sodium: 18,
    tags: ['rau', 'bắp cải', 'vitamin C', 'sulforaphane']
  },
  {
    name: 'Cauliflower',
    nameVietnamese: 'Súp lơ trắng',
    category: 'vegetables',
    calories: 25, protein: 1.9, carbs: 5, fat: 0.3, fiber: 2, sugar: 1.9, sodium: 30,
    tags: ['rau', 'súp lơ', 'vitamin C', 'chất xơ']
  },
  {
    name: 'Sweet Potato',
    nameVietnamese: 'Khoai lang',
    category: 'vegetables',
    calories: 86, protein: 1.6, carbs: 20.1, fat: 0.1, fiber: 3, sugar: 4.2, sodium: 55,
    tags: ['rau', 'củ', 'khoai', 'vitamin A', 'beta carotene']
  },
  {
    name: 'Pumpkin',
    nameVietnamese: 'Bí đỏ',
    category: 'vegetables',
    calories: 26, protein: 1, carbs: 6.5, fat: 0.1, fiber: 0.5, sugar: 2.8, sodium: 1,
    tags: ['rau', 'quả', 'bí', 'vitamin A', 'beta carotene']
  },
  {
    name: 'Mushroom',
    nameVietnamese: 'Nấm',
    category: 'vegetables',
    calories: 22, protein: 3.1, carbs: 3.3, fat: 0.3, fiber: 1, sugar: 2, sodium: 5,
    tags: ['rau', 'nấm', 'protein', 'vitamin D']
  },
  {
    name: 'Lettuce',
    nameVietnamese: 'Xà lách',
    category: 'vegetables',
    calories: 15, protein: 1.4, carbs: 2.9, fat: 0.2, fiber: 1.3, sugar: 0.8, sodium: 28,
    tags: ['rau', 'xà lách', 'vitamin K', 'folate']
  },
  {
    name: 'Kale',
    nameVietnamese: 'Cải xoăn',
    category: 'vegetables',
    calories: 35, protein: 2.9, carbs: 4.4, fat: 1.5, fiber: 4.1, sugar: 0.8, sodium: 53,
    tags: ['rau', 'cải', 'vitamin K', 'calcium']
  },
  {
    name: 'Morning Glory',
    nameVietnamese: 'Rau muống',
    category: 'vegetables',
    calories: 19, protein: 2.6, carbs: 3.1, fat: 0.2, fiber: 2.1, sugar: 0, sodium: 113,
    tags: ['rau', 'xanh', 'sắt', 'chất xơ']
  },
  {
    name: 'Watercress',
    nameVietnamese: 'Rau cải xoong',
    category: 'vegetables',
    calories: 11, protein: 2.3, carbs: 1.3, fat: 0.1, fiber: 0.5, sugar: 0.2, sodium: 41,
    tags: ['rau', 'xanh', 'vitamin K', 'canxi']
  },

  // Trái cây
  {
    name: 'Apple',
    nameVietnamese: 'Táo',
    category: 'fruits',
    calories: 52, protein: 0.3, carbs: 13.8, fat: 0.2, fiber: 2.4, sugar: 10.4, sodium: 1,
    tags: ['trái cây', 'táo', 'chất xơ', 'vitamin C']
  },
  {
    name: 'Banana',
    nameVietnamese: 'Chuối',
    category: 'fruits',
    calories: 89, protein: 1.1, carbs: 22.8, fat: 0.3, fiber: 2.6, sugar: 12.2, sodium: 1,
    tags: ['trái cây', 'chuối', 'kali', 'vitamin B6']
  },
  {
    name: 'Orange',
    nameVietnamese: 'Cam',
    category: 'fruits',
    calories: 47, protein: 0.9, carbs: 11.8, fat: 0.1, fiber: 2.4, sugar: 9.4, sodium: 0,
    tags: ['trái cây', 'cam', 'vitamin C', 'citrus']
  },
  {
    name: 'Strawberry',
    nameVietnamese: 'Dâu tây',
    category: 'fruits',
    calories: 32, protein: 0.7, carbs: 7.7, fat: 0.3, fiber: 2, sugar: 4.9, sodium: 1,
    tags: ['trái cây', 'dâu', 'vitamin C', 'antioxidant']
  },
  {
    name: 'Mango',
    nameVietnamese: 'Xoài',
    category: 'fruits',
    calories: 60, protein: 0.8, carbs: 15, fat: 0.4, fiber: 1.6, sugar: 13.7, sodium: 1,
    tags: ['trái cây', 'xoài', 'vitamin A', 'vitamin C']
  },
  {
    name: 'Pineapple',
    nameVietnamese: 'Dứa',
    category: 'fruits',
    calories: 50, protein: 0.5, carbs: 13.1, fat: 0.1, fiber: 1.4, sugar: 9.9, sodium: 1,
    tags: ['trái cây', 'dứa', 'bromelain', 'vitamin C']
  },
  {
    name: 'Watermelon',
    nameVietnamese: 'Dưa hấu',
    category: 'fruits',
    calories: 30, protein: 0.6, carbs: 7.6, fat: 0.2, fiber: 0.4, sugar: 6.2, sodium: 1,
    tags: ['trái cây', 'dưa', 'nước', 'lycopene']
  },
  {
    name: 'Grape',
    nameVietnamese: 'Nho',
    category: 'fruits',
    calories: 69, protein: 0.7, carbs: 18.1, fat: 0.2, fiber: 0.9, sugar: 15.5, sodium: 2,
    tags: ['trái cây', 'nho', 'resveratrol', 'antioxidant']
  },
  {
    name: 'Avocado',
    nameVietnamese: 'Bơ',
    category: 'fruits',
    calories: 160, protein: 2, carbs: 8.5, fat: 14.7, fiber: 6.7, sugar: 0.7, sodium: 7,
    tags: ['trái cây', 'bơ', 'chất béo tốt', 'vitamin E']
  },
  {
    name: 'Coconut',
    nameVietnamese: 'Dừa',
    category: 'fruits',
    calories: 354, protein: 3.3, carbs: 15.2, fat: 33.5, fiber: 9, sugar: 6.2, sodium: 20,
    tags: ['trái cây', 'dừa', 'chất béo', 'lauric acid']
  },
  {
    name: 'Dragon Fruit',
    nameVietnamese: 'Thanh long',
    category: 'fruits',
    calories: 60, protein: 1.2, carbs: 13, fat: 0.6, fiber: 2.9, sugar: 7.6, sodium: 60,
    tags: ['trái cây', 'thanh long', 'vitamin C', 'antioxidant']
  },
  {
    name: 'Lychee',
    nameVietnamese: 'Vải',
    category: 'fruits',
    calories: 66, protein: 0.8, carbs: 16.5, fat: 0.4, fiber: 1.3, sugar: 15.2, sodium: 1,
    tags: ['trái cây', 'vải', 'vitamin C', 'polyphenols']
  },
  {
    name: 'Guava',
    nameVietnamese: 'Ổi',
    category: 'fruits',
    calories: 68, protein: 2.6, carbs: 14.3, fat: 1, fiber: 5.4, sugar: 9, sodium: 2,
    tags: ['trái cây', 'ổi', 'vitamin C', 'chất xơ']
  },
  {
    name: 'Papaya',
    nameVietnamese: 'Đu đủ',
    category: 'fruits',
    calories: 43, protein: 0.5, carbs: 10.8, fat: 0.3, fiber: 1.7, sugar: 7.8, sodium: 8,
    tags: ['trái cây', 'đu đủ', 'vitamin C', 'papain']
  },
  {
    name: 'Jackfruit',
    nameVietnamese: 'Mít',
    category: 'fruits',
    calories: 95, protein: 1.7, carbs: 23.2, fat: 0.6, fiber: 1.5, sugar: 19.1, sodium: 2,
    tags: ['trái cây', 'mít', 'năng lượng', 'chất xơ']
  },

  // Ngũ cốc và tinh bột
  {
    name: 'Brown Rice',
    nameVietnamese: 'Gạo lứt (nấu chín)',
    category: 'grains',
    calories: 123, protein: 2.6, carbs: 25.6, fat: 1, fiber: 1.6, sugar: 0.2, sodium: 4,
    tags: ['gạo', 'ngũ cốc', 'chất xơ', 'vitamin B']
  },
  {
    name: 'White Rice',
    nameVietnamese: 'Gạo trắng (nấu chín)',
    category: 'grains',
    calories: 130, protein: 2.7, carbs: 28.2, fat: 0.3, fiber: 0.4, sugar: 0.1, sodium: 1,
    tags: ['gạo', 'ngũ cốc', 'tinh bột', 'năng lượng']
  },
  {
    name: 'Oatmeal',
    nameVietnamese: 'Yến mạch (nấu chín)',
    category: 'grains',
    calories: 71, protein: 2.5, carbs: 12, fat: 1.5, fiber: 1.7, sugar: 0, sodium: 1,
    tags: ['yến mạch', 'ngũ cốc', 'chất xơ', 'beta glucan']
  },
  {
    name: 'Whole Wheat Bread',
    nameVietnamese: 'Bánh mì nguyên cám',
    category: 'grains',
    calories: 265, protein: 13, carbs: 48, fat: 3.2, fiber: 7, sugar: 6, sodium: 491,
    tags: ['bánh mì', 'ngũ cốc', 'chất xơ', 'vitamin B']
  },
  {
    name: 'Quinoa',
    nameVietnamese: 'Hạt diêm mạch (nấu chín)',
    category: 'grains',
    calories: 120, protein: 4.1, carbs: 21.3, fat: 1.9, fiber: 2.8, sugar: 0.9, sodium: 7,
    tags: ['quinoa', 'ngũ cốc', 'protein', 'gluten free']
  },
  {
    name: 'Potato',
    nameVietnamese: 'Khoai tây',
    category: 'grains',
    calories: 77, protein: 2, carbs: 17.5, fat: 0.1, fiber: 2.2, sugar: 0.8, sodium: 6,
    tags: ['khoai', 'tinh bột', 'kali', 'vitamin C']
  },

  {
    name: 'Corn',
    nameVietnamese: 'Ngô (Bắp)',
    category: 'grains',
    calories: 86, protein: 3.2, carbs: 19, fat: 1.2, fiber: 2.7, sugar: 3.2, sodium: 15,
    tags: ['ngô', 'bắp', 'tinh bột', 'vitamin B', 'lutein']
  },
  
  // Protein
  {
    name: 'Chicken Breast',
    nameVietnamese: 'Ức gà (không da, không xương, nướng)',
    category: 'proteins',
    calories: 165, protein: 31, carbs: 0, fat: 3.6, fiber: 0, sugar: 0, sodium: 74,
    tags: ['gà', 'protein', 'thịt trắng', 'lean']
  },
  {
    name: 'Pork',
    nameVietnamese: 'Thịt lợn (thăn, nướng)',
    category: 'proteins',
    calories: 242, protein: 27, carbs: 0, fat: 14, fiber: 0, sugar: 0, sodium: 62,
    tags: ['lợn', 'heo', 'protein', 'thịt', 'vitamin B']
  },
  {
    name: 'Beef',
    nameVietnamese: 'Thịt bò (thăn, nướng)',
    category: 'proteins',
    calories: 250, protein: 26, carbs: 0, fat: 15, fiber: 0, sugar: 0, sodium: 72,
    tags: ['bò', 'protein', 'thịt đỏ', 'sắt']
  },
  {
    name: 'Salmon',
    nameVietnamese: 'Cá hồi (nướng)',
    category: 'proteins',
    calories: 208, protein: 20, carbs: 0, fat: 13, fiber: 0, sugar: 0, sodium: 59,
    tags: ['cá', 'protein', 'omega 3', 'fatty fish']
  },
  {
    name: 'Tuna',
    nameVietnamese: 'Cá ngừ (ngâm dầu, để ráo)',
    category: 'proteins',
    calories: 184, protein: 29, carbs: 0, fat: 8, fiber: 0, sugar: 0, sodium: 300,
    tags: ['cá', 'protein', 'omega 3', 'đóng hộp']
  },
  {
    name: 'Shrimp',
    nameVietnamese: 'Tôm (luộc)',
    category: 'proteins',
    calories: 99, protein: 24, carbs: 0.2, fat: 0.3, fiber: 0, sugar: 0, sodium: 111,
    tags: ['tôm', 'protein', 'hải sản', 'astaxanthin']
  },
  {
    name: 'Egg',
    nameVietnamese: 'Trứng (luộc)',
    category: 'proteins',
    calories: 155, protein: 13, carbs: 1.1, fat: 11, fiber: 0, sugar: 1.1, sodium: 124,
    tags: ['trứng', 'protein', 'cholesterol', 'vitamin D']
  },
  {
    name: 'Tofu',
    nameVietnamese: 'Đậu phụ',
    category: 'proteins',
    calories: 76, protein: 8, carbs: 1.9, fat: 4.8, fiber: 0.3, sugar: 0, sodium: 7,
    tags: ['đậu phụ', 'protein', 'thực vật', 'isoflavones']
  },
  {
    name: 'Black Bean',
    nameVietnamese: 'Đậu đen (nấu chín)',
    category: 'proteins',
    calories: 132, protein: 8.9, carbs: 24, fat: 0.5, fiber: 8.7, sugar: 0.3, sodium: 1,
    tags: ['đậu', 'protein', 'chất xơ', 'sắt']
  },
  {
    name: 'Almond',
    nameVietnamese: 'Hạnh nhân',
    category: 'proteins',
    calories: 579, protein: 21.2, carbs: 21.6, fat: 49.9, fiber: 12.5, sugar: 4.4, sodium: 1,
    tags: ['hạt', 'protein', 'chất béo', 'vitamin E']
  },

  // Sữa và các sản phẩm từ sữa
  {
    name: 'Milk',
    nameVietnamese: 'Sữa (tươi, nguyên kem)',
    category: 'dairy',
    calories: 61, protein: 3.2, carbs: 4.8, fat: 3.3, fiber: 0, sugar: 5.1, sodium: 43,
    tags: ['sữa', 'protein', 'calcium', 'vitamin D']
  },
  {
    name: 'Yogurt',
    nameVietnamese: 'Sữa chua ( Hy Lạp, nguyên kem)',
    category: 'dairy',
    calories: 97, protein: 9, carbs: 3.9, fat: 5, fiber: 0, sugar: 3.2, sodium: 35,
    tags: ['sữa chua', 'protein', 'probiotic', 'calcium']
  },
  {
    name: 'Cheese',
    nameVietnamese: 'Phô mai (Cheddar)',
    category: 'dairy',
    calories: 404, protein: 25, carbs: 1.3, fat: 33, fiber: 0, sugar: 0.5, sodium: 621,
    tags: ['phô mai', 'protein', 'calcium', 'chất béo']
  },

  // Dầu và chất béo
  {
    name: 'Olive Oil',
    nameVietnamese: 'Dầu ô liu',
    category: 'fats',
    calories: 884, protein: 0, carbs: 0, fat: 100, fiber: 0, sugar: 0, sodium: 2,
    tags: ['dầu', 'chất béo', 'omega 9', 'antioxidant']
  },
  {
    name: 'Butter',
    nameVietnamese: 'Bơ (động vật)',
    category: 'fats',
    calories: 717, protein: 0.9, carbs: 0.1, fat: 81, fiber: 0, sugar: 0.1, sodium: 643,
    tags: ['bơ', 'chất béo', 'vitamin A', 'vitamin D']
  },

  // Đồ uống
  {
    name: 'Coffee',
    nameVietnamese: 'Cà phê (đen, không đường)',
    category: 'beverages',
    calories: 1, protein: 0.1, carbs: 0, fat: 0, fiber: 0, sugar: 0, sodium: 2,
    tags: ['cà phê', 'caffeine', 'antioxidant', 'nước']
  },
  {
    name: 'Tea',
    nameVietnamese: 'Trà (xanh, không đường)',
    category: 'beverages',
    calories: 1, protein: 0.2, carbs: 0, fat: 0, fiber: 0, sugar: 0, sodium: 1,
    tags: ['trà', 'caffeine', 'antioxidant', 'nước']
  },
  {
    name: 'Orange Juice',
    nameVietnamese: 'Nước cam (tươi)',
    category: 'beverages',
    calories: 45, protein: 0.7, carbs: 10.4, fat: 0.2, fiber: 0.2, sugar: 8.4, sodium: 1,
    tags: ['nước cam', 'vitamin C', 'folate', 'nước']
  },

  // Món ăn Việt Nam
  {
    name: 'Pho Bo',
    nameVietnamese: 'Phở bò',
    category: 'other',
    calories: 450, protein: 25, carbs: 50, fat: 15, fiber: 2, sugar: 5, sodium: 1500,
    tags: ['phở', 'bò', 'món nước', 'việt nam', 'noodle', 'beef']
  },
  {
    name: 'Bun Bo Hue',
    nameVietnamese: 'Bún bò Huế',
    category: 'other',
    calories: 550, protein: 30, carbs: 60, fat: 20, fiber: 3, sugar: 7, sodium: 1800,
    tags: ['bún', 'bò', 'huế', 'món nước', 'việt nam', 'noodle', 'beef']
  },
  {
    name: 'Com Tam Suon Bi Cha',
    nameVietnamese: 'Cơm tấm sườn bì chả',
    category: 'other',
    calories: 650, protein: 30, carbs: 80, fat: 25, fiber: 4, sugar: 10, sodium: 1200,
    tags: ['cơm', 'tấm', 'sườn', 'việt nam', 'rice', 'pork']
  },
  {
    name: 'Banh Mi Thit',
    nameVietnamese: 'Bánh mì thịt',
    category: 'other',
    calories: 400, protein: 15, carbs: 55, fat: 15, fiber: 5, sugar: 8, sodium: 900,
    tags: ['bánh mì', 'thịt', 'việt nam', 'bread', 'pork']
  },
  {
    name: 'Goi Cuon',
    nameVietnamese: 'Gỏi cuốn',
    category: 'other',
    calories: 80, protein: 5, carbs: 10, fat: 2, fiber: 1, sugar: 2, sodium: 200,
    tags: ['gỏi cuốn', 'tôm', 'thịt', 'rau', 'việt nam', 'spring roll', 'shrimp', 'pork']
  },
  {
    name: 'Cha Gio',
    nameVietnamese: 'Chả giò (nem rán)',
    category: 'other',
    calories: 150, protein: 5, carbs: 12, fat: 9, fiber: 1, sugar: 1, sodium: 250,
    tags: ['chả giò', 'nem rán', 'thịt', 'việt nam', 'fried roll', 'pork']
  },
  {
    name: 'Banh Xeo',
    nameVietnamese: 'Bánh xèo',
    category: 'other',
    calories: 350, protein: 12, carbs: 40, fat: 18, fiber: 3, sugar: 5, sodium: 600,
    tags: ['bánh xèo', 'tôm', 'thịt', 'việt nam', 'pancake', 'shrimp', 'pork']
  },
  {
    name: 'Bun Cha',
    nameVietnamese: 'Bún chả',
    category: 'other',
    calories: 500, protein: 25, carbs: 60, fat: 18, fiber: 4, sugar: 15, sodium: 1300,
    tags: ['bún', 'chả', 'thịt', 'việt nam', 'noodle', 'pork']
  },
  {
    name: 'Canh Chua Ca',
    nameVietnamese: 'Canh chua cá',
    category: 'other',
    calories: 250, protein: 15, carbs: 20, fat: 10, fiber: 5, sugar: 12, sodium: 800,
    tags: ['canh chua', 'cá', 'rau', 'việt nam', 'soup', 'fish']
  },
  {
    name: 'Banh Cuon',
    nameVietnamese: 'Bánh cuốn',
    category: 'other',
    calories: 250, protein: 8, carbs: 45, fat: 4, fiber: 2, sugar: 2, sodium: 500,
    tags: ['bánh cuốn', 'thịt', 'việt nam', 'rice roll', 'pork']
  },
  {
    name: 'Thit Kho To',
    nameVietnamese: 'Thịt kho tộ',
    category: 'proteins',
    calories: 350, protein: 20, carbs: 10, fat: 25, fiber: 1, sugar: 8, sodium: 900,
    tags: ['thịt', 'kho', 'tộ', 'lợn', 'việt nam', 'pork']
  },
  {
    name: 'Ca Kho To',
    nameVietnamese: 'Cá kho tộ',
    category: 'proteins',
    calories: 300, protein: 25, carbs: 8, fat: 18, fiber: 1, sugar: 6, sodium: 1000,
    tags: ['cá', 'kho', 'tộ', 'việt nam', 'fish']
  },
  {
    name: 'Rau Muong Xao Toi',
    nameVietnamese: 'Rau muống xào tỏi',
    category: 'vegetables',
    calories: 120, protein: 3, carbs: 5, fat: 10, fiber: 3, sugar: 2, sodium: 400,
    tags: ['rau muống', 'xào', 'tỏi', 'việt nam', 'vegetable']
  },
  // Thêm các loại rau củ quả
  {
    name: 'Asparagus',
    nameVietnamese: 'Măng tây',
    category: 'vegetables',
    calories: 20, protein: 2.2, carbs: 3.9, fat: 0.1,
    fiber: 2.1, sugar: 1.9, sodium: 2
  },
  {
    name: 'Beetroot',
    nameVietnamese: 'Củ dền',
    category: 'vegetables',
    calories: 43, protein: 1.6, carbs: 10, fat: 0.2,
    fiber: 2.8, sugar: 6.8, sodium: 78
  },
  {
    name: 'Bok Choy',
    nameVietnamese: 'Cải thìa',
    category: 'vegetables',
    calories: 13, protein: 1.5, carbs: 2.2, fat: 0.2,
    fiber: 1, sugar: 1.2, sodium: 65
  },
  {
    name: 'Celery',
    nameVietnamese: 'Cần tây',
    category: 'vegetables',
    calories: 16, protein: 0.7, carbs: 3, fat: 0.2,
    fiber: 1.6, sugar: 1.8, sodium: 80
  },
  {
    name: 'Eggplant',
    nameVietnamese: 'Cà tím',
    category: 'vegetables',
    calories: 25, protein: 1, carbs: 6, fat: 0.2,
    fiber: 3.4, sugar: 3.5, sodium: 2
  },
  {
    name: 'Green Bean',
    nameVietnamese: 'Đậu que',
    category: 'vegetables',
    calories: 31, protein: 1.8, carbs: 7, fat: 0.1,
    fiber: 3.4, sugar: 3.3, sodium: 6
  },
  {
    name: 'Leek',
    nameVietnamese: 'Tỏi tây',
    category: 'vegetables',
    calories: 61, protein: 1.5, carbs: 14, fat: 0.3,
    fiber: 1.8, sugar: 3.9, sodium: 20
  },
  {
    name: 'Pea',
    nameVietnamese: 'Đậu Hà Lan',
    category: 'vegetables',
    calories: 81, protein: 5.4, carbs: 14, fat: 0.4,
    fiber: 5.1, sugar: 5.7, sodium: 5
  },
  {
    name: 'Radish',
    nameVietnamese: 'Củ cải',
    category: 'vegetables',
    calories: 16, protein: 0.7, carbs: 3.4, fat: 0.1,
    fiber: 1.6, sugar: 1.9, sodium: 39
  },
  {
    name: 'Zucchini',
    nameVietnamese: 'Bí ngòi',
    category: 'vegetables',
    calories: 17, protein: 1.2, carbs: 3.1, fat: 0.3,
    fiber: 1, sugar: 2.5, sodium: 8
  },
  {
    name: 'Apricot',
    nameVietnamese: 'Mơ',
    category: 'fruits',
    calories: 48, protein: 1.4, carbs: 11, fat: 0.4,
    fiber: 2, sugar: 9.2, sodium: 1
  },
  {
    name: 'Blueberry',
    nameVietnamese: 'Việt quất',
    category: 'fruits',
    calories: 57, protein: 0.7, carbs: 14, fat: 0.3,
    fiber: 2.4, sugar: 10, sodium: 1
  },
  {
    name: 'Cherry',
    nameVietnamese: 'Anh đào',
    category: 'fruits',
    calories: 50, protein: 1, carbs: 12, fat: 0.3,
    fiber: 1.6, sugar: 8, sodium: 0
  },
  {
    name: 'Kiwifruit',
    nameVietnamese: 'Kiwi',
    category: 'fruits',
    calories: 61, protein: 1.1, carbs: 15, fat: 0.5,
    fiber: 3, sugar: 9, sodium: 3
  },
  {
    name: 'Lemon',
    nameVietnamese: 'Chanh vàng',
    category: 'fruits',
    calories: 29, protein: 1.1, carbs: 9, fat: 0.3,
    fiber: 2.8, sugar: 2.5, sodium: 2
  },
  {
    name: 'Peach',
    nameVietnamese: 'Đào',
    category: 'fruits',
    calories: 39, protein: 0.9, carbs: 10, fat: 0.3,
    fiber: 1.5, sugar: 8.4, sodium: 0
  },
  {
    name: 'Pear',
    nameVietnamese: 'Lê',
    category: 'fruits',
    calories: 57, protein: 0.4, carbs: 15, fat: 0.1,
    fiber: 3.1, sugar: 10, sodium: 1
  },
  {
    name: 'Plum',
    nameVietnamese: 'Mận',
    category: 'fruits',
    calories: 46, protein: 0.7, carbs: 11, fat: 0.3,
    fiber: 1.4, sugar: 9.9, sodium: 0
  },
  {
    name: 'Pomegranate',
    nameVietnamese: 'Lựu',
    category: 'fruits',
    calories: 83, protein: 1.7, carbs: 19, fat: 1.2,
    fiber: 4, sugar: 14, sodium: 3
  },
  {
    name: 'Raspberry',
    nameVietnamese: 'Phúc bồn tử',
    category: 'fruits',
    calories: 52, protein: 1.2, carbs: 12, fat: 0.7,
    fiber: 6.5, sugar: 4.4, sodium: 1
  }
];

async function seedFoods() {
  try {
    if (mongoose.connection.readyState === 0) {
      await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/diet_control', {
        useNewUrlParser: true,
        useUnifiedTopology: true
      });
    }

    const delResult = await Food.deleteMany({});
    console.log(`Đã xóa ${delResult.deletedCount} món ăn cũ.`);

    const insertResult = await Food.insertMany(foodData);
    console.log(`Đã thêm ${insertResult.length} món ăn mới.`);
    console.log('Đã seed dữ liệu thực phẩm thành công!');
  } catch (error) {
    console.error('Lỗi khi seed dữ liệu:', error);
  }
}

module.exports = { foodData, seedFoods }; 