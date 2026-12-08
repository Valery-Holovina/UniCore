import { useEffect, useMemo, useState } from 'react';
import { useSelector } from 'react-redux';
import { useTranslation } from 'react-i18next';
import {
  getUsers,
  updateUserRole,
  deleteUser,
} from '../api/managerApi';
import './UserManagement.css';

function UserManagement() {
  const { user, token } = useSelector((state) => state.auth);
  const { t } = useTranslation();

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

      setMessage(t('users.roleUpdated'));
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDelete(userId, fullName) {
    const confirmed = window.confirm(
      t('users.deleteConfirm', { name: fullName })
    );

    if (!confirmed) return;

    setError('');
    setMessage('');

    try {
      await deleteUser(token, userId);

      setUsers((currentUsers) =>
        currentUsers.filter((item) => item.id !== userId)
      );

      setMessage(t('users.deleted'));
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
              {t('users.eyebrow')}
            </span>
            <h1>{t('users.title')}</h1>
            <p>{t('users.description')}</p>
          </div>

          <button
            className="manager-refresh-button"
            onClick={loadUsers}
            disabled={isLoading}
          >
            {isLoading
              ? t('announcements.refreshing')
              : `↻ ${t('users.refreshUsers')}`}
          </button>
        </div>

        <div className="manager-table-panel">
          <div className="manager-table-intro">
            <p>{t('users.universityUsers')}</p>
            <span>
              {isLoading
                ? t('common.loading')
                : t('users.userCount', {
                    shown: filteredUsers.length,
                    total: users.length,
                  })}
            </span>
          </div>

          <div className="manager-user-search">
            <label htmlFor="user-email-search">
              {t('users.searchLabel')}
            </label>

            <input
              id="user-email-search"
              type="search"
              value={searchEmail}
              onChange={(event) => setSearchEmail(event.target.value)}
              placeholder={t('users.searchPlaceholder')}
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
            <p className="manager-empty-state">{t('users.loadingUsers')}</p>
          ) : filteredUsers.length === 0 ? (
            <p className="manager-empty-state">
              {users.length === 0
                ? t('users.noUsers')
                : t('users.noUsersMatch')}
            </p>
          ) : (
            <div className="manager-table-scroll">
              <table className="manager-users-table">
                <thead>
                  <tr>
                    <th>{t('users.columns.name')}</th>
                    <th>{t('users.columns.email')}</th>
                    <th>{t('users.columns.role')}</th>
                    <th>{t('common.actions')}</th>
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
                              {t('users.you')}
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
                          aria-label={t('users.roleFor', {
                            name: item.full_name,
                          })}
                          onChange={(event) =>
                            handleRoleChange(item.id, event.target.value)
                          }
                        >
                          <option value="student">
                            {t('common.roles.student')}
                          </option>
                          <option value="teacher">
                            {t('common.roles.teacher')}
                          </option>
                          <option value="manager">
                            {t('common.roles.manager')}
                          </option>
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
                          {t('common.delete')}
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
