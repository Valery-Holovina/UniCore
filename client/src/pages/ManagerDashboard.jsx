
import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import {
  getUsers,
  updateUserRole,
  deleteUser,
} from '../api/managerApi';

function ManagerDashboard() {
  const { user, token } = useSelector((state) => state.auth);

  const [users, setUsers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  async function loadUsers() {
    setIsLoading(true);
    setError('');

    try {
      const data = await getUsers(token);
      setUsers(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    if (token) {
      loadUsers();
    }
  }, [token]);

  async function handleRoleChange(userId, role) {
    setError('');
    setMessage('');

    try {
      const updatedUser = await updateUserRole(token, userId, role);

      setUsers((currentUsers) =>
        currentUsers.map((item) =>
          item.id === updatedUser.id ? updatedUser : item
        )
      );

      setMessage('User role updated successfully.');
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDelete(userId, fullName) {
    const confirmed = window.confirm(
      `Are you sure you want to delete ${fullName}?`
    );

    if (!confirmed) return;

    setError('');
    setMessage('');

    try {
      await deleteUser(token, userId);

      setUsers((currentUsers) =>
        currentUsers.filter((item) => item.id !== userId)
      );

      setMessage('User deleted successfully.');
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <main>
      <h1>Manager Dashboard</h1>
      <h2>Welcome, {user?.full_name}!</h2>

      <section>
        <h3>User Management</h3>
        <p>View and manage university users here.</p>

        <button onClick={loadUsers} disabled={isLoading}>
          Refresh users
        </button>

        {error && <p role="alert">{error}</p>}
        {message && <p role="status">{message}</p>}

        {isLoading ? (
          <p>Loading users...</p>
        ) : (
          <div>
            {users.length === 0 ? (
              <p>No users found.</p>
            ) : (
              <table>
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Role</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {users.map((item) => (
                    <tr key={item.id}>
                      <td>{item.full_name}</td>
                      <td>{item.email}</td>
                      <td>
                        <select
                          value={item.role}
                          disabled={item.id === user?.id}
                          onChange={(event) =>
                            handleRoleChange(item.id, event.target.value)
                          }
                        >
                          <option value="student">Student</option>
                          <option value="teacher">Teacher</option>
                          <option value="manager">Manager</option>
                        </select>
                      </td>
                      <td>
                        <button
                          onClick={() =>
                            handleDelete(item.id, item.full_name)
                          }
                          disabled={item.id === user?.id}
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}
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
