
import { useDispatch, useSelector } from 'react-redux';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { logout } from '../features/auth/authSlice.js';

function Dashboard() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { user } = useSelector((state) => state.auth);

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  return (
    <main>
      <h1>{t('dashboard.simple.title')}</h1>

      <h2>{t('dashboard.simple.welcome', { name: user.full_name })}</h2>
      <p>
        {t('dashboard.simple.email')}: {user.email}
      </p>
      <p>
        {t('dashboard.simple.role')}:{' '}
        {user.role
          ? t(`common.roles.${user.role}`, { defaultValue: user.role })
          : ''}
      </p>

      <button onClick={handleLogout}>{t('appLayout.logout')}</button>
    </main>
  );
}

export default Dashboard;
