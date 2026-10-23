
import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { login, logout } from '../features/auth/authSlice.js';
import { Link, useLocation, useNavigate } from 'react-router-dom';

function Login() {
  const dispatch = useDispatch();

  const { user, isLoading, error, isAuthenticated } = useSelector(
  (state) => state.auth
);

  const location = useLocation();
  const navigate = useNavigate();
  const successMessage = location.state?.message;

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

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

  const handleLogout = () => {
  dispatch(logout());
  setEmail('');
  setPassword('');
};

 

  return (
    <main>
      <h1>UniCore Login</h1>
      {successMessage && (
  <p role="status">{successMessage}</p>
)}

      <form onSubmit={handleSubmit}>
        <div>
          <label htmlFor="email">Email</label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
          />
        </div>

        <div>
          <label htmlFor="password">Password</label>
          <input
            id="password"
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
          />
        </div>

        {error && <p role="alert">{error}</p>}

        <button type="submit" disabled={isLoading}>
          {isLoading ? 'Logging in...' : 'Log in'}
        </button>
      </form>
      <p>
  Don't have an account? <Link to="/register">Register</Link>
</p>
    </main>
  );
}

export default Login;
