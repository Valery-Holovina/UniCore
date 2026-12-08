
const API_URL = 'http://localhost:5001/api/users';

export async function updateProfile(token, profile) {
  const response = await fetch(`${API_URL}/me`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({
      full_name: profile.full_name,
      email: profile.email,
    }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || 'Failed to update profile');
  }

  return data.user;
}
