import { useSelector } from 'react-redux';

function ManagerDashboard() {
  const { user } = useSelector((state) => state.auth);

  return (
    <main>
      <h1>Manager Dashboard</h1>
      <h2>Welcome, {user.full_name}!</h2>

      <section>
        <h3>User Management</h3>
        <p>View and manage university users here.</p>
      </section>

      <section>
        <h3>Course Management</h3>
        <p>Manage university courses here.</p>
      </section>

      <section>
        <h3>University Overview</h3>
        <p>View university activity and statistics here.</p>
      </section>
    </main>
  );
}

export default ManagerDashboard;