import React, { createContext, useContext, useState, useEffect } from 'react';
import { authAPI } from '../api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('vridhi_token'));
  const [loading, setLoading] = useState(() => !!localStorage.getItem('vridhi_token'));

  useEffect(() => {
    let active = true;
    if (!token) return;
    authAPI.getProfile().then(({ data }) => {
      if (!active) return;
      setUser(data);
      localStorage.setItem('vridhi_user', JSON.stringify(data));
    }).catch(() => {
      if (!active) return;
      ['vridhi_token', 'vridhi_refresh', 'vridhi_user'].forEach(key => localStorage.removeItem(key));
      setUser(null);
      setToken(null);
    }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [token]);

  const login = (userData, accessToken, refreshToken) => {
    setUser(userData);
    setToken(accessToken);
    localStorage.setItem('vridhi_token', accessToken);
    localStorage.setItem('vridhi_refresh', refreshToken);
    localStorage.setItem('vridhi_user', JSON.stringify(userData));
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    setLoading(false);
    localStorage.removeItem('vridhi_token');
    localStorage.removeItem('vridhi_refresh');
    localStorage.removeItem('vridhi_user');
  };

  const updateUser = (updates) => {
    const updated = { ...user, ...updates };
    setUser(updated);
    localStorage.setItem('vridhi_user', JSON.stringify(updated));
  };

  return (
    <AuthContext.Provider value={{ user, token, login, logout, updateUser, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
