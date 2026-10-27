
import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { updateProfile } from '../api/profileApi';
import { updateUser } from '../features/auth/authSlice.js';

function Profile() {
  const dispatch = useDispatch();
  const { user, token } = useSelector((state) => state.auth);

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    setFullName(user?.full_name || user?.fullName || user?.name || '');
    setEmail(user?.email || '');
  }, [user]);

  if (!user) {
    return (
      <section className="profile-page">
        <h2>My profile</h2>
        <p>Your account information is currently unavailable.</p>
      </section>
    );
  }

  const role = user.role
    ? user.role.charAt(0).toUpperCase() + user.role.slice(1)
    : 'User';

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

    if (!fullName.trim() || !email.trim()) {
      setError('Please enter your name and email address.');
      return;
    }

    setIsSaving(true);

    try {
      const updatedUser = await updateProfile(token, {
        full_name: fullName,
        email,
      });

      setFullName(updatedUser.full_name);
      setEmail(updatedUser.email);
      dispatch(updateUser(updatedUser));

      setMessage('Your profile has been updated successfully.');
    } catch (err) {
      setError(err.message || 'Could not update your profile.');
    } finally {
      setIsSaving(false);
    }
  }

  function handleReset() {
    setFullName(user.full_name || user.fullName || user.name || '');
    setEmail(user.email || '');
    setError('');
    setMessage('');
  }

  return (
    <section className="profile-page">
      <div className="profile-page-heading">
        <div>
          <span className="section-eyebrow">ACCOUNT SETTINGS</span>
          <h2>My profile</h2>
          <p>Manage your personal information and account details.</p>
        </div>
      </div>

      {error && (
        <div className="announcement-feedback announcement-feedback-error" role="alert">
          {error}
        </div>
      )}

      {message && (
        <div className="announcement-feedback announcement-feedback-success" role="status">
          {message}
        </div>
      )}

      <div className="profile-layout">
        <section className="profile-summary-card">
          <div className="profile-summary-top" />

          <div className="profile-avatar">
            {initials || 'U'}
          </div>

          <h3>{fullName || 'Your name'}</h3>
          <p className="profile-summary-email">{email || 'Your email'}</p>

          <span className={`profile-role-badge profile-role-${user.role || 'user'}`}>
            {role}
          </span>

          <div className="profile-summary-divider" />

          <div className="profile-summary-note">
            <span aria-hidden="true">✓</span>
            <p>Your account details are managed securely through UniCore.</p>
          </div>
        </section>

        <section className="profile-details-card">
          <div className="profile-card-heading">
            <div>
              <h3>Personal information</h3>
              <p>Update the name and email associated with your account.</p>
            </div>
            <span className="profile-details-icon" aria-hidden="true">◉</span>
          </div>

          <form className="profile-edit-form" onSubmit={handleSubmit}>
            <div className="profile-edit-field">
              <label htmlFor="profile-full-name">Full name</label>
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
              <label htmlFor="profile-email">Email address</label>
              <input
                id="profile-email"
                type="email"
                autoComplete="email"
                maxLength={254}
                value={email}
                onChange={(event) => {
                  setEmail(event.target.value);
                  setMessage('');
                }}
                required
              />
              <span className="profile-field-hint">
                Your email must be unique to your account.
              </span>
            </div>

            <div className="profile-readonly-field">
              <span>Account role</span>
              <strong>{role}</strong>
              <small>Your role cannot be changed from this page.</small>
            </div>

            <div className="profile-form-actions">
              <button
                className="announcement-publish-button"
                type="submit"
                disabled={isSaving}
              >
                {isSaving ? 'Saving changes…' : 'Save changes →'}
              </button>

              <button
                className="announcement-cancel-button"
                type="button"
                onClick={handleReset}
                disabled={isSaving}
              >
                Reset
              </button>
            </div>
          </form>
        </section>
      </div>
    </section>
  );
}

export default Profile;

