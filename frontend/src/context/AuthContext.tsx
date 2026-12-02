'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { apiRequest, getStoredToken, setStoredToken, removeStoredToken } from '@/lib/api';

export interface User {
  id: number;
  full_name: string;
  email: string;
  phone_number?: string;
  role: 'student' | 'admin';
  is_active: boolean;
  xp: number;
  streak_count: number;
  current_level: number;
  bio?: string;
  preferred_language: 'en' | 'hi';
  preferred_theme: 'light' | 'dark';
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  loading: boolean;
  login: (email: string, pass: string) => Promise<User>;
  register: (data: any) => Promise<User>;
  logout: () => void;
  refreshUser: () => Promise<void>;
  isAdmin: boolean;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  token: null,
  loading: true,
  login: async () => { throw new Error('Not implemented'); },
  register: async () => { throw new Error('Not implemented'); },
  logout: () => {},
  refreshUser: async () => {},
  isAdmin: false,
});

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const router = useRouter();

  const fetchCurrentUser = async () => {
    try {
      const data = await apiRequest<User>('/api/auth/me');
      setUser(data);
    } catch (err) {
      console.error('Failed to restore session:', err);
      logout();
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const stored = getStoredToken();
    if (stored) {
      setToken(stored);
      fetchCurrentUser();
    } else {
      setLoading(false);
    }
  }, []);

  const login = async (email: string, pass: string): Promise<User> => {
    const res = await apiRequest<{ access_token: string; role: string; user_id: number; full_name: string; email: string }>(
      '/api/auth/login',
      {
        method: 'POST',
        body: JSON.stringify({ email, password: pass }),
      }
    );
    setStoredToken(res.access_token);
    setToken(res.access_token);
    const profile = await apiRequest<User>('/api/auth/me');
    setUser(profile);
    return profile;
  };

  const register = async (regData: any): Promise<User> => {
    const res = await apiRequest<{ access_token: string; role: string; user_id: number; full_name: string; email: string }>(
      '/api/auth/register',
      {
        method: 'POST',
        body: JSON.stringify(regData),
      }
    );
    setStoredToken(res.access_token);
    setToken(res.access_token);
    const profile = await apiRequest<User>('/api/auth/me');
    setUser(profile);
    return profile;
  };

  const logout = () => {
    removeStoredToken();
    setToken(null);
    setUser(null);
    if (typeof window !== 'undefined') {
      window.location.href = '/login';
    }
  };

  const refreshUser = async () => {
    if (getStoredToken()) {
      await fetchCurrentUser();
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        login,
        register,
        logout,
        refreshUser,
        isAdmin: user?.role === 'admin',
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
