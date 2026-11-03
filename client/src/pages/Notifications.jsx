
import { useDispatch, useSelector } from 'react-redux';
import { readNotification } from '../features/notifications/notificationsSlice';

function Notifications() {
  const dispatch = useDispatch();

  const { items, loading, error } = useSelector(
    (state) => state.notifications
  );

  const { token } = useSelector((state) => state.auth);

  const unreadNotifications = items.filter(
    (notification) => !notification.is_read
  );

  const handleMarkAsRead = (id) => {
    dispatch(readNotification({ id, token }));
  };

  return (
    <div className="notifications-page">
      <div className="notifications-header">
        <div>
          <span className="notifications-eyebrow">
            YOUR UPDATES
          </span>
          <h1>Notifications</h1>
          <p>
            Stay informed about announcements and important updates.
          </p>
        </div>

        <div className="notifications-summary">
          <span className="notifications-summary-number">
            {unreadNotifications.length}
          </span>
          <span className="notifications-summary-label">
            Unread
          </span>
        </div>
      </div>

      <div className="notifications-section-heading">
        <h2>New notifications</h2>
        <span>{unreadNotifications.length} new</span>
      </div>

      {!token && (
        <div className="notifications-empty">
          Please log in to view your notifications.
        </div>
      )}

      {loading && (
        <p className="notifications-status">
          Loading notifications...
        </p>
      )}

      {error && (
        <p className="notifications-error">{error}</p>
      )}

      {!loading &&
        !error &&
        token &&
        unreadNotifications.length === 0 && (
          <div className="notifications-empty">
            <div className="notifications-empty-icon">✓</div>
            <h3>You're all caught up!</h3>
            <p>
              There are no new notifications right now.
              We'll let you know when something arrives.
            </p>
          </div>
        )}

      {!loading && !error && unreadNotifications.length > 0 && (
        <div className="notifications-list">
          {unreadNotifications.map((notification) => (
            <article
              key={notification.id}
              className="notification-card"
            >
              <div className="notification-icon">
  {notification.type === 'announcement' ? '▤' : '♧'}
</div>

              <div className="notification-content">
                <div className="notification-title-row">
                  <h3>{notification.title}</h3>
                  <span className="notification-new-label">
                    NEW
                  </span>
                </div>

                <p className="notification-message">
                  {notification.message}
                </p>

                <div className="notification-meta">
                  <span className="notification-type">
                    {notification.type}
                  </span>
                  <span>
                    {new Date(
                      notification.created_at
                    ).toLocaleString()}
                  </span>
                </div>
              </div>

              <button
                className="mark-read-button"
                onClick={() => handleMarkAsRead(notification.id)}
              >
                <span>✓</span> Mark as read
              </button>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

export default Notifications;

