const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '';

async function apiRequest(path, options = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    credentials: 'include',
  });

  let responseData = null;

  try {
    responseData = await response.json();
  } catch {
    responseData = null;
  }

  if (!response.ok) {
    const error = new Error(
      responseData?.detail || 'The request could not be completed.'
    );

    error.status = response.status;
    error.data = responseData;

    throw error;
  }

  return responseData;
}


export function getCurrentSession() {
  return apiRequest('/api/v1/auth/me');
}


export function loginUser(username, password) {
  return apiRequest('/api/v1/auth/login', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      username,
      password,
    }),
  });
}


export function logoutUser() {
  return apiRequest('/api/v1/auth/logout', {
    method: 'POST',
  });
}


export function runInspection(category, file) {
  const formData = new FormData();

  formData.append('category', category);
  formData.append('file', file);

  return apiRequest('/api/v1/inspect', {
    method: 'POST',
    body: formData,
  });
}