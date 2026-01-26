/**
 * Main App Component
 * Routes and layout for the AI Flexible Scheduling application
 * AUTO-AUTHENTICATED - No login required
 */

import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { useAuthStore } from './store/authStore';
import { useEffect, useState } from 'react';
import Dashboard from './pages/Dashboard';
import Tasks from './pages/Tasks';
import CalendarView from './pages/CalendarView';
import Settings from './pages/Settings';
import Analytics from './pages/Analytics';

function App() {
  const { isAuthenticated, autoAuthenticateDemo } = useAuthStore();
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Auto-authenticate with demo user on app load
    const initializeAuth = async () => {
      if (!isAuthenticated) {
        autoAuthenticateDemo();
      }
      setIsLoading(false);
    };

    initializeAuth();
  }, []);

  // Show loading while authenticating
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary-50 to-primary-100">
        <div className="text-center">
          <div className="inline-flex items-center justify-center h-16 w-16 bg-primary-600 rounded-full mb-4 animate-pulse">
            <span className="text-2xl">⏳</span>
          </div>
          <p className="text-gray-600 font-medium">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <BrowserRouter>
      <Routes>
        {/* All routes are accessible - auto-authenticated */}
        <Route path="/" element={<Dashboard />} />
        <Route path="/tasks" element={<Tasks />} />
        <Route path="/calendar" element={<CalendarView />} />
        <Route path="/analytics" element={<Analytics />} />
        <Route path="/settings" element={<Settings />} />
        {/* Redirect any unknown routes to dashboard */}
        <Route path="*" element={<Dashboard />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
