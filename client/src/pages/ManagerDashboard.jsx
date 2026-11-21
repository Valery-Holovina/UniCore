import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { useTranslation } from 'react-i18next';
import {
  getUsers,
  updateUserRole,
  deleteUser,
  sendStudentInvitation,
} from '../api/managerApi';
import ManagerAnnouncements from './ManagerAnnouncements';
import './footer.css';

function ManagerDashboard() {
  const { user, token } = useSelector((state) => state.auth);
  const { t } = useTranslation();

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

      setInvitationMessage(result.message || t('users.invitationSent'));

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
  const firstName = user?.full_name?.split(' ')[0] || t('common.roles.manager');

  return (
    <div className="dashboard-page">
      <section className="welcome-banner">
        <div className="welcome-copy">
          <span className="section-eyebrow">
            {t('dashboard.manager.eyebrow')}
          </span>
          <h1>{t('dashboard.student.welcome', { name: firstName })}</h1>
          <p>{t('dashboard.manager.description')}</p>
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
            <span className="section-eyebrow">
              {t('dashboard.manager.directory')}
            </span>
            <h2>{t('dashboard.manager.userOverview')}</h2>
          </div>
          <p>{t('dashboard.manager.userOverviewText')}</p>
        </div>

        <div className="study-grid manager-stats">
          <article className="study-card">
            <span className="study-card-icon">◎</span>
            <p className="manager-stat-label">
              {t('dashboard.manager.totalUsers')}
            </p>
            <strong className="manager-stat-number">
              {isLoading ? '—' : users.length}
            </strong>
            <p>{t('dashboard.manager.registeredAccounts')}</p>
          </article>

          <article className="study-card">
            <span className="study-card-icon">▦</span>
            <p className="manager-stat-label">
              {t('dashboard.manager.students')}
            </p>
            <strong className="manager-stat-number">
              {isLoading ? '—' : roleCounts.student || 0}
            </strong>
            <p>{t('dashboard.manager.studentAccounts')}</p>
          </article>

          <article className="study-card">
            <span className="study-card-icon">◇</span>
            <p className="manager-stat-label">
              {t('dashboard.manager.staff')}
            </p>
            <strong className="manager-stat-number">
              {isLoading
                ? '—'
                : (roleCounts.teacher || 0) + (roleCounts.manager || 0)}
            </strong>
            <p>{t('dashboard.manager.staffAccounts')}</p>
          </article>
        </div>
      </section>

      <section className="dashboard-section">
        <div className="section-heading">
          <div>
            <span className="section-eyebrow">
              {t('dashboard.manager.registration')}
            </span>
            <h2>{t('dashboard.manager.inviteStudent')}</h2>
          </div>
          <p>{t('dashboard.manager.inviteStudentText')}</p>
        </div>

        <div className="dashboard-panel invitation-panel">
          <form onSubmit={handleSendInvitation} className="invitation-form">
            <div className="invitation-form-fields">
              <div className="form-group">
                <label htmlFor="student-name">
                  {t('dashboard.manager.studentName')}
                </label>
                <input
                  id="student-name"
                  type="text"
                  value={studentName}
                  onChange={(event) => setStudentName(event.target.value)}
                  placeholder={t('dashboard.manager.studentNamePlaceholder')}
                  maxLength={100}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="student-email">
                  {t('dashboard.manager.studentEmail')}
                </label>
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
              {isSendingInvitation
                ? t('dashboard.manager.sendingInvitation')
                : t('dashboard.manager.sendInvitation')}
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
            {t('dashboard.manager.invitationNote')}
          </p>
        </div>
      </section>

      <section className="dashboard-section">
        <div className="section-heading">
          <div>
            <span className="section-eyebrow">
              {t('dashboard.manager.communication')}
            </span>
            <h2>{t('dashboard.student.announcements')}</h2>
          </div>
        </div>

        <div className="dashboard-panel">
          <ManagerAnnouncements />
        </div>
      </section>

      <footer className="dashboard-footer">
        <span>UniCore</span>
        <span>{t('dashboard.manager.footerCommunity')}</span>
        <span>{t('dashboard.student.footerRights')}</span>
      </footer>
    </div>
  );
}

export default ManagerDashboard;
