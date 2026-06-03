'use client';

import { useAuthStore } from '@/lib/store/useAuthStore';
import { apiLogin, apiRegister, apiGetMe, apiUpdateMe } from '@/lib/api';
import { User } from '@/lib/types';
import { useCallback } from 'react';

function setAuthCookie(token: string) {
  document.cookie = `auth-token=${token}; path=/; max-age=1800; SameSite=Lax`;
}

function clearAuthCookie() {
  document.cookie = 'auth-token=; path=/; max-age=0; SameSite=Lax';
}

export function useAuth() {
  const { 
    user, 
    isAuthenticated, 
    token, 
    loading, 
    setAuth, 
    setLoading, 
    updateUserLocal, 
    clearAuth 
  } = useAuthStore();

  const login = async (email: string, password: string) => {
    setLoading(true);
    try {
      const result = await apiLogin(email, password);
      const token = result.access_token;
      localStorage.setItem('auth-session', JSON.stringify({ token }));
      setAuthCookie(token);
      
      // Store token first so getMe has it in headers
      useAuthStore.getState().setAuth(null, token);
      
      const user = await apiGetMe();
      setAuth(user, token);
      return null;
    } catch (err) {
      setLoading(false);
      return err instanceof Error ? err.message : 'Login failed';
    }
  };

  const register = async (email: string, name: string, password: string) => {
    setLoading(true);
    try {
      await apiRegister(email, name, password);
      const result = await apiLogin(email, password);
      const token = result.access_token;
      localStorage.setItem('auth-session', JSON.stringify({ token }));
      setAuthCookie(token);
      
      useAuthStore.getState().setAuth(null, token);
      
      const user = await apiGetMe();
      setAuth(user, token);
      return true;
    } catch {
      setLoading(false);
      return false;
    }
  };

  const updateUser = async (updates: Partial<User>) => {
    if (!updates.name) return;
    try {
      const updated = await apiUpdateMe(updates.name);
      updateUserLocal(updated);
    } catch {
      // silent fail
    }
  };

  const logout = useCallback(() => {
    localStorage.removeItem('auth-session');
    clearAuthCookie();
    clearAuth();
  }, [clearAuth]);

  const hydrate = useCallback(async () => {
    const stored = localStorage.getItem('auth-session');
    if (stored) {
      try {
        const { token } = JSON.parse(stored);
        
        // Temporarily set token for apiGetMe
        useAuthStore.getState().setAuth(null, token);
        
        const user = await apiGetMe();
        setAuthCookie(token);
        setAuth(user, token);
        return;
      } catch {
        localStorage.removeItem('auth-session');
      }
    }
    setLoading(false);
  }, [setAuth, setLoading]);

  return {
    user,
    isAuthenticated,
    token,
    loading,
    login,
    register,
    updateUser,
    logout,
    hydrate
  };
}
