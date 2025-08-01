# 🧪 Hướng dẫn Test các chức năng mới

## 🚀 Trạng thái hiện tại
- ✅ Frontend: http://localhost:3000 (đang chạy)
- ✅ Backend: http://localhost:5001 (đang chạy)
- ✅ MongoDB: Đang chạy trên port 27017

## 📋 Danh sách test các chức năng

### 1. 🔐 Đăng ký/Đăng nhập
- [ ] Truy cập http://localhost:3000
- [ ] Click "Đăng ký" và tạo tài khoản mới
- [ ] Đăng nhập với tài khoản vừa tạo
- [ ] Kiểm tra chuyển hướng đến Dashboard

### 2. 🍽️ MealTracker - Theo dõi bữa ăn
- [ ] Vào trang "Theo dõi bữa ăn"
- [ ] Click "Thêm bữa ăn"
- [ ] Chọn loại bữa ăn (sáng, trưa, tối, phụ)
- [ ] Tìm kiếm thực phẩm (ví dụ: "gạo", "thịt", "rau")
- [ ] Nhập số lượng (gram)
- [ ] Lưu bữa ăn
- [ ] Kiểm tra hiển thị trong danh sách
- [ ] Test xóa bữa ăn
- [ ] Test chọn ngày khác

### 3. 🧮 NutritionCalculator - Máy tính dinh dưỡng
- [ ] Vào trang "Máy tính dinh dưỡng"
- [ ] Click "Thêm thực phẩm"
- [ ] Thêm nhiều thực phẩm khác nhau
- [ ] Kiểm tra tính toán tổng dinh dưỡng real-time
- [ ] Test chỉnh sửa số lượng
- [ ] Test xóa thực phẩm
- [ ] Kiểm tra so sánh với mục tiêu dinh dưỡng

### 4. 📏 BodyMetrics - Chỉ số cơ thể
- [ ] Vào trang "Chỉ số cơ thể"
- [ ] Click "Thêm chỉ số"
- [ ] Nhập các thông số:
  - Cân nặng (bắt buộc)
  - Chiều cao
  - Mỡ cơ thể (%)
  - Cơ bắp (kg)
  - Vòng eo, ngực, tay, đùi (cm)
  - Ghi chú
- [ ] Lưu và kiểm tra hiển thị
- [ ] Test thêm nhiều lần đo
- [ ] Kiểm tra biểu đồ BMI
- [ ] Test xóa chỉ số

### 5. 📈 Reports - Báo cáo & Thống kê
- [ ] Vào trang "Báo cáo & Thống kê"
- [ ] Test chọn khoảng thời gian khác nhau:
  - Tuần này
  - Tháng này
  - 3 tháng
  - Năm nay
- [ ] Kiểm tra thống kê tổng quan
- [ ] Kiểm tra tiến độ dinh dưỡng
- [ ] Kiểm tra biểu đồ xu hướng cân nặng
- [ ] Kiểm tra top thực phẩm
- [ ] Test xuất báo cáo JSON

### 6. 👤 Profile - Hồ sơ cá nhân
- [ ] Vào trang "Hồ sơ"
- [ ] Kiểm tra thông tin cá nhân
- [ ] Test cập nhật mục tiêu dinh dưỡng
- [ ] Kiểm tra tính toán lại BMI, BMR, TDEE

## 🐛 Các lỗi đã sửa

### ✅ Đã sửa
- [x] Lỗi import AuthContext → Sử dụng useAuth hook
- [x] Lỗi route conflict trong backend
- [x] Lỗi missing imports trong meals.js
- [x] Cập nhật cấu trúc dữ liệu cho API

### ⚠️ Cần lưu ý
- MongoDB warnings về deprecated options (không ảnh hưởng chức năng)
- React Router warnings (không ảnh hưởng chức năng)

## 🔧 API Endpoints đã test

### ✅ Hoạt động
- `GET /api/meals/stats` - Thống kê bữa ăn
- `GET /api/meals/weekly-summary` - Tổng kết dinh dưỡng
- `GET /api/meals/top-foods` - Top thực phẩm
- `GET /api/body-metrics` - Chỉ số cơ thể
- `GET /api/nutrition/foods` - Danh sách thực phẩm

### 🧪 Cần test
- `POST /api/meals` - Tạo bữa ăn mới
- `DELETE /api/meals/:id` - Xóa bữa ăn
- `POST /api/body-metrics` - Thêm chỉ số mới
- `DELETE /api/body-metrics/:id` - Xóa chỉ số

## 📱 Test trên thiết bị khác nhau

### Desktop
- [ ] Test responsive design
- [ ] Test sidebar navigation
- [ ] Test modal windows

### Mobile
- [ ] Test responsive design
- [ ] Test touch interactions
- [ ] Test form inputs

## 🎯 Kết quả mong đợi

Sau khi test xong, ứng dụng sẽ có:
- ✅ 4 chức năng chính hoạt động đầy đủ
- ✅ Giao diện responsive
- ✅ Tương tác mượt mà
- ✅ Dữ liệu được lưu trữ và hiển thị chính xác
- ✅ Báo cáo và thống kê chi tiết

## 🚨 Nếu gặp lỗi

1. **Frontend không load**: Kiểm tra terminal client
2. **Backend lỗi**: Kiểm tra terminal server
3. **Database lỗi**: Kiểm tra MongoDB connection
4. **API lỗi**: Kiểm tra network tab trong browser dev tools

## 📞 Hỗ trợ

Nếu gặp vấn đề, hãy:
1. Kiểm tra console browser
2. Kiểm tra terminal logs
3. Tạo issue với thông tin lỗi chi tiết 