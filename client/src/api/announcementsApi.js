const API_URL = 'http://localhost:5001/api/announcements';

export async function getAnnouncements(token) {
  const response = await fetch(API_URL, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || 'Failed to fetch announcements');
  }

  return data.announcements;
}

export async function createAnnouncement(token, announcement) {
  const response = await fetch(API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(announcement),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || 'Failed to create announcement');
  }

  return data.announcement;
}

export async function updateAnnouncement(token, id, announcement) {
  const response = await fetch(`${API_URL}/${id}`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(announcement),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || 'Failed to update announcement');
  }

  return data.announcement;
}

export async function deleteAnnouncement(token, id) {
  const response = await fetch(`${API_URL}/${id}`, {
    method: 'DELETE',
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || 'Failed to delete announcement');
  }

  return data;
}

export async function deleteAllAnnouncements(token) {
  const response = await fetch(`${API_URL}/all`, {
    method: 'DELETE',
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || 'Failed to delete all announcements');
  }

  return data;
}