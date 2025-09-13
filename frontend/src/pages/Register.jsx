import React, { useState } from 'react';
import { useDispatch } from 'react-redux';
import { register } from '../features/auth/authSlice';
import { useNavigate } from 'react-router-dom';

export default function Register(){
  const [username,setUsername]=useState(''); const [email,setEmail]=useState(''); const [password,setPassword]=useState('');
  const dispatch = useDispatch(); const navigate = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    try {
      await dispatch(register({ username, email, password })).unwrap();
      navigate('/');
    } catch (err) {
      alert('Register failed');
    }
  };

  return (
    <form onSubmit={submit}>
      <h2>Register</h2>
      <div><input placeholder="Username" value={username} onChange={e=>setUsername(e.target.value)} /></div>
      <div><input placeholder="Email" value={email} onChange={e=>setEmail(e.target.value)} /></div>
      <div><input placeholder="Password" type="password" value={password} onChange={e=>setPassword(e.target.value)} /></div>
      <button type="submit">Register</button>
    </form>
  );
}
