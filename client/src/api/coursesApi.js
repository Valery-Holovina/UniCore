const API_URL = 'http://localhost:5001/api/courses';

export async function getCourses(token) {
  const response = await fetch(API_URL, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || 'Failed to fetch courses');
  }

  return data.courses;
}

export async function getCourseMaterials(token, { groupId, subject }) {
  const params = new URLSearchParams();
  params.set('groupId', groupId);
  params.set('subject', subject);

  const response = await fetch(`${API_URL}/materials?${params.toString()}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || 'Failed to fetch course materials');
  }

  return data.materials;
}

export async function createMaterial(token, material) {
  const response = await fetch(`${API_URL}/materials`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(material),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || 'Failed to add material');
  }

  return data;
}

export async function updateMaterial(token, id, material) {
  const response = await fetch(`${API_URL}/materials/${id}`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(material),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || 'Failed to update material');
  }

  return data;
}

export async function deleteMaterial(token, id) {
  const response = await fetch(`${API_URL}/materials/${id}`, {
    method: 'DELETE',
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || 'Failed to delete material');
  }

  return data;
}
