import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

interface User {
  name: string;
  email: string;
  role: 'Employee' | 'Team Member' | 'Manager';
  organization: string;
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  login: (email: string, role: string) => void;
  signup: (name: string, email: string, role: string) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    const stored = localStorage.getItem('meridian_user');
    if (stored) {
      try { setUser(JSON.parse(stored)); } catch { /* ignore */ }
    }
  }, []);

  const login = (email: string, role: string) => {
    const u: User = {
      name: email.split('@')[0].replace(/[._]/g, ' ').replace(/\b\w/g, c => c.toUpperCase()),
      email,
      role: role as User['role'],
      organization: 'Meridian Corp',
    };
    localStorage.setItem('meridian_user', JSON.stringify(u));
    localStorage.setItem('meridian_token', 'mock-token-' + Date.now());
    setUser(u);
  };

  const signup = (name: string, email: string, role: string) => {
    const u: User = { name, email, role: role as User['role'], organization: 'Meridian Corp' };
    localStorage.setItem('meridian_user', JSON.stringify(u));
    localStorage.setItem('meridian_token', 'mock-token-' + Date.now());
    setUser(u);
  };

  const logout = () => {
    localStorage.removeItem('meridian_user');
    localStorage.removeItem('meridian_token');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, isAuthenticated: !!user, login, signup, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};

