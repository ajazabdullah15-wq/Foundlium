import React, { createContext, useContext, useEffect, useState } from 'react';
import { apiClient } from '../services/apiClient';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('foundlium_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('foundlium_token');
    if (!token) {
      setLoading(false);
      return;
    }

    apiClient
      .get('/api/auth/me')
      .then((res) => {
        setUser(res.user);
        localStorage.setItem('foundlium_user', JSON.stringify(res.user));
      })
      .catch(() => {
        localStorage.removeItem('foundlium_token');
        localStorage.removeItem('foundlium_user');
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, []);

  async function login(email, password) {
    const res = await apiClient.post('/api/auth/login', { email, password });
    localStorage.setItem('foundlium_token', res.token);
    localStorage.setItem('foundlium_user', JSON.stringify(res.user));
    setUser(res.user);
    return res.user;
  }

  async function register(name, email, password) {
    const res = await apiClient.post('/api/auth/register', { name, email, password });
    localStorage.setItem('foundlium_token', res.token);
    localStorage.setItem('foundlium_user', JSON.stringify(res.user));
    setUser(res.user);
    return res.user;
  }

  function logout() {
    localStorage.removeItem('foundlium_token');
    localStorage.removeItem('foundlium_user');
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
