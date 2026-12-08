import { useSelector } from 'react-redux';
import { Navigate } from 'react-router-dom';

import StudentGrades from './StudentGrades.jsx';
import TeacherGrades from './TeacherGrades.jsx';
import ManagerGrades from './ManagerGrades.jsx';
import './Grades.css';

function Grades() {
  const { user } = useSelector((state) => state.auth);

  switch (user?.role) {
    case 'student':
      return <StudentGrades />;

    case 'teacher':
      return <TeacherGrades />;

    case 'manager':
      return <ManagerGrades />;

    default:
      return <Navigate to="/login" replace />;
  }
}

export default Grades;
