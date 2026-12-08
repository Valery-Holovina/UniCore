
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useDispatch, useSelector } from 'react-redux';
import { login } from '../features/auth/authSlice.js';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import LanguageSwitcher from '../components/LanguageSwitcher';

function Login() {
  const dispatch = useDispatch();
  const { t } = useTranslation();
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
        <div className="auth-panel-top">
          <header className="auth-brand">
    <Link to="/" className="auth-brand-mark" aria-label={t('login.goHome')}>
      U
    </Link>
    <span>UniCore</span>
  </header>

          <LanguageSwitcher />
        </div>

        <div className="auth-content">
          <span className="auth-eyebrow">{t('login.eyebrow')}</span>
          <h1>{t('login.title')}</h1>
          <p className="auth-description">
            {t('login.description')}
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
              <label htmlFor="login-email">{t('common.email')}</label>
              <input
                id="login-email"
                type="email"
                autoComplete="email"
                placeholder={t('login.emailPlaceholder')}
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
              />
            </div>
            <div className="auth-field">
              <div className="auth-label-row">
    <label htmlFor="login-password">{t('common.password')}</label>
    <Link to="/forgot-password" className="auth-forgot-link">
      {t('login.forgotPassword')}
    </Link>
  </div>

              <div className="auth-password-wrap">
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  placeholder={t('login.passwordPlaceholder')}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  required
                />
                <button
                  className="auth-password-toggle"
                  type="button"
                  onClick={() => setShowPassword((visible) => !visible)}
                  aria-label={
                    showPassword
                      ? t('common.hidePassword')
                      : t('common.showPassword')
                  }
                >
                  {showPassword ? t('common.hide') : t('common.show')}
                </button>
              </div>
            </div>

            <button
              className="auth-submit"
              type="submit"
              disabled={isLoading}
            >
              {isLoading ? t('login.signingIn') : t('common.signIn')}
              {!isLoading && <span aria-hidden="true">→</span>}
            </button>
          </form>

          <p className="auth-switch">
            {t('login.noAccount')}{' '}
            <Link to="/register">{t('common.createAccount')}</Link>
          </p>
        </div>

        <footer className="auth-footer">
          <span>UniCore</span>
          <span>{t('common.universityConnected')}</span>
        </footer>
      </section>

      <aside className="auth-side-panel">
        <div className="auth-side-decoration auth-decoration-one" />
        <div className="auth-side-decoration auth-decoration-two" />

        <div className="auth-side-content">
          <span className="auth-side-kicker">{t('login.side.kicker')}</span>
          <h2>{t('login.side.title')}</h2>
          <p>
            {t('login.side.text')}
          </p>

          <div className="auth-side-divider" />

          <div className="auth-side-caption">
            <span className="auth-caption-dot" />
            <span>{t('login.side.caption')}</span>
          </div>
        </div>

        <div className="auth-side-bottom">{t('login.sideBottom')}</div>
      </aside>
    </main>
  );
}

export default Login;
