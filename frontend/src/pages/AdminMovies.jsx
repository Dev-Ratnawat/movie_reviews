import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useSelector } from 'react-redux';
import Modal from '../components/Modal';
import Toast from '../components/Toast';
import Spinner from '../components/Spinner';

const API = import.meta.env.VITE_API_BASE || 'http://localhost:5000/api';

export default function AdminMovies(){
  const token = useSelector(s => s.auth.token);
  const user = useSelector(s => s.auth.user);
  const [movies, setMovies] = useState([]);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ title:'', synopsis:'', releaseYear:'' });
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState('');
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [toDelete, setToDelete] = useState(null);

  useEffect(()=>{ fetchMovies(); },[]);

  function fetchMovies(){
    setLoading(true);
    axios.get(`${API}/movies?limit=200`).then(r=>setMovies(r.data.movies || [])).catch(()=>{}).finally(()=>setLoading(false));
  }

  async function save(){
    try {
      setLoading(true);
      if (!editing) {
        await axios.post(`${API}/movies`, form, { headers: { Authorization: 'Bearer ' + token }});
        setToast('Created');
      } else {
        await axios.put(`${API}/movies/${editing}`, form, { headers: { Authorization: 'Bearer ' + token }});
        setToast('Updated');
      }
      setForm({ title:'', synopsis:'', releaseYear:''});
      setEditing(null);
      fetchMovies();
    } catch (err) {
      alert('Error: ' + (err.response?.data?.message || err.message));
    } finally { setLoading(false); }
  }

  function confirmDelete(m){
    setToDelete(m); setConfirmOpen(true);
  }

  async function doDelete(){
    try {
      setLoading(true);
      await axios.delete(`${API}/movies/${toDelete._id}`, { headers: { Authorization: 'Bearer ' + token }});
      setToast('Deleted movie');
      setConfirmOpen(false);
      fetchMovies();
    } catch (err) {
      alert('Delete failed');
    } finally { setLoading(false); }
  }

  function edit(m){
    setEditing(m._id);
    setForm({ title: m.title || '', synopsis: m.synopsis || '', releaseYear: m.releaseYear || '' });
  }

  if (!user || !user.isAdmin) return <p>Access denied.</p>;

  return (
    <div>
      <h2>Admin - Movies</h2>
      {loading ? <Spinner/> : null}
      <div style={{ display:'flex', gap:20 }}>
        <div style={{ flex:1 }}>
          <h3>{editing ? 'Edit' : 'Create'} Movie</h3>
          <div><input placeholder="Title" value={form.title} onChange={e=>setForm({...form, title:e.target.value})} /></div>
          <div><input placeholder="Release Year" value={form.releaseYear} onChange={e=>setForm({...form, releaseYear:e.target.value})} /></div>
          <div><textarea placeholder="Synopsis" value={form.synopsis} onChange={e=>setForm({...form, synopsis:e.target.value})} /></div>
          <button onClick={save}>{editing ? 'Update' : 'Create'}</button>
          {editing && <button onClick={()=>{ setEditing(null); setForm({ title:'', synopsis:'', releaseYear:'' }); }}>Cancel</button>}
        </div>
        <div style={{ flex:2 }}>
          <h3>Movies</h3>
          <ul>
            {movies.map(m=>(
              <li key={m._id} style={{ borderBottom:'1px solid #ddd', padding:8 }}>
                <strong>{m.title}</strong> ({m.releaseYear}) - {m.averageRating}⭐
                <div>
                  <button onClick={()=>edit(m)}>Edit</button>
                  <button onClick={()=>confirmDelete(m)}>Delete</button>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <Modal open={confirmOpen} title="Confirm delete" onClose={()=>setConfirmOpen(false)}>
        <p>Are you sure you want to delete <strong>{toDelete?.title}</strong>?</p>
        <div style={{ display:'flex', gap:8 }}>
          <button onClick={doDelete}>Yes, delete</button>
          <button onClick={()=>setConfirmOpen(false)}>Cancel</button>
        </div>
      </Modal>
      <Toast message={toast} onClose={()=>setToast('')} />
    </div>
  );
}
