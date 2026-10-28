
import { useState } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { useSelector } from 'react-redux';

function AppLayout() {
  const { user } = useSelector((state) => state.auth);
  const [menuOpen, setMenuOpen] = useState(false);

  const links = [
    { label: 'Dashboard', to: '/dashboard', icon: '⌂' },
    { label: 'Announcements', to: '/announcements', icon: '▤' },
    { label: 'Timetable', to: '/timetable', icon: '▦' },
    { label: 'Course materials', to: '/courses', icon: '▱' },
    { label: 'Grades', to: '/grades', icon: '✓' },
    { label: 'Achievements', to: '/achievements', icon: '◇' },
    { label: 'My profile', to: '/profile', icon: '○' },
  ];

  const visibleLinks =
    user?.role === 'manager'
      ? links.filter((link) =>
          ['Dashboard', 'Announcements', 'Timetable', 'My profile'].includes(link.label)
        )
      : links;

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
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-footer">
          <span className="status-dot" />
          University workspace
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
      </div>
    </div>
  );
}

export default AppLayout;
