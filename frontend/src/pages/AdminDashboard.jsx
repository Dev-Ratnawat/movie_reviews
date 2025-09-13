import React from 'react';
import { Link } from 'react-router-dom';

export default function AdminDashboard(){
  return (
    <div>
      <h2>Admin Dashboard</h2>
      <ul>
        <li><Link to="/admin/movies">Manage Movies</Link></li>
        <li><Link to="/admin/users">Manage Users</Link></li>
      </ul>
      <p>Use the backend TMDB import script to populate movies: <code>node src/utils/importFromTMDB.js</code></p>
    </div>
  );
}
