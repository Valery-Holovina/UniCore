import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { useTranslation } from 'react-i18next';
import { getAnnouncements } from '../api/announcementsApi';
import { formatDateTime } from '../i18n/format';

function Announcements() {
  const { token } = useSelector((state) => state.auth);
  const { t } = useTranslation();

  const [announcements, setAnnouncements] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  async function loadAnnouncements() {
    setIsLoading(true);
    setError('');

    try {
      const data = await getAnnouncements(token);
      setAnnouncements(data);
    } catch (err) {
      setError(err.message || t('announcements.loadError'));
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    if (token) {
      loadAnnouncements();
    }
  }, [token]);

  function formatDate(date) {
    if (!date) return t('announcements.dateUnavailable');

    return (
      formatDateTime(date) || t('announcements.dateUnavailable')
    );
  }

  return (
    <div className="announcement-page">
      <section className="announcement-list-section">
        <div className="announcement-list-heading">
          <div>
            <span className="section-eyebrow">
              {t('announcements.eyebrow')}
            </span>
            <h2>{t('announcements.title')}</h2>
            <p>{t('announcements.description')}</p>
          </div>

          <button
            className="announcement-refresh-button"
            type="button"
            onClick={loadAnnouncements}
            disabled={isLoading}
          >
            {isLoading
              ? t('announcements.refreshing')
              : `↻ ${t('announcements.refresh')}`}
          </button>
        </div>

        {error && (
          <p
            className="announcement-feedback announcement-feedback-error"
            role="alert"
          >
            {error}
          </p>
        )}

        {isLoading ? (
          <div className="announcement-list-empty">
            {t('announcements.loading')}
          </div>
        ) : announcements.length === 0 ? (
          <div className="announcement-list-empty">
            <span className="announcement-empty-icon">▤</span>
            <h3>{t('announcements.empty')}</h3>
            <p>{t('announcements.emptyText')}</p>
          </div>
        ) : (
          <div className="announcement-published-list">
            {announcements.map((announcement) => (
              <article
                className="announcement-published-card"
                key={announcement.id}
              >
                <div className="announcement-published-main">
                  <div className="announcement-published-meta">
                    <span
                      className={`announcement-audience-badge audience-${announcement.target_role}`}
                    >
                      {t(`announcements.audiences.${announcement.target_role}`, {
                        defaultValue: announcement.target_role,
                      })}
                    </span>

                    <span>{formatDate(announcement.created_at)}</span>
                  </div>

                  <h3>{announcement.title}</h3>

                  <p className="announcement-published-content">
                    {announcement.content}
                  </p>

                  <div className="announcement-published-author">
                    {t('announcements.publishedBy', {
                      name:
                        announcement.created_by_name ||
                        t('announcements.administration'),
                    })}
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default Announcements;
