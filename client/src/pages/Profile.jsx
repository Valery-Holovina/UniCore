import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useTranslation } from 'react-i18next';
import { updateProfile } from '../api/profileApi';
import { updateUser } from '../features/auth/authSlice.js';

function Profile() {
  const dispatch = useDispatch();
  const { user, token } = useSelector((state) => state.auth);
  const { t } = useTranslation();

  const [fullName, setFullName] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const email = user?.email || '';

  useEffect(() => {
    setFullName(user?.full_name || user?.fullName || user?.name || '');
  }, [user]);

  if (!user) {
    return (
      <section className="profile-page">
        <h2>{t('profile.title')}</h2>
        <p>{t('profile.unavailable')}</p>
      </section>
    );
  }

  const role = user.role
    ? t(`common.roles.${user.role}`, {
        defaultValue:
          user.role.charAt(0).toUpperCase() + user.role.slice(1),
      })
    : t('profile.roleUser');

  const initials = (fullName || 'U')
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('');

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setMessage('');

    if (!fullName.trim()) {
      setError(t('profile.nameRequired'));
      return;
    }

    setIsSaving(true);

    try {
      const updatedUser = await updateProfile(token, {
        full_name: fullName.trim(),
      });

      setFullName(updatedUser.full_name);
      dispatch(updateUser(updatedUser));

      setMessage(t('profile.updated'));
    } catch (err) {
      setError(err.message || t('profile.updateError'));
    } finally {
      setIsSaving(false);
    }
  }

  function handleReset() {
    setFullName(user.full_name || user.fullName || user.name || '');
    setError('');
    setMessage('');
  }

  return (
    <section className="profile-page">
      <div className="profile-page-heading">
        <div>
          <span className="section-eyebrow">
            {t('profile.eyebrow')}
          </span>
          <h2>{t('profile.title')}</h2>
          <p>{t('profile.description')}</p>
        </div>
      </div>

      {error && (
        <div
          className="announcement-feedback announcement-feedback-error"
          role="alert"
        >
          {error}
        </div>
      )}

      {message && (
        <div
          className="announcement-feedback announcement-feedback-success"
          role="status"
        >
          {message}
        </div>
      )}

      <div className="profile-layout">
        <section className="profile-summary-card">
          <div className="profile-summary-top" />

          <div className="profile-avatar">
            {initials || 'U'}
          </div>

          <h3>{fullName || t('profile.yourName')}</h3>
          <p className="profile-summary-email">
            {email || t('profile.yourEmail')}
          </p>

          <span className={`profile-role-badge profile-role-${user.role || 'user'}`}>
            {role}
          </span>

          <div className="profile-summary-divider" />

          <div className="profile-summary-note">
            <span aria-hidden="true">✓</span>
            <p>{t('profile.summaryNote')}</p>
          </div>
        </section>

        <section className="profile-details-card">
          <div className="profile-card-heading">
            <div>
              <h3>{t('profile.personalInformation')}</h3>
              <p>{t('profile.personalInformationText')}</p>
            </div>
            <span className="profile-details-icon" aria-hidden="true">◉</span>
          </div>

          <form className="profile-edit-form" onSubmit={handleSubmit}>
            <div className="profile-edit-field">
              <label htmlFor="profile-full-name">
                {t('profile.fullName')}
              </label>
              <input
                id="profile-full-name"
                type="text"
                autoComplete="name"
                maxLength={100}
                value={fullName}
                onChange={(event) => {
                  setFullName(event.target.value);
                  setMessage('');
                }}
                required
              />
            </div>

            <div className="profile-edit-field">
              <label htmlFor="profile-email">
                {t('profile.email')}
              </label>
              <input
                id="profile-email"
                type="email"
                value={email}
                readOnly
                aria-readonly="true"
                autoComplete="email"
              />
              <span className="profile-field-hint">
                {t('profile.emailHint')}
              </span>
            </div>

            <div className="profile-readonly-field">
              <span>{t('profile.accountRole')}</span>
              <strong>{role}</strong>
              <small>{t('profile.roleHint')}</small>
            </div>

            <div className="profile-form-actions">
              <button
                className="announcement-publish-button"
                type="submit"
                disabled={isSaving}
              >
                {isSaving
                  ? t('profile.savingChanges')
                  : `${t('profile.saveChanges')} →`}
              </button>

              <button
                className="announcement-cancel-button"
                type="button"
                onClick={handleReset}
                disabled={isSaving}
              >
                {t('common.reset')}
              </button>
            </div>
          </form>
        </section>
      </div>
    </section>
  );
}

export default Profile;
