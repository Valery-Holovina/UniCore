
import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { login } from '../features/auth/authSlice.js';
import { Link, useLocation, useNavigate } from 'react-router-dom';

function Login() {
  const dispatch = useDispatch();
  const { isLoading, error } = useSelector((state) => state.auth);

  const location = useLocation();
  const navigate = useNavigate();
  const successMessage = location.state?.message;

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();

    const result = await dispatch(
      login({
        email: email.trim(),
        password,
      })
    );

    if (login.fulfilled.match(result)) {
      navigate('/dashboard', { replace: true });
    }
  };

  return (
    <main className="auth-page">
      <section className="auth-panel">
        <header className="auth-brand">
  <Link to="/" className="auth-brand-mark" aria-label="Go to homepage">
    U
  </Link>
  <span>UniCore</span>
</header>

        <div className="auth-content">
          <span className="auth-eyebrow">YOUR UNIVERSITY PORTAL</span>
          <h1>Welcome back</h1>
          <p className="auth-description">
            Sign in to access your courses, announcements, and university
            information.
          </p>

          {successMessage && (
            <div className="auth-message auth-message-success" role="status">
              {successMessage}
            </div>
          )}

          {error && (
            <div className="auth-message auth-message-error" role="alert">
              {error}
            </div>
          )}

          <form className="auth-form" onSubmit={handleSubmit}>
            <div className="auth-field">
              <label htmlFor="login-email">Email address</label>
              <input
                id="login-email"
                type="email"
                autoComplete="email"
                placeholder="Enter your email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
              />
            </div>
            <div className="auth-field">
              <div className="auth-label-row">
  <label htmlFor="login-password">Password</label>
  <Link to="/forgot-password" className="auth-forgot-link">
    Forgot password?
  </Link>
</div>

              <div className="auth-password-wrap">
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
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
            </div>

            <button
              className="auth-submit"
              type="submit"
              disabled={isLoading}
            >
              {isLoading ? 'Signing in…' : 'Sign in'}
              {!isLoading && <span aria-hidden="true">→</span>}
            </button>
          </form>

          <p className="auth-switch">
            Don't have an account? <Link to="/register">Create an account</Link>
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
          <span className="auth-side-kicker">LEARN. CONNECT. GROW.</span>
          <h2>Everything you need for your university journey.</h2>
          <p>
            Your academic life, organized in one place. Stay informed,
            manage your learning, and keep moving forward.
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

export default Login;

