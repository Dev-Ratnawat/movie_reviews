import React from 'react';
import { Routes, Route, Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import Home from './pages/Home';
import Movies from './pages/Movies';
import MovieDetail from './pages/MovieDetail';
import Login from './pages/Login';
import Register from './pages/Register';
import AdminDashboard from './pages/AdminDashboard';
import AdminMovies from './pages/AdminMovies';
import AdminUsers from './pages/AdminUsers';
import AdminAuditLogs from './pages/AdminAuditLogs';
import ProtectedRoute from './components/ProtectedRoute';

export default function App() {
  const user = useSelector(s => s.auth.user);

  return (
    <div style={{ fontFamily: 'Arial, sans-serif', padding: 20 }}>
      <header style={{ marginBottom: 20 }}>
        <h1><Link to="/">Movie Review</Link></h1>
        {/* navigation */}
        <nav>
          <Link to="/movies">Browse</Link> | <Link to="/login">Login</Link> | <Link to="/register">Register</Link>
          {user?.isAdmin && (
            <span> | <Link to="/admin">Admin</Link></span>
          )}
        </nav>
      </header>

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/movies" element={<Movies />} />
        <Route path="/movies/:id" element={<MovieDetail />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* admin-only routes */}
        <Route path="/admin" element={<ProtectedRoute adminOnly><AdminDashboard/></ProtectedRoute>} />
        <Route path="/admin/movies" element={<ProtectedRoute adminOnly><AdminMovies/></ProtectedRoute>} />
        <Route path="/admin/users" element={<ProtectedRoute adminOnly><AdminUsers/></ProtectedRoute>} />
        <Route path="/admin/audit-logs" element={<ProtectedRoute adminOnly><AdminAuditLogs/></ProtectedRoute>} />
      </Routes>
    </div>
  );
}
