import React from 'react';
import { useSelector } from 'react-redux';
import { Navigate } from 'react-router-dom';

export default function ProtectedRoute({ children, adminOnly=false }) {
  const token = useSelector(s => s.auth.token);
  const user = useSelector(s => s.auth.user);
  if (!token) return <Navigate to="/login" replace />;
  if (adminOnly && !user?.isAdmin) return <Navigate to="/" replace />;
  return children;
}
