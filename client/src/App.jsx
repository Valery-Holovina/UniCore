// npm create vite@latest client -- --template react
// cd client
// npm install
// npm install @reduxjs/toolkit react-redux react-router-dom



import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from 'react-router-dom';
import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { restoreSession } from './features/auth/authSlice.js';

import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import Dashboard from './pages/Dashboard.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import RoleBasedDashboard from './pages/RoleBasedDashboard.jsx';

function App() {
  const dispatch = useDispatch();

const isInitializing = useSelector(
  (state) => state.auth.isInitializing
);

useEffect(() => {
  dispatch(restoreSession());
}, [dispatch]);

if (isInitializing) {
  return <p>Loading session...</p>;
}

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/login" replace />} />

        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        <Route element={<ProtectedRoute />}>
          <Route path="/dashboard" element={<RoleBasedDashboard />}
/>
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;

