
import { useSelector } from 'react-redux';
import { Navigate } from 'react-router-dom';

import StudentDashboard from './StudentDashboard.jsx';
import TeacherDashboard from './TeacherDashboard.jsx';
import ManagerDashboard from './ManagerDashboard.jsx';

function RoleBasedDashboard() {
  const { user } = useSelector((state) => state.auth);

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  switch (user.role) {
    case 'student':
      return <StudentDashboard />;

    case 'teacher':
      return <TeacherDashboard />;

    case 'manager':
      return <ManagerDashboard />;

    default:
      return <Navigate to="/login" replace />;
  }
}

export default RoleBasedDashboard;
