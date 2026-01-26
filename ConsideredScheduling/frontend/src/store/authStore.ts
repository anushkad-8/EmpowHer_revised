/**
 * Authentication store using Zustand
 * Manages user authentication state and token
 */

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { api } from '../services/api';

interface User {
  id: string;
  email: string;
  name: string;
  role: string;
}

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, name: string, password: string) => Promise<void>;
  logout: () => void;
  setAuth: (user: User, token: string) => void;
  autoAuthenticateDemo: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      login: async (email, password) => {
        const response = await api.post('/auth/login', { email, password });
        set({
          user: response.data.user,
          token: response.data.token,
          isAuthenticated: true,
        });
        api.defaults.headers.common['Authorization'] = `Bearer ${response.data.token}`;
      },
      register: async (email, name, password) => {
        const response = await api.post('/auth/register', { email, name, password });
        set({
          user: response.data.user,
          token: response.data.token,
          isAuthenticated: true,
        });
        api.defaults.headers.common['Authorization'] = `Bearer ${response.data.token}`;
      },
      logout: () => {
        set({ user: null, token: null, isAuthenticated: false });
        delete api.defaults.headers.common['Authorization'];
      },
      setAuth: (user, token) => {
        set({ user, token, isAuthenticated: true });
        api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      },
      autoAuthenticateDemo: () => {
        // Auto-authenticate with a demo user for direct access
        const demoUser: User = {
          id: 'demo-user-' + Date.now(),
          email: 'demo@consideredscheduling.com',
          name: 'Demo User',
          role: 'manager'
        };
        const demoToken = 'demo-token-' + Date.now();
        set({
          user: demoUser,
          token: demoToken,
          isAuthenticated: true,
        });
        api.defaults.headers.common['Authorization'] = `Bearer ${demoToken}`;
      },
    }),
    {
      name: 'auth-storage',
      storage: createJSONStorage(() => localStorage),
    }
  )
);
