import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { authAPI } from '../../services/api';

export const fetchCurrentUser = createAsyncThunk('auth/fetchMe', async (_, { rejectWithValue }) => {
  const token = localStorage.getItem('accessToken');
  if (!token) return rejectWithValue('No token');
  try {
    const { data } = await authAPI.me();
    return data.data;
  } catch { return rejectWithValue('Failed'); }
});

export const loginUser = createAsyncThunk('auth/login', async (credentials, { rejectWithValue }) => {
  try {
    const { data } = await authAPI.login(credentials);
    localStorage.setItem('accessToken',  data.data.accessToken);
    localStorage.setItem('refreshToken', data.data.refreshToken);
    return data.data.user;
  } catch (e) { return rejectWithValue(e.response?.data?.message || 'Đăng nhập thất bại'); }
});

export const registerUser = createAsyncThunk('auth/register', async (d, { rejectWithValue }) => {
  try {
    const { data } = await authAPI.register(d);
    localStorage.setItem('accessToken',  data.data.accessToken);
    localStorage.setItem('refreshToken', data.data.refreshToken);
    return data.data.user;
  } catch (e) { return rejectWithValue(e.response?.data?.message || 'Đăng ký thất bại'); }
});

export const logoutUser = createAsyncThunk('auth/logout', async () => {
  const refreshToken = localStorage.getItem('refreshToken');
  try { await authAPI.logout(refreshToken); } catch {}
  localStorage.removeItem('accessToken');
  localStorage.removeItem('refreshToken');
});

const authSlice = createSlice({
  name: 'auth',
  initialState: { user: null, loading: false, error: null, initialized: false },
  reducers: {
    setUser: (s, a) => { s.user = a.payload; },
    clearError: (s) => { s.error = null; },
  },
  extraReducers: (b) => {
    // fetchMe
    b.addCase(fetchCurrentUser.fulfilled, (s, a) => { s.user = a.payload; s.initialized = true; });
    b.addCase(fetchCurrentUser.rejected,  (s)    => { s.initialized = true; });
    // login
    b.addCase(loginUser.pending,   (s) => { s.loading = true; s.error = null; });
    b.addCase(loginUser.fulfilled, (s, a) => { s.loading = false; s.user = a.payload; });
    b.addCase(loginUser.rejected,  (s, a) => { s.loading = false; s.error = a.payload; });
    // register
    b.addCase(registerUser.pending,   (s) => { s.loading = true; s.error = null; });
    b.addCase(registerUser.fulfilled, (s, a) => { s.loading = false; s.user = a.payload; });
    b.addCase(registerUser.rejected,  (s, a) => { s.loading = false; s.error = a.payload; });
    // logout
    b.addCase(logoutUser.fulfilled, (s) => { s.user = null; });
  },
});

export const { setUser, clearError } = authSlice.actions;
export default authSlice.reducer;

export const selectUser = (s) => s.auth.user;
export const selectIsAuth = (s) => !!s.auth.user;
export const selectRole = (s) => s.auth.user?.role;
