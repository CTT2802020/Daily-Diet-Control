import React, { useState } from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { 
  Home, 
  User, 
  Utensils, 
  Calculator, 
  Activity, 
  BarChart3, 
  Menu, 
  X,
  LogOut,
  Bot,
  BrainCircuit
} from 'lucide-react';
import { toast } from 'react-hot-toast';

const Layout = () => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const navigation = [
    { name: 'Dashboard', href: '/dashboard', icon: Home },
    { name: 'Hồ sơ', href: '/profile', icon: User },
    { name: 'Bữa ăn', href: '/meals', icon: Utensils },
    { name: 'Tính dinh dưỡng', href: '/calculator', icon: Calculator },
    { name: 'Chỉ số cơ thể', href: '/body-metrics', icon: Activity },
    { name: 'Báo cáo', href: '/reports', icon: BarChart3 },
    { name: 'Trình tạo thực đơn', href: '/meal-planner', icon: BrainCircuit }
  ];

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const isActive = (path) => location.pathname === path;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Mobile sidebar */}
      <div className={`fixed inset-0 z-50 lg:hidden ${sidebarOpen ? 'block' : 'hidden'}`}>
        <div className="fixed inset-0 bg-primary-900 bg-opacity-60 backdrop-blur-sm transition-all duration-300" onClick={() => setSidebarOpen(false)}></div>
        <div className="fixed inset-y-0 left-0 flex w-64 flex-col bg-gradient-to-br from-primary-100 via-white to-success-50 shadow-2xl">
          <div className="flex h-16 items-center justify-between px-4 border-b border-primary-200 bg-gradient-to-r from-primary-200 to-success-100">
            <h1 className="text-xl font-bold text-primary-700 tracking-wide drop-shadow">Daily Diet Control</h1>
            <button
              onClick={() => setSidebarOpen(false)}
              className="p-2 rounded-md text-primary-400 hover:text-primary-700 transition-colors"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
          <nav className="flex-1 px-4 py-4 space-y-2">
            {navigation.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.name}
                  to={item.href}
                  onClick={() => setSidebarOpen(false)}
                  className={`flex items-center px-3 py-2 text-sm font-medium rounded-xl transition-all duration-200 shadow-sm ${
                    isActive(item.href)
                      ? 'bg-primary-200 text-primary-900 shadow-md'
                      : 'text-gray-600 hover:bg-primary-50 hover:text-primary-700'
                  }`}
                >
                  <Icon className="w-5 h-5 mr-3" />
                  {item.name}
                </Link>
              );
            })}
          </nav>
          <div className="border-t border-primary-200 p-4 bg-gradient-to-r from-primary-50 to-success-50">
            <div className="flex items-center mb-4">
              <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-success-400 rounded-full flex items-center justify-center shadow-lg">
                <span className="text-white text-lg font-bold">
                  {user?.name?.charAt(0)?.toUpperCase()}
                </span>
              </div>
              <div className="ml-3">
                <p className="text-sm font-semibold text-primary-900">{user?.name}</p>
                <p className="text-xs text-primary-500">{user?.email}</p>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="flex items-center w-full px-3 py-2 text-sm font-medium text-danger-600 rounded-xl hover:bg-danger-50 hover:text-danger-700 transition-colors"
            >
              <LogOut className="w-5 h-5 mr-3" />
              Đăng xuất
            </button>
          </div>
        </div>
      </div>

      {/* Desktop sidebar */}
      <div className="hidden lg:fixed lg:inset-y-0 lg:flex lg:w-64 lg:flex-col">
        <div className="flex flex-col flex-grow bg-gradient-to-br from-primary-100 via-white to-success-50 border-r border-primary-200 shadow-xl">
          <div className="flex h-16 items-center px-4 border-b border-primary-200 bg-gradient-to-r from-primary-200 to-success-100">
            <h1 className="text-xl font-bold text-primary-700 tracking-wide drop-shadow">Daily Diet Control</h1>
          </div>
          <nav className="flex-1 px-4 py-4 space-y-2">
            {navigation.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.name}
                  to={item.href}
                  className={`flex items-center px-3 py-2 text-sm font-medium rounded-xl transition-all duration-200 shadow-sm ${
                    isActive(item.href)
                      ? 'bg-primary-200 text-primary-900 shadow-md'
                      : 'text-gray-600 hover:bg-primary-50 hover:text-primary-700'
                  }`}
                >
                  <Icon className="w-5 h-5 mr-3" />
                  {item.name}
                </Link>
              );
            })}
          </nav>
          <div className="border-t border-primary-200 p-4 bg-gradient-to-r from-primary-50 to-success-50">
            <div className="flex items-center mb-4">
              <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-success-400 rounded-full flex items-center justify-center shadow-lg">
                <span className="text-white text-lg font-bold">
                  {user?.name?.charAt(0)?.toUpperCase()}
                </span>
              </div>
              <div className="ml-3">
                <p className="text-sm font-semibold text-primary-900">{user?.name}</p>
                <p className="text-xs text-primary-500">{user?.email}</p>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="flex items-center w-full px-3 py-2 text-sm font-medium text-danger-600 rounded-xl hover:bg-danger-50 hover:text-danger-700 transition-colors"
            >
              <LogOut className="w-5 h-5 mr-3" />
              Đăng xuất
            </button>
          </div>
        </div>
      </div>

      {/* Main content */}
      <div className="lg:pl-64">
        {/* Mobile header */}
        <div className="lg:hidden flex h-16 items-center justify-between px-4 bg-gradient-to-r from-primary-100 to-success-50 border-b border-primary-200 shadow-sm">
          <button
            onClick={() => setSidebarOpen(true)}
            className="p-2 rounded-md text-primary-400 hover:text-primary-700 transition-colors"
          >
            <Menu className="w-6 h-6" />
          </button>
          <h1 className="text-lg font-bold text-primary-700 tracking-wide drop-shadow">Daily Diet Control</h1>
          <div className="w-6"></div>
        </div>

        {/* Page content */}
        <main className="py-6">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};

export default Layout; 