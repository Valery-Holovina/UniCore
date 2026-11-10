const API_URL = 'http://localhost:5001/api/grades';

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

export async function getGradeGroups(token) {
  const data = await request(token, '/groups', {}, 'Failed to fetch groups');

  return data.groups;
}

export async function getGroupStudents(token, groupId) {
  const data = await request(
    token,
    `/groups/${groupId}/students`,
    {},
    'Failed to fetch students'
  );

  return data.students;
}

export async function getGroupLessons(token, groupId) {
  const data = await request(
    token,
    `/groups/${groupId}/lessons`,
    {},
    'Failed to fetch lessons'
  );

  return data.lessons;
}

export async function getLessonGrades(token, lessonId) {
  const data = await request(
    token,
    `/lessons/${lessonId}`,
    {},
    'Failed to fetch lesson grades'
  );

  return data.students;
}

export async function saveGrade(token, lessonId, studentId, value) {
  return request(
    token,
    `/lessons/${lessonId}/students/${studentId}`,
    {
      method: 'PUT',
      body: JSON.stringify({ value }),
    },
    'Failed to save grade'
  );
}

export async function getStudentGrades(token, studentId, period) {
  return request(
    token,
    `/students/${studentId}?period=${encodeURIComponent(period)}`,
    {},
    'Failed to fetch grades'
  );
}

export async function getMyGrades(token, period) {
  return request(
    token,
    `/me?period=${encodeURIComponent(period)}`,
    {},
    'Failed to fetch grades'
  );
}
