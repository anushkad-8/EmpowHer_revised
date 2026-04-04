import { createContext, useState, useEffect } from 'react';
import axios from 'axios';

export const AuthContext = createContext();

// Create axios instance with default config
const api = axios.create({
  baseURL: '/api'
});

const DEMO_USER = {
  name: 'Demo Parent',
  email: 'demo@childcaresupport.com',
  password: 'DemoPass@123',
  organization: 'EmpowHer',
  location: {
    type: 'Point',
    coordinates: [73.8567, 18.5204],
    address: 'Pune, Maharashtra',
  },
  profile: {
    phone: '+91 9000000000',
    numberOfChildren: 1,
  },
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (token) {
      loadUser();
    } else {
      bootstrapDemoSession();
    }
  }, [token]);

  const bootstrapDemoSession = async () => {
    try {
      let response;
      try {
        response = await api.post('/auth/login', {
          email: DEMO_USER.email,
          password: DEMO_USER.password,
        });
      } catch (loginError) {
        const status = loginError.response?.status;
        if (status === 401 || status === 404 || status === 400) {
          await api.post('/auth/register', DEMO_USER);
          response = await api.post('/auth/login', {
            email: DEMO_USER.email,
            password: DEMO_USER.password,
          });
        } else {
          throw loginError;
        }
      }

      const { token: newToken, user: userData } = response.data;
      localStorage.setItem('token', newToken);
      setToken(newToken);
      setUser(userData);
      api.defaults.headers.common['Authorization'] = `Bearer ${newToken}`;
    } catch (error) {
      console.error('Demo bootstrap failed:', error);
      setLoading(false);
    } finally {
      setLoading(false);
    }
  };

  const loadUser = async () => {
    try {
      const response = await api.get('/auth/profile', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setUser(response.data.user);
    } catch (error) {
      console.error('Load user error:', error);
      logout();
    } finally {
      setLoading(false);
    }
  };

  const login = async (email, password) => {
    try {
      const response = await api.post('/auth/login', {
        email,
        password
      });
      
      const { token: newToken, user: userData } = response.data;
      localStorage.setItem('token', newToken);
      setToken(newToken);
      setUser(userData);
      api.defaults.headers.common['Authorization'] = `Bearer ${newToken}`;
      
      return response.data;
    } catch (error) {
      console.error('Login error:', error);
      throw error;
    }
  };

  const register = async (userData) => {
    try {
      const response = await api.post('/auth/register', userData);
      
      const { token: newToken, user: newUser } = response.data;
      localStorage.setItem('token', newToken);
      setToken(newToken);
      setUser(newUser);
      api.defaults.headers.common['Authorization'] = `Bearer ${newToken}`;
      
      return response.data;
    } catch (error) {
      console.error('Registration error details:', error.response?.data || error.message);
      throw error;
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    setToken(null);
    setUser(null);
    delete api.defaults.headers.common['Authorization'];
  };

  const updateProfile = async (updates) => {
    try {
      const response = await api.put(
        '/auth/profile',
        updates,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setUser(response.data.user);
      return response.data;
    } catch (error) {
      console.error('Update profile error:', error);
      throw error;
    }
  };

  return (
    <AuthContext.Provider value={{
      user,
      token,
      loading,
      login,
      register,
      logout,
      updateProfile
    }}>
      {children}
    </AuthContext.Provider>
  );
};