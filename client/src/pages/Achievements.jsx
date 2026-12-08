import { useSelector } from 'react-redux';
import { Navigate } from 'react-router-dom';

import StudentAchievements from './StudentAchievements.jsx';
import StaffAchievements from './StaffAchievements.jsx';
import './Grades.css';
import './Achievements.css';

function Achievements() {
  const { user } = useSelector((state) => state.auth);

  switch (user?.role) {
    case 'student':
      return <StudentAchievements />;

    case 'teacher':
    case 'manager':
      return <StaffAchievements />;

    default:
      return <Navigate to="/login" replace />;
  }
}

export default Achievements;
