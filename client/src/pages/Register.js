import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { useAuth } from '../contexts/AuthContext';
import { toast } from 'react-hot-toast';
import { Eye, EyeOff, Lock, Mail, User, Calendar, Ruler, Scale, Target } from 'lucide-react';

const Register = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const { register: registerUser } = useAuth();
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors }
  } = useForm();

  const activityLevels = [
    { value: 'sedentary', label: 'Ít vận động (ngồi nhiều, ít tập thể dục)' },
    { value: 'lightly_active', label: 'Vận động nhẹ (1-3 lần/tuần)' },
    { value: 'moderately_active', label: 'Vận động vừa (3-5 lần/tuần)' },
    { value: 'very_active', label: 'Vận động nhiều (6-7 lần/tuần)' },
    { value: 'extremely_active', label: 'Vận động rất nhiều (lao động nặng, vận động viên)' }
  ];

  const goals = [
    { value: 'lose_weight', label: 'Giảm cân' },
    { value: 'maintain_weight', label: 'Duy trì cân nặng' },
    { value: 'gain_muscle', label: 'Tăng cơ' }
  ];

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      const result = await registerUser(data);
      if (result.success) {
        toast.success('Đăng ký thành công!');
        navigate('/dashboard');
      } else {
        toast.error(result.message);
      }
    } catch (error) {
      toast.error('Có lỗi xảy ra khi đăng ký');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-2xl mx-auto">
        <div className="flex flex-col items-center mb-4 animate-fade-in">
          <svg width="120" height="120" viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
            <circle cx="60" cy="60" r="60" fill="url(#paint0_linear)"/>
            <ellipse cx="60" cy="80" rx="32" ry="12" fill="#fff" fillOpacity="0.3"/>
            <path d="M60 30c-13 0-24 10.7-24 24 0 8.8 7.2 16 16 16h16c8.8 0 16-7.2 16-16 0-13.3-11-24-24-24z" fill="#fff" fillOpacity="0.7"/>
            <circle cx="60" cy="54" r="12" fill="#22c55e"/>
            <defs>
              <linearGradient id="paint0_linear" x1="0" y1="0" x2="120" y2="120" gradientUnits="userSpaceOnUse">
                <stop stopColor="#0ea5e9"/>
                <stop offset="1" stopColor="#22c55e"/>
              </linearGradient>
            </defs>
          </svg>
        </div>
        <div className="card shadow-2xl p-10 animate-fade-in-up">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-extrabold text-primary-700 drop-shadow">
              Đăng ký tài khoản mới
            </h2>
            <p className="mt-2 text-sm text-primary-500">
              Hoặc{' '}
              <Link
                to="/login"
                className="font-medium text-success-600 hover:text-success-500 transition-colors"
              >
                đăng nhập nếu đã có tài khoản
              </Link>
            </p>
          </div>

          <form className="space-y-6" onSubmit={handleSubmit(onSubmit)}>
            {/* Thông tin cơ bản */}
            <div className="card">
              <div className="card-header">
                <h3 className="card-title flex items-center">
                  <User className="w-5 h-5 mr-2" />
                  Thông tin cơ bản
                </h3>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="name" className="block text-sm font-medium text-gray-700">
                    Họ và tên
                  </label>
                  <input
                    id="name"
                    type="text"
                    {...register('name', { required: 'Họ tên là bắt buộc' })}
                    className="input mt-1 bg-white hover:bg-primary-50 focus:bg-primary-50"
                    placeholder="Nhập họ và tên"
                  />
                  {errors.name && (
                    <p className="mt-1 text-sm text-danger-600">{errors.name.message}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                    Email
                  </label>
                  <div className="mt-1 relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Mail className="h-5 w-5 text-gray-400" />
                    </div>
                    <input
                      id="email"
                      type="email"
                      {...register('email', {
                        required: 'Email là bắt buộc',
                        pattern: {
                          value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                          message: 'Email không hợp lệ'
                        }
                      })}
                      className="input pl-10 bg-white hover:bg-primary-50 focus:bg-primary-50"
                      placeholder="Nhập email"
                    />
                  </div>
                  {errors.email && (
                    <p className="mt-1 text-sm text-danger-600">{errors.email.message}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="password" className="block text-sm font-medium text-gray-700">
                    Mật khẩu
                  </label>
                  <div className="mt-1 relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Lock className="h-5 w-5 text-gray-400" />
                    </div>
                    <input
                      id="password"
                      type={showPassword ? 'text' : 'password'}
                      {...register('password', {
                        required: 'Mật khẩu là bắt buộc',
                        minLength: {
                          value: 6,
                          message: 'Mật khẩu phải có ít nhất 6 ký tự'
                        }
                      })}
                      className="input pl-10 pr-10 bg-white hover:bg-primary-50 focus:bg-primary-50"
                      placeholder="Nhập mật khẩu"
                    />
                    <button
                      type="button"
                      className="absolute inset-y-0 right-0 pr-3 flex items-center"
                      onClick={() => setShowPassword(!showPassword)}
                    >
                      {showPassword ? (
                        <EyeOff className="h-5 w-5 text-gray-400" />
                      ) : (
                        <Eye className="h-5 w-5 text-gray-400" />
                      )}
                    </button>
                  </div>
                  {errors.password && (
                    <p className="mt-1 text-sm text-danger-600">{errors.password.message}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="age" className="block text-sm font-medium text-gray-700">
                    Tuổi
                  </label>
                  <div className="mt-1 relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Calendar className="h-5 w-5 text-gray-400" />
                    </div>
                    <input
                      id="age"
                      type="number"
                      {...register('age', {
                        required: 'Tuổi là bắt buộc',
                        min: { value: 1, message: 'Tuổi phải lớn hơn 0' },
                        max: { value: 120, message: 'Tuổi không hợp lệ' }
                      })}
                      className="input pl-10 bg-white hover:bg-primary-50 focus:bg-primary-50"
                      placeholder="Tuổi"
                    />
                  </div>
                  {errors.age && (
                    <p className="mt-1 text-sm text-danger-600">{errors.age.message}</p>
                  )}
                </div>
              </div>
            </div>

            {/* Thông tin cơ thể */}
            <div className="card">
              <div className="card-header">
                <h3 className="card-title flex items-center">
                  <Scale className="w-5 h-5 mr-2" />
                  Thông tin cơ thể
                </h3>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label htmlFor="gender" className="block text-sm font-medium text-gray-700">
                    Giới tính
                  </label>
                  <select
                    id="gender"
                    {...register('gender', { required: 'Giới tính là bắt buộc' })}
                    className="input mt-1 bg-white hover:bg-primary-50 focus:bg-primary-50"
                  >
                    <option value="">Chọn giới tính</option>
                    <option value="male">Nam</option>
                    <option value="female">Nữ</option>
                    <option value="other">Khác</option>
                  </select>
                  {errors.gender && (
                    <p className="mt-1 text-sm text-danger-600">{errors.gender.message}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="height" className="block text-sm font-medium text-gray-700">
                    Chiều cao (cm)
                  </label>
                  <div className="mt-1 relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Ruler className="h-5 w-5 text-gray-400" />
                    </div>
                    <input
                      id="height"
                      type="number"
                      {...register('height', {
                        required: 'Chiều cao là bắt buộc',
                        min: { value: 50, message: 'Chiều cao phải lớn hơn 50cm' },
                        max: { value: 300, message: 'Chiều cao không hợp lệ' }
                      })}
                      className="input pl-10 bg-white hover:bg-primary-50 focus:bg-primary-50"
                      placeholder="Chiều cao"
                    />
                  </div>
                  {errors.height && (
                    <p className="mt-1 text-sm text-danger-600">{errors.height.message}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="weight" className="block text-sm font-medium text-gray-700">
                    Cân nặng (kg)
                  </label>
                  <div className="mt-1 relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Scale className="h-5 w-5 text-gray-400" />
                    </div>
                    <input
                      id="weight"
                      type="number"
                      step="0.1"
                      {...register('weight', {
                        required: 'Cân nặng là bắt buộc',
                        min: { value: 20, message: 'Cân nặng phải lớn hơn 20kg' },
                        max: { value: 500, message: 'Cân nặng không hợp lệ' }
                      })}
                      className="input pl-10 bg-white hover:bg-primary-50 focus:bg-primary-50"
                      placeholder="Cân nặng"
                    />
                  </div>
                  {errors.weight && (
                    <p className="mt-1 text-sm text-danger-600">{errors.weight.message}</p>
                  )}
                </div>
              </div>
            </div>

            {/* Mục tiêu và hoạt động */}
            <div className="card">
              <div className="card-header">
                <h3 className="card-title flex items-center">
                  <Target className="w-5 h-5 mr-2" />
                  Mục tiêu và hoạt động
                </h3>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label htmlFor="activityLevel" className="block text-sm font-medium text-gray-700">
                    Mức độ vận động
                  </label>
                  <select
                    id="activityLevel"
                    {...register('activityLevel', { required: 'Mức độ vận động là bắt buộc' })}
                    className="input mt-1 bg-white hover:bg-primary-50 focus:bg-primary-50"
                  >
                    <option value="">Chọn mức độ vận động</option>
                    {activityLevels.map((level) => (
                      <option key={level.value} value={level.value}>
                        {level.label}
                      </option>
                    ))}
                  </select>
                  {errors.activityLevel && (
                    <p className="mt-1 text-sm text-danger-600">{errors.activityLevel.message}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="goal" className="block text-sm font-medium text-gray-700">
                    Mục tiêu dinh dưỡng
                  </label>
                  <select
                    id="goal"
                    {...register('goal', { required: 'Mục tiêu là bắt buộc' })}
                    className="input mt-1 bg-white hover:bg-primary-50 focus:bg-primary-50"
                  >
                    <option value="">Chọn mục tiêu</option>
                    {goals.map((goal) => (
                      <option key={goal.value} value={goal.value}>
                        {goal.label}
                      </option>
                    ))}
                  </select>
                  {errors.goal && (
                    <p className="mt-1 text-sm text-danger-600">{errors.goal.message}</p>
                  )}
                </div>
              </div>
            </div>

            <div className="flex justify-center">
              <button
                type="submit"
                disabled={loading}
                className="btn-primary px-8 py-3 text-base rounded-full bg-gradient-to-r from-primary-500 to-success-500 hover:from-primary-600 hover:to-success-600 shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <div className="flex items-center">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    Đang đăng ký...
                  </div>
                ) : (
                  'Đăng ký tài khoản'
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Register; 