# Daily Diet Control - Ứng dụng Quản lý Dinh dưỡng

Ứng dụng web toàn diện để theo dõi và quản lý dinh dưỡng hàng ngày với các tính năng thông minh.

## 🚀 Tính năng chính

### ✅ Đã hoàn thành

#### 🔐 **Xác thực & Quản lý tài khoản**
- Đăng ký tài khoản mới
- Đăng nhập/Đăng xuất
- Cập nhật thông tin cá nhân
- Tính toán tự động BMI, BMR, TDEE

#### 📊 **Dashboard - Tổng quan**
- Thống kê dinh dưỡng hàng ngày
- Tiến độ so với mục tiêu
- Biểu đồ trung bình tuần
- Thông tin cơ bản người dùng

#### 🍽️ **MealTracker - Theo dõi bữa ăn**
- Thêm bữa ăn mới với tìm kiếm thực phẩm
- Chọn loại bữa ăn (sáng, trưa, tối, phụ)
- Nhập số lượng thực phẩm
- Xem tổng quan dinh dưỡng hàng ngày
- Xóa bữa ăn
- Chọn ngày để xem lịch sử

#### 🧮 **NutritionCalculator - Máy tính dinh dưỡng**
- Thêm nhiều thực phẩm vào danh sách tính toán
- Tính toán tổng dinh dưỡng real-time
- So sánh với mục tiêu dinh dưỡng
- Thanh progress bar hiển thị % so với mục tiêu
- Chỉnh sửa số lượng thực phẩm
- Xóa thực phẩm khỏi danh sách

#### 📏 **BodyMetrics - Chỉ số cơ thể**
- Thêm chỉ số mới (cân nặng, chiều cao, mỡ cơ thể, cơ bắp, vòng eo, ngực, tay, đùi)
- Tính toán BMI tự động và phân loại
- Thống kê hiện tại (cân nặng, BMI, thay đổi cân nặng, trung bình tuần)
- Biểu đồ BMI với màu sắc theo phân loại
- Lịch sử đo với bảng dữ liệu chi tiết
- Ghi chú cho mỗi lần đo

#### 📈 **Reports - Báo cáo & Thống kê**
- Chọn khoảng thời gian (tuần, tháng, 3 tháng, năm)
- Thống kê tổng quan (calories TB/ngày, thay đổi cân nặng, tổng bữa ăn)
- Tiến độ dinh dưỡng so với mục tiêu
- Biểu đồ xu hướng cân nặng
- Top thực phẩm được ăn nhiều nhất
- Phân bố loại bữa ăn
- Biểu đồ calories theo ngày
- Xuất báo cáo dữ liệu JSON

#### 👤 **Profile - Hồ sơ cá nhân**
- Xem và chỉnh sửa thông tin cá nhân
- Cập nhật mục tiêu dinh dưỡng
- Tính toán lại BMI, BMR, TDEE

### 🔄 Đang phát triển

#### 🍎 **Thư viện thực phẩm cá nhân**
- Thêm thực phẩm tùy chỉnh
- Quản lý thực phẩm yêu thích
- Phân loại thực phẩm

#### 📱 **Đồng bộ đa thiết bị**
- Đăng nhập trên nhiều thiết bị
- Đồng bộ dữ liệu real-time

#### 🔗 **Tích hợp API dinh dưỡng**
- Kết nối với cơ sở dữ liệu thực phẩm lớn
- Quét mã vạch sản phẩm

## 🛠️ Công nghệ sử dụng

### Frontend
- **React 18** - Framework UI
- **Tailwind CSS** - Styling
- **React Router** - Routing
- **Lucide React** - Icons
- **Context API** - State management

### Backend
- **Node.js** - Runtime
- **Express.js** - Web framework
- **MongoDB** - Database
- **Mongoose** - ODM
- **JWT** - Authentication
- **bcryptjs** - Password hashing

## 📦 Cài đặt

### Yêu cầu hệ thống
- Node.js 16+
- MongoDB 4.4+
- npm hoặc yarn

### Bước 1: Clone repository
```bash
git clone <repository-url>
cd Daily-diet-control
```

### Bước 2: Cài đặt dependencies
```bash
# Cài đặt dependencies cho cả frontend và backend
npm install

# Hoặc cài đặt riêng lẻ
cd server && npm install
cd ../client && npm install
```

### Bước 3: Cấu hình môi trường
```bash
# Tạo file .env trong thư mục server
cd server
cp .env.example .env
```

Chỉnh sửa file `.env`:
```env
PORT=5001
MONGODB_URI=mongodb://localhost:27017/diet-control
JWT_SECRET=your-secret-key-here
```

### Bước 4: Khởi động MongoDB
```bash
# macOS/Linux
mongod --dbpath /tmp/mongodb --port 27017

# Windows
mongod --dbpath C:\data\db
```

### Bước 5: Seed dữ liệu mẫu
```bash
cd server
npm run seed
```

### Bước 6: Khởi động ứng dụng
```bash
# Khởi động cả frontend và backend
npm run dev

# Hoặc khởi động riêng lẻ
# Terminal 1 - Backend
cd server && npm run dev

# Terminal 2 - Frontend  
cd client && npm start
```

## 🌐 Truy cập ứng dụng

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5001

## 📱 Hướng dẫn sử dụng

### 1. Đăng ký tài khoản
- Truy cập http://localhost:3000
- Click "Đăng ký" và điền thông tin cá nhân
- Hệ thống sẽ tự động tính toán BMI, BMR, TDEE

### 2. Cập nhật mục tiêu dinh dưỡng
- Vào trang "Hồ sơ"
- Chỉnh sửa mục tiêu calories, protein, carbs, fat
- Lưu thay đổi

### 3. Theo dõi bữa ăn
- Vào trang "Theo dõi bữa ăn"
- Click "Thêm bữa ăn"
- Chọn loại bữa ăn và tìm kiếm thực phẩm
- Nhập số lượng và lưu

### 4. Tính toán dinh dưỡng
- Vào trang "Máy tính dinh dưỡng"
- Thêm nhiều thực phẩm vào danh sách
- Xem tổng dinh dưỡng và so sánh với mục tiêu

### 5. Theo dõi chỉ số cơ thể
- Vào trang "Chỉ số cơ thể"
- Click "Thêm chỉ số"
- Nhập các thông số và lưu
- Xem biểu đồ BMI và xu hướng

### 6. Xem báo cáo
- Vào trang "Báo cáo & Thống kê"
- Chọn khoảng thời gian
- Xem các biểu đồ và thống kê
- Xuất báo cáo nếu cần

## 🔧 API Endpoints

### Authentication
- `POST /api/users/register` - Đăng ký
- `POST /api/users/login` - Đăng nhập
- `GET /api/users/profile` - Lấy thông tin profile
- `PUT /api/users/profile` - Cập nhật profile

### Meals
- `GET /api/meals` - Lấy danh sách bữa ăn
- `POST /api/meals` - Tạo bữa ăn mới
- `DELETE /api/meals/:id` - Xóa bữa ăn
- `GET /api/meals/weekly-summary` - Tổng kết dinh dưỡng
- `GET /api/meals/stats` - Thống kê bữa ăn
- `GET /api/meals/top-foods` - Top thực phẩm

### Nutrition
- `GET /api/nutrition/foods` - Lấy danh sách thực phẩm
- `POST /api/nutrition/calculate` - Tính toán dinh dưỡng

### Body Metrics
- `GET /api/body-metrics` - Lấy chỉ số cơ thể
- `POST /api/body-metrics` - Thêm chỉ số mới
- `DELETE /api/body-metrics/:id` - Xóa chỉ số

## 📊 Cấu trúc dữ liệu

### User Model
```javascript
{
  name: String,
  email: String,
  password: String,
  age: Number,
  gender: String,
  height: Number,
  weight: Number,
  activityLevel: String,
  bmi: Number,
  bmr: Number,
  tdee: Number,
  nutritionTargets: {
    calories: Number,
    protein: Number,
    carbs: Number,
    fat: Number
  }
}
```

### Meal Model
```javascript
{
  user: ObjectId,
  date: Date,
  mealType: String,
  items: [{
    food: ObjectId,
    amount: Number,
    calories: Number,
    protein: Number,
    carbs: Number,
    fat: Number,
    fiber: Number
  }],
  notes: String
}
```

### BodyMetric Model
```javascript
{
  user: ObjectId,
  date: Date,
  weight: Number,
  height: Number,
  bodyFat: Number,
  muscleMass: Number,
  waist: Number,
  chest: Number,
  arms: Number,
  thighs: Number,
  notes: String
}
```

## 🚀 Deployment

### Frontend (Vercel/Netlify)
```bash
cd client
npm run build
# Upload thư mục build lên hosting
```

### Backend (Heroku/Railway)
```bash
cd server
# Cấu hình environment variables
# Deploy lên platform
```

## 🤝 Đóng góp

1. Fork repository
2. Tạo feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to branch (`git push origin feature/AmazingFeature`)
5. Tạo Pull Request

## 📝 License

MIT License - xem file [LICENSE](LICENSE) để biết thêm chi tiết.

## 📞 Hỗ trợ

Nếu có vấn đề hoặc câu hỏi, vui lòng tạo issue trên GitHub hoặc liên hệ qua email.

---

**Daily Diet Control** - Giúp bạn kiểm soát dinh dưỡng một cách thông minh! 🥗 