
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { getInvitation, registerUser } from '../api/authApi.js';
import LanguageSwitcher from '../components/LanguageSwitcher';

function Register() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [searchParams] = useSearchParams();

  const invitationToken = searchParams.get('token');

  const [invitation, setInvitation] = useState(null);
  const [isInvitationLoading, setIsInvitationLoading] = useState(true);

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    let isActive = true;

    async function validateInvitation() {
      if (!invitationToken) {
        setError(t('register.invitationRequired'));
        setIsInvitationLoading(false);
        return;
      }

      try {
        const data = await getInvitation(invitationToken);

        if (!isActive) return;

        setInvitation(data);
        setFullName(data.full_name);
        setEmail(data.email);
      } catch (error) {
        if (!isActive) return;

        setError(error.message || t('register.invalidInvitation'));
      } finally {
        if (isActive) {
          setIsInvitationLoading(false);
        }
      }
    }

    validateInvitation();

    return () => {
      isActive = false;
    };
  }, [invitationToken, t]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    if (!invitation || !invitationToken) {
      setError(t('register.validInvitationRequired'));
      return;
    }

    setIsLoading(true);

    try {
      await registerUser({
        full_name: fullName,
        email,
        password,
        token: invitationToken,
      });

      navigate('/login', {
        state: {
          message: t('register.accountCreated'),
        },
      });
    } catch (error) {
      setError(error.message || t('register.createAccountFailed'));
    } finally {
      setIsLoading(false);
    }
  };

  const isPageLoading = isInvitationLoading;

  return (
    <main className="auth-page auth-register-page">
      <section className="auth-panel">
        <div className="auth-panel-top">
          <header className="auth-brand">
            <div className="auth-brand-mark">U</div>
            <span>UniCore</span>
          </header>

          <LanguageSwitcher />
        </div>

        <div className="auth-content auth-register-content">
          <span className="auth-eyebrow">{t('register.eyebrow')}</span>

          <h1>{t('register.title')}</h1>

          <p className="auth-description">
            {t('register.description')}
          </p>

          {isPageLoading && (
            <div className="auth-message">
              {t('register.checkingInvitation')}
            </div>
          )}

          {!isPageLoading && invitation && (
            <div className="auth-message">
              {t('register.invitedMessage', {
                role: t(`common.roles.${invitation.role}`),
              })}
            </div>
          )}

          {error && (
            <div
              className="auth-message auth-message-error"
              role="alert"
            >
              {error}
            </div>
          )}

          {!isPageLoading && invitation && (
            <form className="auth-form" onSubmit={handleSubmit}>
              <div className="auth-field">
                <label htmlFor="register-full-name">{t('register.fullNameLabel')}</label>
                <input
                  id="register-full-name"
                  type="text"
                  value={fullName}
                  readOnly
                />
              </div>

              <div className="auth-field">
                <label htmlFor="register-email">{t('common.email')}</label>
                <input
                  id="register-email"
                  type="email"
                  value={email}
                  readOnly
                />
              </div>

              <div className="auth-field">
                <label htmlFor="register-password">{t('register.createPasswordLabel')}</label>

                <div className="auth-password-wrap">
                  <input
                    id="register-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    placeholder={t('register.passwordPlaceholder')}
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    minLength={8}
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

                <span className="auth-field-hint">
                  {t('register.passwordHint')}
                </span>
              </div>

              <button
                className="auth-submit"
                type="submit"
                disabled={isLoading}
              >
                {isLoading
                  ? t('register.creatingAccount')
                  : t('register.createAccount')}
                {!isLoading && <span aria-hidden="true">→</span>}
              </button>
            </form>
          )}

          {!isPageLoading && !invitation && (
            <p className="auth-switch">
              {t('register.needInvitation')}
            </p>
          )}

          <p className="auth-switch">
            {t('register.haveAccount')}{' '}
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
          <span className="auth-side-kicker">{t('register.side.kicker')}</span>

          <h2>{t('register.side.title')}</h2>

          <p>
            {t('register.side.text')}
          </p>

          <div className="auth-side-divider" />

          <div className="auth-side-caption">
            <span className="auth-caption-dot" />
            <span>{t('register.side.caption')}</span>
          </div>
        </div>

        <div className="auth-side-bottom">
          {t('register.sideBottom')}
        </div>
      </aside>
    </main>
  );
}

export default Register;
