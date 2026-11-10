
import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import Announcements from './Announcements';

function TeacherDashboard() {
  const { user } = useSelector((state) => state.auth);
  const firstName = user?.full_name?.split(' ')[0] || 'Teacher';

  const shortcuts = [
    {
      icon: '▦',
      title: 'My courses',
      description: 'View your teaching courses',
      to: '/courses',
      color: 'navy',
    },
    {
      icon: '✓',
      title: 'Assignments',
      description: 'Organize student assignments',
      to: '/assignments',
      color: 'burgundy',
    },
    {
      icon: '◇',
      title: 'Student results',
      description: 'Review student progress',
      to: '/grades',
      color: 'green',
    },
  ];

  return (
    <div className="dashboard-page">
      <section className="welcome-banner">
        <div className="welcome-copy">
          <span className="section-eyebrow">TEACHER WORKSPACE</span>
          <h1>Welcome back, {firstName}!</h1>
          <p>
            Manage your teaching activities, stay informed, and keep your
            students moving forward.
          </p>
        </div>

        <div className="welcome-decoration" aria-hidden="true">
          <div className="welcome-decoration-inner">
            <span>U</span>
          </div>
        </div>
      </section>

      <section className="dashboard-section">
        <div className="section-heading">
          <div>
            <span className="section-eyebrow">TEACHING TOOLS</span>
            <h2>Quick access</h2>
          </div>
          <p>Your essential teaching areas.</p>
        </div>

        <div className="shortcut-grid">
          {shortcuts.map((item) => (
            <Link
              className="shortcut-card"
              to={item.to}
              key={item.title}
            >
              <span className={`shortcut-icon ${item.color}`}>
                {item.icon}
              </span>
              <span className="shortcut-card-copy">
                <strong>{item.title}</strong>
                <span>{item.description}</span>
              </span>
              <span className="shortcut-arrow" aria-hidden="true">↗</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="dashboard-section">
        <div className="section-heading">
          <div>
            <span className="section-eyebrow">UNIVERSITY UPDATES</span>
            <h2>Announcements</h2>
          </div>
        </div>

        <div className="dashboard-panel">
          <Announcements />
        </div>
      </section>

      <footer className="dashboard-footer">
  <span>UniCore</span>
 <span>Learning & Academic Community</span>
  <span>© 2026 UniCore. All rights reserved.</span>
</footer>
    </div>
  );
}

export default TeacherDashboard;
