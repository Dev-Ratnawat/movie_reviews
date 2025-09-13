import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';

export default function Movies(){
  const [movies, setMovies] = useState([]);
  const [q,setQ]=useState('');
  useEffect(()=>{ fetch(); },[]);
  function fetch(){
    axios.get(`${import.meta.env.VITE_API_BASE || 'http://localhost:5000/api'}/movies?limit=24&q=${encodeURIComponent(q)}`)
      .then(r=>setMovies(r.data.movies || []))
      .catch(()=>{});
  }
  return (
    <div>
      <h2>All Movies</h2>
      <div>
        <input placeholder="Search title..." value={q} onChange={e=>setQ(e.target.value)} />
        <button onClick={fetch}>Search</button>
      </div>
      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(160px,1fr))', gap:12, marginTop:12 }}>
        {movies.map(m=>(
          <div key={m._id} style={{ border:'1px solid #ddd', padding:8 }}>
            <div style={{height:200, background:'#eee'}} />
            <h4><Link to={`/movies/${m._id}`}>{m.title}</Link></h4>
            <div>{m.releaseYear}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
