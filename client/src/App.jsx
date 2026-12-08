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
import { useTranslation } from 'react-i18next';
import { useDispatch, useSelector } from 'react-redux';
import { restoreSession } from './features/auth/authSlice.js';

import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import RoleBasedDashboard from './pages/RoleBasedDashboard.jsx';
import Profile from './pages/Profile.jsx';
import AppLayout from './components/AppLayout.jsx';
import Announcements from './pages/Announcements.jsx';
import ManagerAnnouncements from './pages/ManagerAnnouncements.jsx';
import './App.css';
import Timetable from './pages/Timetable.jsx';
import Notifications from './pages/Notifications.jsx';
import ForgotPassword from './pages/ForgotPassword.jsx';
import ResetPassword from './pages/ResetPassword.jsx';
import Home from './pages/Home.jsx';
import Grades from './pages/Grades.jsx';
import Achievements from './pages/Achievements.jsx';
import FAQ from './pages/FAQ.jsx';
import Courses from './pages/Courses.jsx';
import UserManagement from './pages/UserManagement.jsx';

function App() {
  const dispatch = useDispatch();
  const { t } = useTranslation();

  const isInitializing = useSelector(
    (state) => state.auth.isInitializing
  );

  const user = useSelector((state) => state.auth.user);

  useEffect(() => {
    dispatch(restoreSession());
  }, [dispatch]);

  if (isInitializing) {
    return <p>{t('app.loadingSession')}</p>;
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />

        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />

        <Route element={<ProtectedRoute />}>
          <Route element={<AppLayout />}>
            <Route
              path="/dashboard"
              element={<RoleBasedDashboard />}
            />
            <Route
  path="/manager/users"
  element={
    user?.role === 'manager'
      ? <UserManagement />
      : <Navigate to="/dashboard" replace />
  }
/>

            <Route
              path="/profile"
              element={<Profile />}
            />

            <Route
              path="/timetable"
              element={<Timetable />}
            />
            <Route path="/notifications" element={<Notifications />} />
            <Route path="/courses" element={<Courses />} />
            <Route path="/grades" element={<Grades />} />
            <Route path="/achievements" element={<Achievements />} />

            <Route
              path="/announcements"
              element={
                user?.role === 'manager'
                  ? <ManagerAnnouncements />
                  : <Announcements />
              }
            />
          <Route path="/faq" element={<FAQ />} />
          </Route>
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
