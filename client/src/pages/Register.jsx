
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { registerUser } from '../api/authApi.js';

function Register() {
  const navigate = useNavigate();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      await registerUser({
        full_name: fullName.trim(),
        email: email.trim(),
        password,
      });

      navigate('/login', {
        state: {
          message: 'Registration successful! You can now log in.',
        },
      });
    } catch (error) {
      setError(error.message || 'Could not create your account.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="auth-page auth-register-page">
      <section className="auth-panel">
        <header className="auth-brand">
          <div className="auth-brand-mark">U</div>
          <span>UniCore</span>
        </header>

        <div className="auth-content auth-register-content">
          <span className="auth-eyebrow">GET STARTED</span>
          <h1>Create your account</h1>
          <p className="auth-description">
            Join UniCore to keep your university experience organized
            and connected.
          </p>

          {error && (
            <div className="auth-message auth-message-error" role="alert">
              {error}
            </div>
          )}

          <form className="auth-form" onSubmit={handleSubmit}>
            <div className="auth-field">
              <label htmlFor="register-full-name">Full name</label>
              <input
                id="register-full-name"
                type="text"
                autoComplete="name"
                placeholder="Enter your full name"
                value={fullName}
                onChange={(event) => setFullName(event.target.value)}
                maxLength={100}
                required
              />
            </div>

            <div className="auth-field">
              <label htmlFor="register-email">Email address</label>
              <input
                id="register-email"
                type="email"
                autoComplete="email"
                placeholder="Enter your email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                maxLength={254}
                required
              />
            </div>

            <div className="auth-field">
              <label htmlFor="register-password">Password</label>

              <div className="auth-password-wrap">
                <input
                  id="register-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  placeholder="Create a password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  minLength={8}
                  required
                />

                <button
                  className="auth-password-toggle"
                  type="button"
                  onClick={() => setShowPassword((visible) => !visible)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? 'Hide' : 'Show'}
                </button>
              </div>

              <span className="auth-field-hint">
                Use at least 8 characters.
              </span>
            </div>

            <button
              className="auth-submit"
              type="submit"
              disabled={isLoading}
            >
              {isLoading ? 'Creating account…' : 'Create account'}
              {!isLoading && <span aria-hidden="true">→</span>}
            </button>
          </form>

          <p className="auth-switch">
            Already have an account? <Link to="/login">Sign in</Link>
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
          <span className="auth-side-kicker">YOUR NEXT CHAPTER</span>
          <h2>One place for your university life.</h2>
          <p>
            Keep track of academic updates, connect with your learning,
            and bring your university essentials together.
          </p>

          <div className="auth-side-divider" />

          <div className="auth-side-caption">
            <span className="auth-caption-dot" />
            <span>Start your UniCore journey.</span>
          </div>
        </div>

        <div className="auth-side-bottom">UNICORE · STUDENT PORTAL</div>
      </aside>
    </main>
  );
}

export default Register;

