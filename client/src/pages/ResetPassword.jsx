import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { resetPassword } from '../api/authApi.js';

function ResetPassword() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const token = searchParams.get('token');

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    if (!token) {
      setError('This password reset link is invalid.');
      return;
    }

    if (password.length < 8) {
      setError('Your password must be at least 8 characters long.');
      return;
    }

    if (password !== confirmPassword) {
      setError('The passwords do not match.');
      return;
    }

    setIsLoading(true);

    try {
      const data = await resetPassword(token, password);

      navigate('/login', {
        replace: true,
        state: { message: data.message },
      });
    } catch (err) {
      setError(err.message || 'Could not reset your password.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="auth-page">
      <section className="auth-panel">
        <header className="auth-brand">
          <div className="auth-brand-mark">U</div>
          <span>UniCore</span>
        </header>

        <div className="auth-content">
          <span className="auth-eyebrow">ACCOUNT RECOVERY</span>
          <h1>Set a new password</h1>

          <p className="auth-description">
            Choose a new password for your UniCore account.
          </p>

          {error && (
            <div className="auth-message auth-message-error" role="alert">
              {error}
            </div>
          )}

          <form className="auth-form" onSubmit={handleSubmit}>
            <div className="auth-field">
              <label htmlFor="new-password">New password</label>
              <input
                id="new-password"
                type="password"
                autoComplete="new-password"
                placeholder="At least 8 characters"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                minLength={8}
                required
              />
            </div>

            <div className="auth-field">
              <label htmlFor="confirm-password">Confirm new password</label>
              <input
                id="confirm-password"
                type="password"
                autoComplete="new-password"
                placeholder="Enter your password again"
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                minLength={8}
                required
              />
            </div>

            <button
              className="auth-submit"
              type="submit"
              disabled={isLoading || !token}
            >
              {isLoading ? 'Updating password…' : 'Reset password'}
              {!isLoading && <span aria-hidden="true">→</span>}
            </button>
          </form>

          <p className="auth-switch">
            <Link to="/login">Back to sign in</Link>
          </p>
        </div>

        <footer className="auth-footer">
          <span>UniCore</span>
          <span>University, connected.</span>
        </footer>
      </section>

      <aside className="auth-side-panel">
        <div className="auth-side-decoration auth-decoration-one" />
        <div className="auth-side-decoration auth-decoration-two" />

        <div className="auth-side-content">
          <span className="auth-side-kicker">A FRESH START</span>
          <h2>Keep moving forward.</h2>
          <p>
            Create a new password to securely return to your university
            portal.
          </p>

          <div className="auth-side-divider" />

          <div className="auth-side-caption">
            <span className="auth-caption-dot" />
            <span>Your university experience, simplified.</span>
          </div>
        </div>

        <div className="auth-side-bottom">UNICORE · STUDENT PORTAL</div>
      </aside>
    </main>
  );
}

export default ResetPassword;