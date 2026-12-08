const API_URL = 'http://localhost:5001/api/notifications';

export const getNotifications = async (token) => {
  const response = await fetch(API_URL, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || 'Failed to fetch notifications');
  }

  return data.notifications;
};

export const markNotificationAsRead = async (id, token) => {
  const response = await fetch(`${API_URL}/${id}/read`, {
    method: 'PATCH',
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || 'Failed to update notification');
  }

  return data.notification;
};