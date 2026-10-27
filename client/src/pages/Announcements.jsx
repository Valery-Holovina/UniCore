
import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { getAnnouncements } from '../api/announcementsApi';

const audienceLabels = {
  all: 'Everyone',
  student: 'Students',
  teacher: 'Teachers',
  manager: 'Managers',
};

function Announcements() {
  const { token } = useSelector((state) => state.auth);

  const [announcements, setAnnouncements] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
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
    <section className="public-announcements">
      <div className="public-announcements-heading">
        <div>
          <span className="section-eyebrow">CAMPUS NEWS</span>
          <h2>University announcements</h2>
          <p>Important updates and information from your university.</p>
        </div>

        <span className="public-announcements-icon" aria-hidden="true">
          ▤
        </span>
      </div>

      {isLoading && (
        <div className="public-announcements-state" role="status">
          <span className="announcement-loading-dot" />
          <p>Loading university announcements…</p>
        </div>
      )}

      {error && !isLoading && (
        <div className="public-announcements-error" role="alert">
          <strong>Announcements couldn't be loaded</strong>
          <p>{error}</p>
        </div>
      )}

      {!isLoading && !error && announcements.length === 0 && (
        <div className="public-announcements-empty">
          <span className="public-announcements-empty-icon" aria-hidden="true">
            ✉
          </span>
          <h3>You're all caught up</h3>
          <p>There are no announcements to display right now.</p>
        </div>
      )}

      {!isLoading && !error && announcements.length > 0 && (
        <div className="public-announcements-list">
          {announcements.map((announcement) => (
            <article
              className="public-announcement-card"
              key={announcement.id}
            >
              <div className="public-announcement-accent" />

              <div className="public-announcement-body">
                <div className="public-announcement-meta">
                  <span
                    className={`announcement-audience-badge audience-${announcement.target_role}`}
                  >
                    {audienceLabels[announcement.target_role] ||
                      announcement.target_role}
                  </span>

                  <span className="public-announcement-date">
                    {formatDate(announcement.created_at)}
                  </span>
                </div>

                <h3>{announcement.title}</h3>

                <p className="public-announcement-content">
                  {announcement.content}
                </p>

                <div className="public-announcement-footer">
                  <span className="public-announcement-avatar" aria-hidden="true">
                    {(announcement.created_by_name || 'U')
                      .charAt(0)
                      .toUpperCase()}
                  </span>

                  <div>
                    <span className="public-announcement-author">
                      {announcement.created_by_name ||
                        'University administration'}
                    </span>
                    <span className="public-announcement-author-label">
                      Published by
                    </span>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

export default Announcements;

