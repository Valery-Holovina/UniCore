
import { useSelector } from 'react-redux';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import Announcements from './Announcements';

function StudentDashboard() {
  const { user } = useSelector((state) => state.auth);
  const { t } = useTranslation();
  const firstName = user?.full_name?.split(' ')[0] || 'Student';

  const shortcuts = [
    {
      key: 'timetable',
      icon: '▦',
      to: '/timetable',
      color: 'navy',
    },
    {
      key: 'courses',
      icon: '▤',
      to: '/courses',
      color: 'burgundy',
    },
    {
      key: 'grades',
      icon: '✓',
      to: '/grades',
      color: 'green',
    },
  ];

  return (
    <div className="dashboard-page">
      <section className="welcome-banner">
        <div className="welcome-copy">
          <span className="section-eyebrow">
            {t('dashboard.student.eyebrow')}
          </span>
          <h1>{t('dashboard.student.welcome', { name: firstName })}</h1>
          <p>
            {t('dashboard.student.description')}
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
            <span className="section-eyebrow">
              {t('dashboard.student.workspace')}
            </span>
            <h2>{t('dashboard.student.quickAccess')}</h2>
          </div>
          <p>{t('dashboard.student.quickAccessDescription')}</p>
        </div>

        <div className="shortcut-grid">
          {shortcuts.map((item) => (
            <Link
              className="shortcut-card"
              to={item.to}
              key={item.key}
            >
              <span className={`shortcut-icon ${item.color}`}>
                {item.icon}
              </span>
              <span className="shortcut-card-copy">
                <strong>{t(`dashboard.student.${item.key}.title`)}</strong>
                <span>{t(`dashboard.student.${item.key}.description`)}</span>
              </span>
              <span className="shortcut-arrow" aria-hidden="true">↗</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="dashboard-section">
        <div className="section-heading">
          <div>
            <span className="section-eyebrow">
              {t('dashboard.student.stayInformed')}
            </span>
            <h2>{t('dashboard.student.announcements')}</h2>
          </div>
        </div>
        <div className="dashboard-panel">
          <Announcements />
        </div>
      </section>

      <footer className="dashboard-footer">
        <span>UniCore</span>
        <span>{t('dashboard.student.footerCommunity')}</span>
        <span>{t('dashboard.student.footerRights')}</span>
      </footer>

    </div>
  );
}

export default StudentDashboard;
