import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { resetPassword } from '../api/authApi.js';
import LanguageSwitcher from '../components/LanguageSwitcher';

function ResetPassword() {
  const { t } = useTranslation();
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
      setError(t('reset.invalidLink'));
      return;
    }

    if (password.length < 8) {
      setError(t('reset.passwordTooShort'));
      return;
    }

    if (password !== confirmPassword) {
      setError(t('reset.passwordMismatch'));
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
      setError(err.message || t('reset.resetFailed'));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="auth-page">
      <section className="auth-panel">
        <div className="auth-panel-top">
          <header className="auth-brand">
            <div className="auth-brand-mark">U</div>
            <span>UniCore</span>
          </header>

          <LanguageSwitcher />
        </div>

        <div className="auth-content">
          <span className="auth-eyebrow">{t('reset.eyebrow')}</span>
          <h1>{t('reset.title')}</h1>

          <p className="auth-description">
            {t('reset.description')}
          </p>

          {error && (
            <div className="auth-message auth-message-error" role="alert">
              {error}
            </div>
          )}

          <form className="auth-form" onSubmit={handleSubmit}>
            <div className="auth-field">
              <label htmlFor="new-password">{t('reset.newPasswordLabel')}</label>
              <input
                id="new-password"
                type="password"
                autoComplete="new-password"
                placeholder={t('reset.newPasswordPlaceholder')}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                minLength={8}
                required
              />
            </div>

            <div className="auth-field">
              <label htmlFor="confirm-password">{t('reset.confirmPasswordLabel')}</label>
              <input
                id="confirm-password"
                type="password"
                autoComplete="new-password"
                placeholder={t('reset.confirmPasswordPlaceholder')}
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
              {isLoading
                ? t('reset.updatingPassword')
                : t('reset.resetPassword')}
              {!isLoading && <span aria-hidden="true">→</span>}
            </button>
          </form>

          <p className="auth-switch">
            <Link to="/login">{t('reset.backToSignIn')}</Link>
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
          <span className="auth-side-kicker">{t('reset.side.kicker')}</span>
          <h2>{t('reset.side.title')}</h2>
          <p>
            {t('reset.side.text')}
          </p>

          <div className="auth-side-divider" />

          <div className="auth-side-caption">
            <span className="auth-caption-dot" />
            <span>{t('reset.side.caption')}</span>
          </div>
        </div>

        <div className="auth-side-bottom">{t('reset.sideBottom')}</div>
      </aside>
    </main>
  );
}

export default ResetPassword;
