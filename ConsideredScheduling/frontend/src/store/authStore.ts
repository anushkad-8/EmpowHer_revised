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
  autoAuthenticateDemo: () => Promise<void>;
}

const DEMO_EMAIL = 'demo@consideredscheduling.com';
const DEMO_NAME = 'Demo User';
const DEMO_PASSWORD = 'DemoPass@123';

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
      autoAuthenticateDemo: async () => {
        try {
          let loginResponse;

          try {
            loginResponse = await api.post('/auth/login', {
              email: DEMO_EMAIL,
              password: DEMO_PASSWORD,
            });
          } catch (error: any) {
            // Create demo account if it does not exist yet.
            if (error?.response?.status === 401 || error?.response?.status === 400) {
              await api.post('/auth/register', {
                email: DEMO_EMAIL,
                name: DEMO_NAME,
                password: DEMO_PASSWORD,
                role: 'manager',
              });
              loginResponse = await api.post('/auth/login', {
                email: DEMO_EMAIL,
                password: DEMO_PASSWORD,
              });
            } else {
              throw error;
            }
          }

          set({
            user: loginResponse.data.user,
            token: loginResponse.data.token,
            isAuthenticated: true,
          });
          api.defaults.headers.common['Authorization'] = `Bearer ${loginResponse.data.token}`;
        } catch (error) {
          // Fallback to local demo auth when backend is unavailable.
          const demoUser: User = {
            id: 'demo-user-local',
            email: DEMO_EMAIL,
            name: DEMO_NAME,
            role: 'manager',
          };
          set({ user: demoUser, token: null, isAuthenticated: true });
          delete api.defaults.headers.common['Authorization'];
        }
      },
    }),
    {
      name: 'auth-storage',
      storage: createJSONStorage(() => localStorage),
    }
  )
);
