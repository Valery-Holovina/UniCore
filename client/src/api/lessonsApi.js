const API_URL = 'http://localhost:5001/api/lessons';
const GROUPS_URL = 'http://localhost:5001/api/groups';

export async function getLessons(token, { from, to, groupId } = {}) {
  const params = new URLSearchParams();

  if (from) params.set('from', from);
  if (to) params.set('to', to);
  if (groupId) params.set('group_id', groupId);

  const response = await fetch(`${API_URL}?${params.toString()}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || 'Failed to fetch lessons');
  }

  return data.lessons;
}

export async function createLesson(token, lesson) {
  const response = await fetch(API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(lesson),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || 'Failed to create lesson');
  }

  return data;
}

export async function deleteLesson(token, id) {
  const response = await fetch(`${API_URL}/${id}`, {
    method: 'DELETE',
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || 'Failed to delete lesson');
  }

  return data;
}

export async function getGroups(token) {
  const response = await fetch(GROUPS_URL, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || 'Failed to fetch groups');
  }

  return data.groups;
}