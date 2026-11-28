import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) {
    return <p className="container">Checking session...</p>;
  }
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  return children;
}
