
const API_URL = 'http://localhost:5001/api/users';

// Login
export async function loginUser(credentials) {
  const response = await fetch(`${API_URL}/login`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(credentials),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || 'Login failed');
  }

  return data;
}

// Validate an invitation
export async function getInvitation(token) {
  const response = await fetch(
    `${API_URL}/invitation?token=${encodeURIComponent(token)}`
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || 'Invalid or expired invitation');
  }

  return data.invitation;
}

// Register using an invitation
export async function registerUser(userData) {
  const response = await fetch(`${API_URL}/register`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(userData),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || 'Registration failed');
  }

  return data;
}

// Restore session
export async function getCurrentUser(token) {
  const response = await fetch(`${API_URL}/me`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || 'Failed to restore session');
  }

  return data.user;
}
