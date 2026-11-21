import { useSelector } from 'react-redux';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import Announcements from './Announcements';

function TeacherDashboard() {
  const { user } = useSelector((state) => state.auth);
  const { t } = useTranslation();
  const firstName = user?.full_name?.split(' ')[0] || t('common.roles.teacher');

  const shortcuts = [
    {
      key: 'courses',
      icon: '▦',
      to: '/courses',
      color: 'navy',
    },
    {
      key: 'assignments',
      icon: '✓',
      to: '/assignments',
      color: 'burgundy',
    },
    {
      key: 'results',
      icon: '◇',
      to: '/grades',
      color: 'green',
    },
  ];

  return (
    <div className="dashboard-page">
      <section className="welcome-banner">
        <div className="welcome-copy">
          <span className="section-eyebrow">
            {t('dashboard.teacher.eyebrow')}
          </span>
          <h1>{t('dashboard.student.welcome', { name: firstName })}</h1>
          <p>{t('dashboard.teacher.description')}</p>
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
              {t('dashboard.teacher.tools')}
            </span>
            <h2>{t('dashboard.student.quickAccess')}</h2>
          </div>
          <p>{t('dashboard.teacher.quickAccessDescription')}</p>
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
                <strong>{t(`dashboard.teacher.${item.key}.title`)}</strong>
                <span>
                  {t(`dashboard.teacher.${item.key}.description`)}
                </span>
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
              {t('dashboard.teacher.updates')}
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
        <span>{t('dashboard.teacher.footerCommunity')}</span>
        <span>{t('dashboard.student.footerRights')}</span>
      </footer>
    </div>
  );
}

export default TeacherDashboard;
