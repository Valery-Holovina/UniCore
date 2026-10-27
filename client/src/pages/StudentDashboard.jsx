
import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import Announcements from './Announcements';

function StudentDashboard() {
  const { user } = useSelector((state) => state.auth);
  const firstName = user?.full_name?.split(' ')[0] || 'Student';

  const shortcuts = [
    {
      icon: '▦',
      title: 'My timetable',
      description: 'Keep track of your classes',
      to: '/timetable',
      color: 'navy',
    },
    {
      icon: '▤',
      title: 'Course materials',
      description: 'Access your study resources',
      to: '/courses',
      color: 'burgundy',
    },
    {
      icon: '✓',
      title: 'My grades',
      description: 'Review your academic progress',
      to: '/grades',
      color: 'green',
    },
  ];

  return (
    <div className="dashboard-page">
      <section className="welcome-banner">
        <div className="welcome-copy">
          <span className="section-eyebrow">STUDENT WORKSPACE</span>
          <h1>Welcome back, {firstName}!</h1>
          <p>
            Stay organized, keep up with university news, and make progress
            toward your academic goals.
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
            <span className="section-eyebrow">YOUR WORKSPACE</span>
            <h2>Quick access</h2>
          </div>
          <p>Jump straight to what you need.</p>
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
            <span className="section-eyebrow">STAY INFORMED</span>
            <h2>University announcements</h2>
          </div>
        </div>
        <div className="dashboard-panel">
          <Announcements />
        </div>
      </section>

      <section className="dashboard-section">
        <div className="section-heading">
          <div>
            <span className="section-eyebrow">COMING UP</span>
            <h2>Your studies</h2>
          </div>
        </div>

        <div className="study-grid">
          <article className="study-card">
            <span className="study-card-icon">▱</span>
            <h3>My courses</h3>
            <p>Your enrolled courses will appear here when course data is connected.</p>
          </article>

          <article className="study-card">
            <span className="study-card-icon">◷</span>
            <h3>My assignments</h3>
            <p>Assignment deadlines and tasks will appear here when available.</p>
          </article>

          <article className="study-card">
            <span className="study-card-icon">◇</span>
            <h3>Academic progress</h3>
            <p>Your grades and academic progress will appear here when connected.</p>
          </article>
        </div>
      </section>
    </div>
  );
}

export default StudentDashboard;
