import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useSelector } from 'react-redux';
import Modal from '../components/Modal';
import Toast from '../components/Toast';
import Spinner from '../components/Spinner';

const API = import.meta.env.VITE_API_BASE || 'http://localhost:5000/api';

export default function AdminUsers(){
  const token = useSelector(s => s.auth.token);
  const user = useSelector(s => s.auth.user);
  const [users, setUsers] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [search, setSearch] = useState('');
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [toast, setToast] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(()=>{ fetchUsers(); },[page]);

  function fetchUsers(){
    setLoading(true);
    axios.get(`${API}/admin/users?page=${page}&limit=10&search=${encodeURIComponent(search)}`, { headers: { Authorization: 'Bearer ' + token }})
      .then(r=>{
        setUsers(r.data.users || []);
        setTotalPages(r.data.totalPages || 1);
      })
      .catch(e=>{ console.error(e); alert('Failed to fetch users (are you admin?)'); })
      .finally(()=>setLoading(false));
  }

  function onSearch(e){
    e.preventDefault();
    setPage(1);
    fetchUsers();
  }

  function confirmDelete(u){
    setSelectedUser(u);
    setConfirmOpen(true);
  }

  async function doDelete(){
    try {
      setLoading(true);
      await axios.delete(`${API}/admin/users/${selectedUser._id}`, { headers: { Authorization: 'Bearer ' + token }});
      setToast('User deleted');
      setConfirmOpen(false);
      fetchUsers();
    } catch (err) {
      alert('Delete failed');
    } finally { setLoading(false); }
  }

  if (!user || !user.isAdmin) return <p>Access denied.</p>;

  return (
    <div>
      <h2>Admin - Users</h2>
      <form onSubmit={onSearch}>
        <input placeholder="Search username or email..." value={search} onChange={e=>setSearch(e.target.value)} />
        <button>Search</button>
      </form>
      {loading ? <Spinner/> : (
        <div>
          <ul>
            {users.map(u=>(
              <li key={u._id} style={{ borderBottom:'1px solid #ddd', padding:8 }}>
                <strong>{u.username}</strong> - {u.email} - Admin: {u.isAdmin ? 'Yes' : 'No'}
                <div>
                  <button onClick={()=>confirmDelete(u)}>Delete</button>
                </div>
              </li>
            ))}
          </ul>
          <div style={{ marginTop:10 }}>
            <button disabled={page<=1} onClick={()=>setPage(p=>Math.max(1,p-1))}>Prev</button>
            <span style={{ margin: '0 8px' }}>Page {page} / {totalPages}</span>
            <button disabled={page>=totalPages} onClick={()=>setPage(p=>Math.min(totalPages,p+1))}>Next</button>
          </div>
        </div>
      )}
      <Modal open={confirmOpen} title="Confirm delete" onClose={()=>setConfirmOpen(false)}>
        <p>Are you sure you want to delete <strong>{selectedUser?.username}</strong>?</p>
        <div style={{ display:'flex', gap:8 }}>
          <button onClick={doDelete}>Yes, delete</button>
          <button onClick={()=>setConfirmOpen(false)}>Cancel</button>
        </div>
      </Modal>
      <Toast message={toast} onClose={()=>setToast('')} />
    </div>
  );
}
