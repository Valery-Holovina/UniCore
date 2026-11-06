
import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import {
  getUsers,
  updateUserRole,
  deleteUser,
  sendStudentInvitation,
} from '../api/managerApi';
import ManagerAnnouncements from './ManagerAnnouncements';

function ManagerDashboard() {
  const { user, token } = useSelector((state) => state.auth);

  const [users, setUsers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const [studentName, setStudentName] = useState('');
const [studentEmail, setStudentEmail] = useState('');
const [isSendingInvitation, setIsSendingInvitation] = useState(false);
const [invitationMessage, setInvitationMessage] = useState('');
const [invitationError, setInvitationError] = useState('');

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

  async function handleSendInvitation(event) {
  event.preventDefault();

  setInvitationError('');
  setInvitationMessage('');

  setIsSendingInvitation(true);

  try {
    const result = await sendStudentInvitation(token, {
      full_name: studentName.trim(),
      email: studentEmail.trim(),
    });

    setInvitationMessage(
      result.message || 'Invitation sent successfully!'
    );

    setStudentName('');
    setStudentEmail('');
  } catch (err) {
    setInvitationError(err.message);
  } finally {
    setIsSendingInvitation(false);
  }
}
  const roleCounts = users.reduce(
    (counts, item) => {
      counts[item.role] = (counts[item.role] || 0) + 1;
      return counts;
    },
    {}
  );

  return (
    <div className="dashboard-page">
      <section className="welcome-banner">
        <div className="welcome-copy">
          <span className="section-eyebrow">ADMINISTRATION WORKSPACE</span>
          <h1>Welcome back, {user?.full_name?.split(' ')[0] || 'Manager'}!</h1>
          <p>
            Oversee university users, publish announcements, and keep
            your university workspace organized.
          </p>
        </div>

        <div className="welcome-decoration" aria-hidden="true">
          <div className="welcome-decoration-inner">
            <span>U</span>
          </div>
        </div>
      </section>

      <section className="dashboard-section">
        <div className="section-heading">
          <div>
            <span className="section-eyebrow">UNIVERSITY DIRECTORY</span>
            <h2>User overview</h2>
          </div>
          <p>Manage accounts and access roles.</p>
        </div>

        <div className="study-grid manager-stats">
          <article className="study-card">
            <span className="study-card-icon">◎</span>
            <p className="manager-stat-label">Total users</p>
            <strong className="manager-stat-number">
              {isLoading ? '—' : users.length}
            </strong>
            <p>Registered accounts</p>
          </article>

          <article className="study-card">
            <span className="study-card-icon">▦</span>
            <p className="manager-stat-label">Students</p>
            <strong className="manager-stat-number">
              {isLoading ? '—' : roleCounts.student || 0}
            </strong>
            <p>Student accounts</p>
          </article>

          <article className="study-card">
            <span className="study-card-icon">◇</span>
            <p className="manager-stat-label">Teachers and managers</p>
            <strong className="manager-stat-number">
              {isLoading
                ? '—'
                : (roleCounts.teacher || 0) + (roleCounts.manager || 0)}
            </strong>
            <p>Staff and administration</p>
          </article>
        </div>
      </section>

      <section className="dashboard-section">
  <div className="section-heading">
    <div>
      <span className="section-eyebrow">ACCOUNT REGISTRATION</span>
      <h2>Invite a student</h2>
    </div>
    <p>Send an invitation to create a student account.</p>
  </div>

  <div className="dashboard-panel invitation-panel">
    <form onSubmit={handleSendInvitation} className="invitation-form">
      <div className="invitation-form-fields">
        <div className="form-group">
          <label htmlFor="student-name">Student's full name</label>
          <input
            id="student-name"
            type="text"
            value={studentName}
            onChange={(event) => setStudentName(event.target.value)}
            placeholder="Enter full name"
            maxLength={100}
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="student-email">Student's email</label>
          <input
            id="student-email"
            type="email"
            value={studentEmail}
            onChange={(event) => setStudentEmail(event.target.value)}
            placeholder="student@example.com"
            maxLength={254}
            required
          />
        </div>
      </div>

      <button
        type="submit"
        className="manager-refresh-button"
        disabled={isSendingInvitation || !token}
      >
        {isSendingInvitation ? 'Sending invitation…' : 'Send invitation'}
      </button>

      {invitationError && (
        <p className="manager-feedback manager-feedback-error" role="alert">
          {invitationError}
        </p>
      )}

      {invitationMessage && (
        <p className="manager-feedback manager-feedback-success" role="status">
          {invitationMessage}
        </p>
      )}
    </form>

    <p className="invitation-note">
      The student will receive an email containing a registration link.
      The link expires after 24 hours.
    </p>
  </div>
</section>

      <section className="dashboard-section">
        <div className="section-heading">
          <div>
            <span className="section-eyebrow">COMMUNICATION</span>
            <h2>University announcements</h2>
          </div>
        </div>

        <div className="dashboard-panel">
          <ManagerAnnouncements />
        </div>
      </section>

      <section className="dashboard-section">
        <div className="section-heading manager-users-heading">
          <div>
            <span className="section-eyebrow">ACCOUNT ADMINISTRATION</span>
            <h2>User management</h2>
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
            <p>View registered users and update their roles.</p>
            <span>{isLoading ? 'Loading…' : `${users.length} users`}</span>
          </div>

          {error && (
            <p className="manager-feedback manager-feedback-error" role="alert">
              {error}
            </p>
          )}

          {message && (
            <p className="manager-feedback manager-feedback-success" role="status">
              {message}
            </p>
          )}

          {isLoading ? (
            <p className="manager-empty-state">Loading users…</p>
          ) : users.length === 0 ? (
            <p className="manager-empty-state">No users found.</p>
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
                  {users.map((item) => (
                    <tr key={item.id}>
                      <td>
                        <div className="manager-person">
                          <span className="manager-person-avatar">
                            {item.full_name?.charAt(0)?.toUpperCase() || 'U'}
                          </span>
                          <strong>{item.full_name}</strong>
                          {item.id === user?.id && (
                            <span className="manager-you-label">You</span>
                          )}
                        </div>
                      </td>

                      <td className="manager-email">{item.email}</td>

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

      <section className="dashboard-section">
        <div className="section-heading">
          <div>
            <span className="section-eyebrow">FUTURE DEVELOPMENT</span>
            <h2>More management tools</h2>
          </div>
        </div>

        <div className="study-grid">
          <article className="study-card">
            <span className="study-card-icon">▤</span>
            <h3>Course management</h3>
            <p>Course administration can be added when course management is implemented.</p>
          </article>

          <article className="study-card">
            <span className="study-card-icon">◷</span>
            <h3>University activity</h3>
            <p>University-wide activity statistics can be added when relevant data is available.</p>
          </article>
        </div>
      </section>
    </div>
  );
}

export default ManagerDashboard;

