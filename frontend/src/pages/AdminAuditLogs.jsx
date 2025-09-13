import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useSelector } from 'react-redux';
import Spinner from '../components/Spinner';

const API = import.meta.env.VITE_API_BASE || 'http://localhost:5000/api';

export default function AdminAuditLogs(){
  const token = useSelector(s => s.auth.token);
  const [logs, setLogs] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(false);

  useEffect(()=>{ fetchLogs(); },[page]);

  function fetchLogs(){
    setLoading(true);
    axios.get(`${API}/admin/audit-logs?page=${page}&limit=20`, { headers: { Authorization: 'Bearer ' + token }})
      .then(r=>{ setLogs(r.data.logs || []); setTotalPages(r.data.totalPages || 1); })
      .catch(()=>{ alert('Failed to fetch logs'); })
      .finally(()=>setLoading(false));
  }

  return (
    <div>
      <h2>Admin - Audit Logs</h2>
      {loading ? <Spinner/> : null}
      <table style={{ width:'100%', borderCollapse:'collapse' }}>
        <thead><tr><th>When</th><th>Admin</th><th>Action</th><th>Target</th><th>Details</th></tr></thead>
        <tbody>
          {logs.map(l=>(
            <tr key={l._id} style={{ borderTop:'1px solid #eee' }}>
              <td>{new Date(l.createdAt).toLocaleString()}</td>
              <td>{l.adminId?.username}</td>
              <td>{l.action}</td>
              <td>{l.targetType} / {l.targetId}</td>
              <td><pre style={{ whiteSpace:'pre-wrap' }}>{JSON.stringify(l.details)}</pre></td>
            </tr>
          ))}
        </tbody>
      </table>
      <div style={{ marginTop:10 }}>
        <button disabled={page<=1} onClick={()=>setPage(p=>Math.max(1,p-1))}>Prev</button>
        <span style={{ margin: '0 8px' }}>Page {page} / {totalPages}</span>
        <button disabled={page>=totalPages} onClick={()=>setPage(p=>Math.min(totalPages,p+1))}>Next</button>
      </div>
    </div>
  );
}
