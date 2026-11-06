
import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { getInvitation, registerUser } from '../api/authApi.js';

function Register() {
  const navigate = useNavigate();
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

  // Validate the invitation
  useEffect(() => {
    let isActive = true;

    async function validateInvitation() {
      if (!invitationToken) {
        setError(
          'An invitation link is required to create a UniCore account.'
        );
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

        setError(
          error.message || 'This invitation is invalid or has expired.'
        );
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
  }, [invitationToken]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    if (!invitation || !invitationToken) {
      setError('A valid invitation is required.');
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
          message: 'Your account has been created successfully! You can now log in.',
        },
      });
    } catch (error) {
      setError(error.message || 'Could not create your account.');
    } finally {
      setIsLoading(false);
    }
  };

  const isPageLoading = isInvitationLoading;

  return (
    <main className="auth-page auth-register-page">
      <section className="auth-panel">
        <header className="auth-brand">
          <div className="auth-brand-mark">U</div>
          <span>UniCore</span>
        </header>

        <div className="auth-content auth-register-content">
          <span className="auth-eyebrow">YOUR UNICORE ACCOUNT</span>

          <h1>Create your account</h1>

          <p className="auth-description">
            Complete your invitation and set up your UniCore account.
          </p>

          {isPageLoading && (
            <div className="auth-message">
              Checking your invitation...
            </div>
          )}

          {!isPageLoading && invitation && (
            <div className="auth-message">
              You've been invited to join UniCore as a{' '}
              <strong>{invitation.role}</strong>.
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
                <label htmlFor="register-full-name">Full name</label>
                <input
                  id="register-full-name"
                  type="text"
                  value={fullName}
                  readOnly
                />
              </div>

              <div className="auth-field">
                <label htmlFor="register-email">Email address</label>
                <input
                  id="register-email"
                  type="email"
                  value={email}
                  readOnly
                />
              </div>

              <div className="auth-field">
                <label htmlFor="register-password">Create password</label>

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
                    aria-label={
                      showPassword ? 'Hide password' : 'Show password'
                    }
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
          )}

          {!isPageLoading && !invitation && (
            <p className="auth-switch">
              Need a new invitation? Please contact your UniCore manager.
            </p>
          )}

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

        <div className="auth-side-bottom">
          UNICORE · STUDENT PORTAL
        </div>
      </aside>
    </main>
  );
}

export default Register;


