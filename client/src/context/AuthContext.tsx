'use client';

import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { User, UserRole } from '../types';
import { api, getDeviceId } from '../lib/api';

interface AuthContextType {
  user: User | null;
  role: UserRole | null;
  token: string | null;
  isLoading: boolean;
  login: (email: string, password?: string) => Promise<void>;
  logout: () => Promise<void>;
  switchRoleDemo: (role: 'STUDENT' | 'FOUNDER' | 'TUTOR' | 'COMPANY' | 'INVESTOR' | 'ADMIN') => Promise<void>;
  refreshUser: () => Promise<void>;
  sessionError: string | null;
  clearSessionError: () => void;
}

const AuthContext = createContext<AuthContextType>({} as AuthContextType);

const DEMO_CREDENTIALS: Record<string, { email: string; pass: string }> = {
  STUDENT: { email: 'student@shortedge.edu', pass: 'Password@123' },
  FOUNDER: { email: 'founder@shortedge.edu', pass: 'Password@123' },
  TUTOR: { email: 'tutor@shortedge.edu', pass: 'Password@123' },
  COMPANY: { email: 'recruiter@shortedge.edu', pass: 'Password@123' },
  INVESTOR: { email: 'investor@shortedge.edu', pass: 'Password@123' },
  ADMIN: { email: 'admin@shortedge.edu', pass: 'Password@123' },
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [sessionError, setSessionError] = useState<string | null>(null);

  const initAuth = async () => {
    try {
      const storedToken = localStorage.getItem('shortedge_token');
      if (storedToken) {
        setToken(storedToken);
        const res = await api.getCurrentUser();
        if (res.success && res.user) {
          setUser(res.user);
        } else {
          localStorage.removeItem('shortedge_token');
          setToken(null);
          setUser(null);
        }
      } else {
        // Auto login as default Student Rohan Sharma for instant out-of-the-box readiness
        await switchRoleDemo('STUDENT');
      }
    } catch (err: any) {
      console.warn('Init auth fallback to demo login:', err);
      try {
        await switchRoleDemo('STUDENT');
      } catch (e) {}
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    initAuth();

    const handleSessionExpired = (e: any) => {
      setSessionError(e.detail || 'Session expired. Account accessed from another device.');
      setUser(null);
      setToken(null);
    };

    window.addEventListener('shortedge:session_expired', handleSessionExpired);
    return () => {
      window.removeEventListener('shortedge:session_expired', handleSessionExpired);
    };
  }, []);

  const login = useCallback(async (email: string, password: string = 'Password@123') => {
    setIsLoading(true);
    setSessionError(null);
    try {
      const res = await api.login({ email, password, deviceId: getDeviceId() });
      if (res.success) {
        localStorage.setItem('shortedge_token', res.tokens.accessToken);
        setToken(res.tokens.accessToken);
        setUser(res.user);
      }
    } finally {
      setIsLoading(false);
    }
  }, []);

  const logout = useCallback(async () => {
    try {
      await api.logout();
    } catch (e) {}
    localStorage.removeItem('shortedge_token');
    setToken(null);
    setUser(null);
  }, []);

  const switchRoleDemo = useCallback(async (roleName: 'STUDENT' | 'FOUNDER' | 'TUTOR' | 'COMPANY' | 'INVESTOR' | 'ADMIN') => {
    const creds = DEMO_CREDENTIALS[roleName];
    if (creds) {
      await login(creds.email, creds.pass);
    }
  }, [login]);

  const refreshUser = useCallback(async () => {
    try {
      const res = await api.getCurrentUser();
      if (res.success && res.user) {
        setUser(res.user);
      }
    } catch (e) {}
  }, []);

  const clearSessionError = useCallback(() => setSessionError(null), []);

  const value = useMemo(
    () => ({
      user,
      role: user?.role || null,
      token,
      isLoading,
      login,
      logout,
      switchRoleDemo,
      refreshUser,
      sessionError,
      clearSessionError,
    }),
    [user, token, isLoading, login, logout, switchRoleDemo, refreshUser, sessionError, clearSessionError]
  );

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
