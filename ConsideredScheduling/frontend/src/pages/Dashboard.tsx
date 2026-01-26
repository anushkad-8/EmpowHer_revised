/**
 * Dashboard Page
 * Main landing page after login with overview and quick actions
 */

import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { Calendar, Settings, Sparkles, Clock, CheckSquare } from 'lucide-react';
import Layout from '../components/Layout';

export default function Dashboard() {
  const navigate = useNavigate();
  const { user } = useAuthStore();

  return (
    <Layout>
      <div className="max-w-7xl mx-auto p-6">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Welcome back, {user?.name}!
          </h1>
          <p className="text-gray-600">
            Manage your schedule with AI-powered optimization
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          <div
            onClick={() => navigate('/calendar')}
            className="bg-white rounded-xl shadow-md p-6 cursor-pointer hover:shadow-lg transition-shadow border border-gray-200"
          >
            <div className="flex items-center gap-4 mb-4">
              <div className="bg-primary-100 p-3 rounded-lg">
                <Calendar className="text-primary-600" size={24} />
              </div>
              <h2 className="text-xl font-semibold text-gray-900">Calendar View</h2>
            </div>
            <p className="text-gray-600">
              View and manage your weekly schedule
            </p>
          </div>

          <div
            onClick={() => navigate('/tasks')}
            className="bg-white rounded-xl shadow-md p-6 cursor-pointer hover:shadow-lg transition-shadow border border-gray-200"
          >
            <div className="flex items-center gap-4 mb-4">
              <div className="bg-blue-100 p-3 rounded-lg">
                <CheckSquare className="text-blue-600" size={24} />
              </div>
              <h2 className="text-xl font-semibold text-gray-900">Tasks</h2>
            </div>
            <p className="text-gray-600">
              Create and manage your tasks
            </p>
          </div>

          <div
            onClick={() => navigate('/calendar?optimize=true')}
            className="bg-white rounded-xl shadow-md p-6 cursor-pointer hover:shadow-lg transition-shadow border border-gray-200"
          >
            <div className="flex items-center gap-4 mb-4">
              <div className="bg-purple-100 p-3 rounded-lg">
                <Sparkles className="text-purple-600" size={24} />
              </div>
              <h2 className="text-xl font-semibold text-gray-900">
                Optimize My Week
              </h2>
            </div>
            <p className="text-gray-600">
              Let AI optimize your schedule based on energy and constraints
            </p>
          </div>

          <div
            onClick={() => navigate('/settings')}
            className="bg-white rounded-xl shadow-md p-6 cursor-pointer hover:shadow-lg transition-shadow border border-gray-200"
          >
            <div className="flex items-center gap-4 mb-4">
              <div className="bg-gray-100 p-3 rounded-lg">
                <Settings className="text-gray-600" size={24} />
              </div>
              <h2 className="text-xl font-semibold text-gray-900">Settings</h2>
            </div>
            <p className="text-gray-600">
              Configure energy preferences and constraints
            </p>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-md p-6 border border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <Clock size={20} />
            Quick Stats
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-center p-4 bg-primary-50 rounded-lg">
              <div className="text-2xl font-bold text-primary-600">0</div>
              <div className="text-sm text-gray-600">Tasks This Week</div>
            </div>
            <div className="text-center p-4 bg-purple-50 rounded-lg">
              <div className="text-2xl font-bold text-purple-600">0</div>
              <div className="text-sm text-gray-600">Optimizations</div>
            </div>
            <div className="text-center p-4 bg-green-50 rounded-lg">
              <div className="text-2xl font-bold text-green-600">100%</div>
              <div className="text-sm text-gray-600">Privacy Protected</div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
