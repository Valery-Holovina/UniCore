import { useDispatch, useSelector } from 'react-redux';
import { useTranslation } from 'react-i18next';
import { readNotification } from '../features/notifications/notificationsSlice';
import { formatDateTime } from '../i18n/format';

function Notifications() {
  const dispatch = useDispatch();
  const { t } = useTranslation();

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
            {t('notifications.eyebrow')}
          </span>
          <h1>{t('notifications.title')}</h1>
          <p>{t('notifications.description')}</p>
        </div>

        <div className="notifications-summary">
          <span className="notifications-summary-number">
            {unreadNotifications.length}
          </span>
          <span className="notifications-summary-label">
            {t('notifications.unread')}
          </span>
        </div>
      </div>

      <div className="notifications-section-heading">
        <h2>{t('notifications.newNotifications')}</h2>
        <span>
          {t('notifications.newCount', {
            count: unreadNotifications.length,
          })}
        </span>
      </div>

      {!token && (
        <div className="notifications-empty">
          {t('notifications.loginRequired')}
        </div>
      )}

      {loading && (
        <p className="notifications-status">
          {t('notifications.loading')}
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
            <h3>{t('notifications.allCaughtUp')}</h3>
            <p>{t('notifications.allCaughtUpText')}</p>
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
                    {t('notifications.new')}
                  </span>
                </div>

                <p className="notification-message">
                  {notification.message}
                </p>

                <div className="notification-meta">
                  <span className="notification-type">
                    {t(`notifications.types.${notification.type}`, {
                      defaultValue: notification.type,
                    })}
                  </span>
                  <span>
                    {formatDateTime(notification.created_at)}
                  </span>
                </div>
              </div>

              <button
                className="mark-read-button"
                onClick={() => handleMarkAsRead(notification.id)}
              >
                <span>✓</span> {t('notifications.markAsRead')}
              </button>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

export default Notifications;
