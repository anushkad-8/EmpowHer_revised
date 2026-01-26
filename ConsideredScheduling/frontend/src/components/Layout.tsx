/**
 * Main Layout Component
 * Provides navigation and consistent page structure
 */

import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { Calendar, Settings, Home, LogOut, CheckSquare, BarChart3 } from 'lucide-react';

interface LayoutProps {
  children: React.ReactNode;
}

export default function Layout({ children }: LayoutProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex">
              <Link to="/" className="flex items-center px-4 text-xl font-bold text-primary-600">
                AI Scheduling
              </Link>
              <div className="flex space-x-1 ml-8">
                <Link
                  to="/"
                  className={`flex items-center px-4 border-b-2 ${
                    location.pathname === '/'
                      ? 'border-primary-500 text-primary-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700'
                  }`}
                >
                  <Home size={18} className="mr-2" />
                  Dashboard
                </Link>
                <Link
                  to="/tasks"
                  className={`flex items-center px-4 border-b-2 ${
                    location.pathname === '/tasks'
                      ? 'border-primary-500 text-primary-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700'
                  }`}
                >
                  <CheckSquare size={18} className="mr-2" />
                  Tasks
                </Link>
                <Link
                  to="/calendar"
                  className={`flex items-center px-4 border-b-2 ${
                    location.pathname === '/calendar'
                      ? 'border-primary-500 text-primary-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700'
                  }`}
                >
                  <Calendar size={18} className="mr-2" />
                  Calendar
                </Link>
                <Link
                  to="/analytics"
                  className={`flex items-center px-4 border-b-2 ${
                    location.pathname === '/analytics'
                      ? 'border-primary-500 text-primary-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700'
                  }`}
                >
                  <BarChart3 size={18} className="mr-2" />
                  Analytics
                </Link>
                <Link
                  to="/settings"
                  className={`flex items-center px-4 border-b-2 ${
                    location.pathname === '/settings'
                      ? 'border-primary-500 text-primary-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700'
                  }`}
                >
                  <Settings size={18} className="mr-2" />
                  Settings
                </Link>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <span className="text-sm text-gray-600">{user?.name}</span>
              <button
                onClick={handleLogout}
                className="flex items-center gap-2 text-gray-500 hover:text-gray-700"
              >
                <LogOut size={18} />
                Logout
              </button>
            </div>
          </div>
        </div>
      </nav>
      <main>{children}</main>
    </div>
  );
}
