
import { useEffect, useMemo, useState } from 'react';
import { useSelector } from 'react-redux';
import {
  getUsers,
  updateUserRole,
  deleteUser,
} from '../api/managerApi';
import './UserManagement.css';

function UserManagement() {
  const { user, token } = useSelector((state) => state.auth);

  const [users, setUsers] = useState([]);
  const [searchEmail, setSearchEmail] = useState('');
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

  const filteredUsers = useMemo(() => {
    const search = searchEmail.trim().toLowerCase();

    if (!search) return users;

    return users.filter((item) =>
      item.email?.toLowerCase().includes(search)
    );
  }, [users, searchEmail]);

  return (
    <div className="dashboard-page">
      <section className="dashboard-section">
        <div className="section-heading manager-users-heading">
          <div>
            <span className="section-eyebrow">
              ACCOUNT ADMINISTRATION
            </span>
            <h1>User management</h1>
            <p>View registered users and manage their accounts.</p>
          </div>

          <button
            className="manager-refresh-button"
            onClick={loadUsers}
            disabled={isLoading}
          >
            {isLoading ? 'Refreshing…' : '↻ Refresh users'}
          </button>
        </div>

        <div className="manager-table-panel">
          <div className="manager-table-intro">
            <p>University users</p>
            <span>
              {isLoading
                ? 'Loading…'
                : `${filteredUsers.length} of ${users.length} users`}
            </span>
          </div>

          <div className="manager-user-search">
            <label htmlFor="user-email-search">
              Search users by email
            </label>

            <input
              id="user-email-search"
              type="search"
              value={searchEmail}
              onChange={(event) => setSearchEmail(event.target.value)}
              placeholder="Enter an email address..."
            />
          </div>

          {error && (
            <p
              className="manager-feedback manager-feedback-error"
              role="alert"
            >
              {error}
            </p>
          )}

          {message && (
            <p
              className="manager-feedback manager-feedback-success"
              role="status"
            >
              {message}
            </p>
          )}

          {isLoading ? (
            <p className="manager-empty-state">Loading users…</p>
          ) : filteredUsers.length === 0 ? (
            <p className="manager-empty-state">
              {users.length === 0
                ? 'No users found.'
                : 'No users match this email search.'}
            </p>
          ) : (
            <div className="manager-table-scroll">
              <table className="manager-users-table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Role</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredUsers.map((item) => (
                    <tr key={item.id}>
                      <td>
                        <div className="manager-person">
                          <span className="manager-person-avatar">
                            {item.full_name?.charAt(0)?.toUpperCase() || 'U'}
                          </span>

                          <strong>{item.full_name}</strong>

                          {item.id === user?.id && (
                            <span className="manager-you-label">
                              You
                            </span>
                          )}
                        </div>
                      </td>

                      <td className="manager-email">
                        {item.email}
                      </td>

                      <td>
                        <select
                          className="manager-role-select"
                          value={item.role}
                          disabled={item.id === user?.id}
                          aria-label={`Role for ${item.full_name}`}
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
                          className="manager-delete-button"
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
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

export default UserManagement;
