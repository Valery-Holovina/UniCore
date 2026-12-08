import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import {
  loginUser,
  getCurrentUser,
  logoutUser,
} from '../../api/authApi.js';


export const login = createAsyncThunk(
  'auth/login',
  async (credentials, { rejectWithValue }) => {
    try {
      return await loginUser(credentials);
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const restoreSession = createAsyncThunk(
  'auth/restoreSession',
  async (_, { rejectWithValue }) => {
    const token = localStorage.getItem('token');

    if (!token) {
      return null;
    }

    try {
      const user = await getCurrentUser(token);
      return { token, user };
    } catch (error) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');

      return rejectWithValue(error.message);
    }
  }
);

export const logoutSession = createAsyncThunk(
  'auth/logoutSession',
  async (_, { getState, rejectWithValue }) => {
    const token = getState().auth.token;

    if (!token) return;

    try {
      await logoutUser(token);
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);


const initialState = {
  user: null,
  token: null,
  isAuthenticated: false,
  isLoading: false,
  isInitializing: true,
  error: null,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setCredentials: (state, action) => {
      state.user = action.payload.user;
      state.token = action.payload.token;
      state.isAuthenticated = true;
      state.error = null;
    },

   logout: (state) => {
  state.user = null;
  state.token = null;
  state.isAuthenticated = false;
  state.isLoading = false;
  state.isInitializing = false;
  state.error = null;

  localStorage.removeItem('user');
  localStorage.removeItem('token');
},
updateUser: (state, action) => {
  state.user = {
    ...state.user,
    ...action.payload,
  };

  localStorage.setItem('user', JSON.stringify(state.user));
},
  },

  extraReducers: (builder) => {
    builder

    // for login
      .addCase(login.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(login.fulfilled, (state, action) => {
  state.isLoading = false;
  state.user = action.payload.user;
  state.token = action.payload.token;
  state.isAuthenticated = true;
  state.error = null;

  localStorage.setItem('user', JSON.stringify(action.payload.user));
  localStorage.setItem('token', action.payload.token);
})
      .addCase(login.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload || 'Login failed';
      })


      // for restoreSession
      .addCase(restoreSession.pending, (state) => {
  state.isInitializing = true;
})
.addCase(restoreSession.fulfilled, (state, action) => {
  state.isInitializing = false;

  if (action.payload) {
    state.user = action.payload.user;
    state.token = action.payload.token;
    state.isAuthenticated = true;
  }
})
.addCase(restoreSession.rejected, (state) => {
  state.isInitializing = false;
  state.user = null;
  state.token = null;
  state.isAuthenticated = false;
})


// for logout
.addCase(logoutSession.fulfilled, (state) => {
  state.user = null;
  state.token = null;
  state.isAuthenticated = false;
  state.isLoading = false;
  state.isInitializing = false;
  state.error = null;

  localStorage.removeItem('user');
  localStorage.removeItem('token');
})
.addCase(logoutSession.rejected, (state) => {
  state.user = null;
  state.token = null;
  state.isAuthenticated = false;
  state.isLoading = false;
  state.isInitializing = false;
  state.error = null;

  localStorage.removeItem('user');
  localStorage.removeItem('token');
});

      

  },
});
export const { setCredentials, updateUser, logout } = authSlice.actions;

export default authSlice.reducer;