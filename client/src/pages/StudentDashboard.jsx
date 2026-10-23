import { useSelector } from 'react-redux';

function StudentDashboard() {
  const { user } = useSelector((state) => state.auth);

  return (
    <main>
      <h1>Student Dashboard</h1>
      <h2>Welcome, {user.full_name}!</h2>

      <section>
        <h3>My Courses</h3>
        <p>Your enrolled courses will appear here.</p>
      </section>

      <section>
        <h3>My Assignments</h3>
        <p>Your assignments will appear here.</p>
      </section>

      <section>
        <h3>My Grades</h3>
        <p>Your grades will appear here.</p>
      </section>
    </main>
  );
}

export default StudentDashboard;