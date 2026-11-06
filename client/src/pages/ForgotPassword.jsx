
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { requestPasswordReset } from '../api/authApi.js';

function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (event) => {
    event.preventDefault();

    setMessage('');
    setError('');
    setIsLoading(true);

    try {
      const data = await requestPasswordReset(email.trim());
      setMessage(data.message);
    } catch (err) {
      setError(err.message || 'Something went wrong. Please try again.');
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

          <h1>Forgot your password?</h1>

          <p className="auth-description">
            Enter the email address associated with your UniCore account.
            We'll send you instructions to reset your password.
          </p>

          {message && (
            <div className="auth-message auth-message-success" role="status">
              {message}
            </div>
          )}

          {error && (
            <div className="auth-message auth-message-error" role="alert">
              {error}
            </div>
          )}

          <form className="auth-form" onSubmit={handleSubmit}>
            <div className="auth-field">
              <label htmlFor="forgot-email">Email address</label>

              <input
                id="forgot-email"
                type="email"
                autoComplete="email"
                placeholder="Enter your email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
              />
            </div>

            <button
              className="auth-submit"
              type="submit"
              disabled={isLoading}
            >
              {isLoading ? 'Sending...' : 'Send reset link'}
              {!isLoading && <span aria-hidden="true">→</span>}
            </button>
          </form>

          <p className="auth-switch">
            Remember your password? <Link to="/login">Sign in</Link>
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
          <span className="auth-side-kicker">YOUR ACCOUNT. YOUR ACCESS.</span>

          <h2>Getting back to your university journey starts here.</h2>

          <p>
            We'll help you securely restore access to your UniCore account.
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

export default ForgotPassword;
