import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useAuth } from '../contexts/AuthContext';
import { toast } from 'react-hot-toast';
import { User, Save, Edit, Target, Scale } from 'lucide-react';

const ProfileSection = ({ title, user, children, onSave, fields, icon }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const { register, handleSubmit, formState: { errors } } = useForm({
    defaultValues: fields.reduce((acc, field) => {
      acc[field.name] = user?.[field.name] || '';
      return acc;
    }, {})
  });

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      await onSave(data);
      setIsEditing(false);
    } catch (error) {
      // toast is handled in parent
    } finally {
      setLoading(false);
    }
  };

  const IconComponent = icon || User;

  return (
    <div className="card">
      <div className="card-header flex justify-between items-center">
        <h3 className="card-title flex items-center">
          <IconComponent className="w-5 h-5 mr-2" />
          {title}
        </h3>
        <button
          onClick={() => setIsEditing(!isEditing)}
          className="btn-secondary flex items-center text-sm"
        >
          <Edit className="w-4 h-4 mr-1" />
          {isEditing ? 'Hủy' : 'Sửa'}
        </button>
      </div>

      {isEditing ? (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 mt-4">
          {fields.map(field => (
            <div key={field.name}>
              <label className="block text-sm font-medium text-gray-700">{field.label}</label>
              {field.type === 'select' ? (
                <select {...register(field.name, field.rules)} className="input mt-1">
                  {field.options.map(opt => (
                    <option key={opt.value} value={opt.value}>{opt.label}</option>
                  ))}
                </select>
              ) : (
                <input
                  type={field.type || 'text'}
                  step={field.step}
                  {...register(field.name, field.rules)}
                  className="input mt-1"
                />
              )}
              {errors[field.name] && (
                <p className="mt-1 text-sm text-danger-600">{errors[field.name].message}</p>
              )}
            </div>
          ))}
          <div className="flex gap-4">
            <button
              type="submit"
              disabled={loading}
              className="btn-primary flex items-center"
            >
              {loading ? (
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
              ) : (
                <Save className="w-4 h-4 mr-2" />
              )}
              Lưu
            </button>
          </div>
        </form>
      ) : (
        <div className="mt-4">{children}</div>
      )}
    </div>
  );
};

const Profile = () => {
  const { user, updateProfile } = useAuth();

  const handleUpdate = async (data) => {
    const toastId = toast.loading('Đang cập nhật...');
    try {
      const result = await updateProfile(data);
      if (result.success) {
        toast.success('Cập nhật thành công!', { id: toastId });
      } else {
        toast.error(result.message, { id: toastId });
      }
    } catch (error) {
      toast.error('Có lỗi xảy ra', { id: toastId });
      throw error; // re-throw to be caught by child component
    }
  };

  const basicInfoFields = [
    { name: 'name', label: 'Họ và tên', rules: { required: 'Họ tên là bắt buộc' } },
    { name: 'age', label: 'Tuổi', type: 'number', rules: { 
        required: 'Tuổi là bắt buộc',
        min: { value: 1, message: 'Tuổi phải lớn hơn 0' },
        max: { value: 120, message: 'Tuổi không hợp lệ' }
    }},
    { name: 'gender', label: 'Giới tính', type: 'select', rules: { required: 'Giới tính là bắt buộc' },
      options: [
        { value: 'male', label: 'Nam' },
        { value: 'female', label: 'Nữ' },
      ]
    },
  ];

  const bodyInfoFields = [
    { name: 'height', label: 'Chiều cao (cm)', type: 'number', rules: {
        required: 'Chiều cao là bắt buộc',
        min: { value: 50, message: 'Chiều cao phải lớn hơn 50cm' },
        max: { value: 300, message: 'Chiều cao không hợp lệ' }
    }},
    { name: 'weight', label: 'Cân nặng (kg)', type: 'number', step: '0.1', rules: {
        required: 'Cân nặng là bắt buộc',
        min: { value: 20, message: 'Cân nặng phải lớn hơn 20kg' },
        max: { value: 500, message: 'Cân nặng không hợp lệ' }
    }},
  ];

  const goalFields = [
    { name: 'activityLevel', label: 'Mức độ vận động', type: 'select', rules: { required: 'Mức độ vận động là bắt buộc' },
      options: [
        { value: 'sedentary', label: 'Ít vận động (ngồi nhiều, ít tập thể dục)' },
        { value: 'lightly_active', label: 'Vận động nhẹ (1-3 lần/tuần)' },
        { value: 'moderately_active', label: 'Vận động vừa (3-5 lần/tuần)' },
        { value: 'very_active', label: 'Vận động nhiều (6-7 lần/tuần)' },
        { value: 'extremely_active', label: 'Vận động rất nhiều (lao động nặng, vận động viên)' }
      ]
    },
    { name: 'goal', label: 'Mục tiêu dinh dưỡng', type: 'select', rules: { required: 'Mục tiêu là bắt buộc' },
      options: [
        { value: 'lose_weight', label: 'Giảm cân' },
        { value: 'maintain_weight', label: 'Duy trì cân nặng' },
        { value: 'gain_muscle', label: 'Tăng cơ' }
      ]
    }
  ];

  const getLabel = (value, options) => options.find(o => o.value === value)?.label || value;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Hồ sơ cá nhân</h1>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ProfileSection title="Thông tin cơ bản" user={user} onSave={handleUpdate} fields={basicInfoFields} icon={User}>
          <div className="space-y-4">
            <div>
              <p className="text-sm font-medium text-gray-600">Họ và tên</p>
              <p className="text-lg text-gray-900">{user?.name}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600">Email</p>
              <p className="text-lg text-gray-900">{user?.email}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600">Tuổi</p>
              <p className="text-lg text-gray-900">{user?.age} tuổi</p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600">Giới tính</p>
              <p className="text-lg text-gray-900">
                {user?.gender === 'male' ? 'Nam' : user?.gender === 'female' ? 'Nữ' : 'Khác'}
              </p>
            </div>
          </div>
        </ProfileSection>

        <ProfileSection title="Thông tin cơ thể" user={user} onSave={handleUpdate} fields={bodyInfoFields} icon={Scale}>
          <div className="space-y-4">
            <div>
              <p className="text-sm font-medium text-gray-600">Chiều cao</p>
              <p className="text-lg text-gray-900">{user?.height} cm</p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600">Cân nặng</p>
              <p className="text-lg text-gray-900">{user?.weight} kg</p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600">BMI</p>
              <p className="text-lg text-gray-900">{user?.bmi?.toFixed(1) || 'N/A'}</p>
            </div>
          </div>
        </ProfileSection>

        <ProfileSection title="Mục tiêu và hoạt động" user={user} onSave={handleUpdate} fields={goalFields} icon={Target}>
          <div className="space-y-4">
            <div>
              <p className="text-sm font-medium text-gray-600">Mức độ vận động</p>
              <p className="text-lg text-gray-900">{getLabel(user?.activityLevel, goalFields.find(f => f.name === 'activityLevel').options)}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600">Mục tiêu dinh dưỡng</p>
              <p className="text-lg text-gray-900">{getLabel(user?.goal, goalFields.find(f => f.name === 'goal').options)}</p>
            </div>
          </div>
        </ProfileSection>
        
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Chỉ số dinh dưỡng (dự tính)</h3>
          </div>
          <div className="space-y-4 mt-4">
            <div>
              <p className="text-sm font-medium text-gray-600">BMR (Tỷ lệ trao đổi chất cơ bản)</p>
              <p className="text-lg text-gray-900">{user?.bmr?.toLocaleString()} kcal/ngày</p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600">TDEE (Tổng năng lượng tiêu thụ hàng ngày)</p>
              <p className="text-lg text-gray-900">{user?.tdee?.toLocaleString()} kcal/ngày</p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600">Calories mục tiêu</p>
              <p className="text-lg text-gray-900">{user?.targetCalories?.toLocaleString()} kcal/ngày</p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600">Protein mục tiêu</p>
              <p className="text-lg text-gray-900">{user?.proteinTarget}g/ngày</p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600">Carbs mục tiêu</p>
              <p className="text-lg text-gray-900">{user?.carbTarget}g/ngày</p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600">Fat mục tiêu</p>
              <p className="text-lg text-gray-900">{user?.fatTarget}g/ngày</p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600">Fiber mục tiêu</p>
              <p className="text-lg text-gray-900">{user?.fiberTarget || 25}g/ngày</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile; 