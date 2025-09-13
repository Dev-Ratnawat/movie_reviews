import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';

export default function Home(){
  const [movies, setMovies] = useState([]);
  const [loading,setLoading]=useState(true);
  useEffect(()=>{
    axios.get(`${import.meta.env.VITE_API_BASE || 'http://localhost:5000/api'}/movies?limit=6`)
      .then(r=>setMovies(r.data.movies || []))
      .catch(()=>{})
      .finally(()=>setLoading(false));
  },[]);
  return (
    <div>
      <h2>Featured</h2>
      {loading ? <p>Loading...</p> : (
        <div style={{ display:'flex', gap:12, flexWrap:'wrap' }}>
          {movies.map(m=>(
            <div key={m._id} style={{ width:150, border:'1px solid #ddd', padding:8 }}>
              <div style={{height:200, background:'#eee'}}>{m.title}</div>
              <h4><Link to={`/movies/${m._id}`}>{m.title}</Link></h4>
              <div>Rating: {m.averageRating || 0}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
