
import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { getAnnouncements } from '../api/announcementsApi';

const audiences = {
  all: 'Everyone',
  student: 'Students',
  teacher: 'Teachers',
  manager: 'Managers',
};

function Announcements() {
  const { token, user } = useSelector((state) => state.auth);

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
      setError(err.message || 'Could not load announcements.');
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
    if (!date) return 'Date unavailable';

    const parsedDate = new Date(date);

    return Number.isNaN(parsedDate.getTime())
      ? 'Date unavailable'
      : parsedDate.toLocaleString();
  }

  return (
    <div className="announcement-page">
      <section className="announcement-list-section">
        <div className="announcement-list-heading">
          <div>
            <span className="section-eyebrow">UNIVERSITY UPDATES</span>
            <h2>Announcements</h2>
            <p>
              Stay informed about important news and updates from UniCore.
            </p>
          </div>

          <button
            className="announcement-refresh-button"
            type="button"
            onClick={loadAnnouncements}
            disabled={isLoading}
          >
            {isLoading ? 'Refreshing…' : '↻ Refresh'}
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
            Loading announcements…
          </div>
        ) : announcements.length === 0 ? (
          <div className="announcement-list-empty">
            <span className="announcement-empty-icon">▤</span>
            <h3>No announcements yet</h3>
            <p>
              There are currently no announcements available for your account.
            </p>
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
                      {audiences[announcement.target_role] ||
                        announcement.target_role}
                    </span>

                    <span>{formatDate(announcement.created_at)}</span>
                  </div>

                  <h3>{announcement.title}</h3>

                  <p className="announcement-published-content">
                    {announcement.content}
                  </p>

                  <div className="announcement-published-author">
                    Published by{' '}
                    {announcement.created_by_name ||
                      'University administration'}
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

