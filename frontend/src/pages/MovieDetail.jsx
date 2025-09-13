import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useSelector } from 'react-redux';
import axios from 'axios';

export default function MovieDetail(){
  const { id } = useParams();
  const [movie, setMovie] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [myRating, setMyRating] = useState(5);
  const [myText, setMyText] = useState('');
  const token = useSelector(s => s.auth.token);
  const user = useSelector(s => s.auth.user);

  useEffect(()=>{
    fetch();
  },[id]);

  function fetch(){
    axios.get(`${import.meta.env.VITE_API_BASE || 'http://localhost:5000/api'}/movies/${id}`)
      .then(r=>{
        setMovie(r.data.movie);
        setReviews(r.data.reviews || []);
      })
      .catch(()=>{});
  }

  async function submitReview(){
    try {
      const res = await axios.post(`${import.meta.env.VITE_API_BASE || 'http://localhost:5000/api'}/movies/${id}/reviews`, { rating: myRating, text: myText }, { headers: { Authorization: 'Bearer ' + token }});
      alert(res.data.updated ? 'Review updated' : 'Review created');
      setMyText(''); setMyRating(5);
      fetch();
    } catch (err) {
      alert('Error: ' + (err.response?.data?.message || err.message));
    }
  }

  async function deleteReview(reviewId){
    if (!confirm('Delete review?')) return;
    await axios.delete(`${import.meta.env.VITE_API_BASE || 'http://localhost:5000/api'}/movies/${id}/reviews/${reviewId}`, { headers: { Authorization: 'Bearer ' + token }});
    fetch();
  }

  async function editReview(review){
    const newText = prompt('Edit review text', review.text || '');
    const newRating = parseInt(prompt('Edit rating 1-5', review.rating), 10);
    if (isNaN(newRating) || newRating < 1 || newRating > 5) return alert('Invalid rating');
    await axios.put(`${import.meta.env.VITE_API_BASE || 'http://localhost:5000/api'}/movies/${id}/reviews/${review._id}`, { rating: newRating, text: newText }, { headers: { Authorization: 'Bearer ' + token }});
    fetch();
  }

  if(!movie) return <p>Loading...</p>;
  return (
    <div>
      <h2>{movie.title} ({movie.releaseYear})</h2>
      <div style={{ display:'flex', gap:20 }}>
        <div style={{ width:240, height:360, background:'#eee' }} />
        <div>
          <p>{movie.synopsis}</p>
          <p>Director: {movie.director}</p>
          <p>Rating: {movie.averageRating} ({movie.ratingsCount} reviews)</p>
        </div>
      </div>
      <section>
        <h3>Reviews</h3>
        {reviews.length===0 && <p>No reviews yet</p>}
        {reviews.map(r=>(
          <div key={r._id} style={{ borderTop:'1px solid #ddd', paddingTop:8, marginTop:8 }}>
            <strong>{r.user?.username}</strong> - {r.rating}⭐
            <p>{r.text}</p>
            {user && (user.id === r.user?._id || user.isAdmin) && (
              <div>
                <button onClick={()=>editReview(r)}>Edit</button>
                <button onClick={()=>deleteReview(r._id)}>Delete</button>
              </div>
            )}
          </div>
        ))}
      </section>

      {token ? (
        <section style={{ marginTop:20 }}>
          <h3>Submit / Update your review</h3>
          <div>
            <label>Rating: </label>
            <input type="number" min="1" max="5" value={myRating} onChange={e=>setMyRating(Number(e.target.value))} />
          </div>
          <div>
            <textarea placeholder="Your review..." value={myText} onChange={e=>setMyText(e.target.value)} />
          </div>
          <button onClick={submitReview}>Submit</button>
        </section>
      ) : <p>Please login to write a review.</p>}
    </div>
  );
}
