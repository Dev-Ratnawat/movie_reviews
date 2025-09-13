import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';

const API = import.meta.env.VITE_API_BASE || 'http://localhost:5000/api';

export const register = createAsyncThunk('auth/register', async (data) => {
  const res = await axios.post(`${API}/auth/register`, data);
  return res.data;
});

export const login = createAsyncThunk('auth/login', async (data) => {
  const res = await axios.post(`${API}/auth/login`, data);
  return res.data;
});

const tokenFromStorage = localStorage.getItem('token') || null;
const userFromStorage = localStorage.getItem('user') ? JSON.parse(localStorage.getItem('user')) : null;

const slice = createSlice({
  name: 'auth',
  initialState: { token: tokenFromStorage, user: userFromStorage, status: 'idle', error: null },
  reducers: {
    logout(state) {
      state.token = null;
      state.user = null;
      localStorage.removeItem('token');
      localStorage.removeItem('user');
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(register.fulfilled, (s, a) => {
        s.token = a.payload.token; s.user = a.payload.user;
        localStorage.setItem('token', a.payload.token); localStorage.setItem('user', JSON.stringify(a.payload.user));
      })
      .addCase(login.fulfilled, (s, a) => {
        s.token = a.payload.token; s.user = a.payload.user;
        localStorage.setItem('token', a.payload.token); localStorage.setItem('user', JSON.stringify(a.payload.user));
      });
  }
});

export const { logout } = slice.actions;
export default slice.reducer;
