
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchNotifications } from '../features/notifications/notificationsSlice';
import AchievementToasts from './AchievementToasts';
import LanguageSwitcher from './LanguageSwitcher';
import { logoutSession } from '../features/auth/authSlice';
import '../components/LogoutButton.css';

function AppLayout() {
  const dispatch = useDispatch();
  const [menuOpen, setMenuOpen] = useState(false);
  const { t } = useTranslation();

  const { user, token } = useSelector((state) => state.auth);
  const { items } = useSelector((state) => state.notifications);
  const navigate = useNavigate();


useEffect(() => {
  if (!token) return;
  dispatch(fetchNotifications(token));

  const intervalId = setInterval(() => {
    dispatch(fetchNotifications(token));
  }, 30000);

  return () => clearInterval(intervalId);
}, [dispatch, token]);


  const unreadCount = items.filter(
    (notification) => !notification.is_read
  ).length;

  const links = [
    { key: 'dashboard', to: '/dashboard', icon: '⌂' },
    { key: 'announcements', to: '/announcements', icon: '▤' },
    { key: 'notifications', to: '/notifications', icon: '♧' },
    { key: 'timetable', to: '/timetable', icon: '▦' },
    { key: 'courses', to: '/courses', icon: '▱' },
    { key: 'grades', to: '/grades', icon: '✓' },
    { key: 'achievements', to: '/achievements', icon: '◇' },
    { key: 'userManagement', to: '/manager/users', icon: '♙' },
    { key: 'faq', to: '/faq', icon: '?' },
    { key: 'profile', to: '/profile', icon: '○' },
  ];

  const managerKeys = [
    'dashboard',
    'announcements',
    'notifications',
    'timetable',
    'courses',
    'grades',
    'achievements',
    'faq',
    'profile',
    'userManagement',
  ];

  const visibleLinks =
  user?.role === 'manager'
    ? links.filter((link) => managerKeys.includes(link.key))
    : links.filter((link) => link.key !== 'userManagement');

    const handleLogout = async () => {
  try {
    await dispatch(logoutSession()).unwrap();
  } catch (error) {
    console.error('Logout error:', error);
  } finally {
    setMenuOpen(false);
    navigate('/login', { replace: true });
  }
};

  return (
    <div className="app-layout">
      <aside className={`app-sidebar ${menuOpen ? 'is-open' : ''}`}>
        <div className="app-brand">
          <div className="app-brand-mark">U</div>
          <div>
            <strong>UniCore</strong>
            <span>{t('appLayout.portal')}</span>
          </div>
        </div>

        <p className="sidebar-caption">{t('appLayout.workspace')}</p>

        <nav className="app-nav" aria-label={t('appLayout.mainNavigation')}>
          {visibleLinks.map((link) => (
            <NavLink
              key={link.key}
              to={link.to}
              end={link.to === '/dashboard'}
              className={({ isActive }) =>
                `app-nav-link ${isActive ? 'active' : ''}`
              }
              onClick={() => setMenuOpen(false)}
            >
              <span className="app-nav-icon" aria-hidden="true">
                {link.icon}
              </span>

              <span>{t(`nav.${link.key}`)}</span>

              {link.to === '/notifications' && unreadCount > 0 && (
                <span className="notification-badge">
                  {unreadCount > 99 ? '99+' : unreadCount}
                </span>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-footer">
  <div>
    <span className="status-dot" /> {t('appLayout.universityWorkspace')}
  </div>

  <button
    type="button"
    className="logout-button"
    onClick={handleLogout}
  >
    {t('appLayout.logout')}
  </button>
</div>
      </aside>

      {menuOpen && (
        <button
          className="sidebar-overlay"
          aria-label={t('appLayout.closeNavigation')}
          onClick={() => setMenuOpen(false)}
        />
      )}

      <div className="app-main">
        <header className="app-topbar">
          <button
            className="menu-toggle"
            onClick={() => setMenuOpen((open) => !open)}
            aria-label={t('appLayout.toggleNavigation')}
            aria-expanded={menuOpen}
          >
            ☰
          </button>

          <div className="topbar-context">
            <span className="topbar-eyebrow">{t('appLayout.universityPortal')}</span>
            <strong>{t('appLayout.myWorkspace')}</strong>
          </div>

          <div className="topbar-user">
            <LanguageSwitcher />

            <div className="user-avatar">
              {(user?.full_name || user?.name || 'U')
                .charAt(0)
                .toUpperCase()}
            </div>

            <div className="user-details">
              <strong>{user?.full_name || user?.name || t('appLayout.user')}</strong>
              <span>
                {user?.role
                  ? t(`common.roles.${user.role}`)
                  : t('common.roles.member')}
              </span>
            </div>
          </div>
        </header>

        <main className="app-content">
          <Outlet />
        </main>

        <AchievementToasts />
      </div>
    </div>
  );
}

export default AppLayout;
