
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { requestPasswordReset } from '../api/authApi.js';
import LanguageSwitcher from '../components/LanguageSwitcher';

function ForgotPassword() {
  const { t } = useTranslation();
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
      setError(err.message || t('forgot.genericError'));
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
          <span className="auth-eyebrow">{t('forgot.eyebrow')}</span>

          <h1>{t('forgot.title')}</h1>

          <p className="auth-description">
            {t('forgot.description')}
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
              <label htmlFor="forgot-email">{t('common.email')}</label>

              <input
                id="forgot-email"
                type="email"
                autoComplete="email"
                placeholder={t('forgot.emailPlaceholder')}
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
              {isLoading ? t('forgot.sending') : t('forgot.sendResetLink')}
              {!isLoading && <span aria-hidden="true">→</span>}
            </button>
          </form>

          <p className="auth-switch">
            {t('forgot.rememberPassword')}{' '}
            <Link to="/login">{t('common.signIn')}</Link>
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
          <span className="auth-side-kicker">{t('forgot.side.kicker')}</span>

          <h2>{t('forgot.side.title')}</h2>

          <p>
            {t('forgot.side.text')}
          </p>

          <div className="auth-side-divider" />

          <div className="auth-side-caption">
            <span className="auth-caption-dot" />
            <span>{t('forgot.side.caption')}</span>
          </div>
        </div>

        <div className="auth-side-bottom">{t('forgot.sideBottom')}</div>
      </aside>
    </main>
  );
}

export default ForgotPassword;
