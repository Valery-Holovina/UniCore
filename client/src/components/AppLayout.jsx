
import { useEffect, useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchNotifications } from '../features/notifications/notificationsSlice';
import AchievementToasts from './AchievementToasts';
import { logoutSession } from '../features/auth/authSlice';
import '../components/LogoutButton.css';
import UserManagement from '../pages/UserManagement.jsx';

function AppLayout() {
  const dispatch = useDispatch();
  const [menuOpen, setMenuOpen] = useState(false);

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
    { label: 'Dashboard', to: '/dashboard', icon: '⌂' },
    { label: 'Announcements', to: '/announcements', icon: '▤' },
    { label: 'Notifications', to: '/notifications', icon: '♧' },
    { label: 'Timetable', to: '/timetable', icon: '▦' },
    { label: 'Course materials', to: '/courses', icon: '▱' },
    { label: 'Grades', to: '/grades', icon: '✓' },
    { label: 'Achievements', to: '/achievements', icon: '◇' },
    { label: 'User Management', to: '/manager/users', icon: '♙' },
    { label: 'FAQ', to: '/faq', icon: '?' },
    { label: 'My profile', to: '/profile', icon: '○' },
  ];

  const visibleLinks =
  user?.role === 'manager'
    ? links.filter((link) =>
        [
          'Dashboard',
          'Announcements',
          'Notifications',
          'Timetable',
          'Grades',
          'Achievements',
          'Course materials',
          'FAQ',
          'My profile',
          'User Management',
        ].includes(link.label)
      )
    : links.filter((link) => link.label !== 'User Management');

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
            <span>University portal</span>
          </div>
        </div>

        <p className="sidebar-caption">WORKSPACE</p>

        <nav className="app-nav" aria-label="Main navigation">
          {visibleLinks.map((link) => (
            <NavLink
              key={link.to}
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

              <span>{link.label}</span>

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
    <span className="status-dot" /> University workspace
  </div>

  <button
    type="button"
    className="logout-button"
    onClick={handleLogout}
  >
    Log out
  </button>
</div>
      </aside>

      {menuOpen && (
        <button
          className="sidebar-overlay"
          aria-label="Close navigation"
          onClick={() => setMenuOpen(false)}
        />
      )}

      <div className="app-main">
        <header className="app-topbar">
          <button
            className="menu-toggle"
            onClick={() => setMenuOpen((open) => !open)}
            aria-label="Toggle navigation"
            aria-expanded={menuOpen}
          >
            ☰
          </button>

          <div className="topbar-context">
            <span className="topbar-eyebrow">UNIVERSITY PORTAL</span>
            <strong>My workspace</strong>
          </div>

          <div className="topbar-user">
            <div className="user-avatar">
              {(user?.full_name || user?.name || 'U')
                .charAt(0)
                .toUpperCase()}
            </div>

            <div className="user-details">
              <strong>{user?.full_name || user?.name || 'User'}</strong>
              <span>{user?.role || 'Member'}</span>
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
