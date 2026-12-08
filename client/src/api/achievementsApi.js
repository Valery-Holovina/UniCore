const API_URL = 'http://localhost:5001/api/achievements';

async function request(token, path, options, fallbackMessage) {
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || fallbackMessage);
  }

  return data;
}

export async function getMyAchievements(token) {
  const data = await request(
    token,
    '/me',
    {},
    'Failed to fetch achievements'
  );

  return data.categories;
}

export async function getStudentAchievements(token, studentId) {
  return request(
    token,
    `/students/${studentId}`,
    {},
    'Failed to fetch achievements'
  );
}

export async function getUnseenAchievements(token) {
  const data = await request(
    token,
    '/unseen',
    {},
    'Failed to fetch new achievements'
  );

  return data.achievements;
}

export async function markAchievementsSeen(token, ids) {
  return request(
    token,
    '/seen',
    {
      method: 'POST',
      body: JSON.stringify({ ids }),
    },
    'Failed to update achievements'
  );
}
