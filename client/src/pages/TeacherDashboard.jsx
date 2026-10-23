import { useSelector } from 'react-redux';

function TeacherDashboard() {
  const { user } = useSelector((state) => state.auth);

  return (
    <main>
      <h1>Teacher Dashboard</h1>
      <h2>Welcome, {user.full_name}!</h2>

      <section>
        <h3>My Courses</h3>
        <p>Your teaching courses will appear here.</p>
      </section>

      <section>
        <h3>Assignments</h3>
        <p>Create and manage student assignments here.</p>
      </section>

      <section>
        <h3>Student Results</h3>
        <p>Student grades and progress will appear here.</p>
      </section>
    </main>
  );
}

export default TeacherDashboard;