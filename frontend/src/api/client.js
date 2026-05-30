const BASE_URL = 'http://localhost:5000/api';

const getHeaders = () => {
  const headers = {
    'Content-Type': 'application/json',
  };
  const token = localStorage.getItem('token');
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  return headers;
};

const handleResponse = async (response) => {
  const contentType = response.headers.get('content-type');
  let data = null;

  if (contentType && contentType.includes('application/json')) {
    data = await response.json();
  } else {
    data = await response.text();
  }

  if (!response.ok) {
    // If token is invalid or expired, log out automatically
    if (response.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      // We can trigger a redirect to /login or let the context handle it
    }
    const error = (data && data.error) || response.statusText;
    throw new Error(error);
  }

  return data;
};

export const api = {
  get: async (endpoint) => {
    try {
      const response = await fetch(`${BASE_URL}${endpoint}`, {
        method: 'GET',
        headers: getHeaders(),
      });
      return await handleResponse(response);
    } catch (error) {
      console.error(`API GET ${endpoint} failed:`, error.message);
      throw error;
    }
  },

  post: async (endpoint, body) => {
    try {
      const response = await fetch(`${BASE_URL}${endpoint}`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify(body),
      });
      return await handleResponse(response);
    } catch (error) {
      console.error(`API POST ${endpoint} failed:`, error.message);
      throw error;
    }
  },

  put: async (endpoint, body) => {
    try {
      const response = await fetch(`${BASE_URL}${endpoint}`, {
        method: 'PUT',
        headers: getHeaders(),
        body: JSON.stringify(body),
      });
      return await handleResponse(response);
    } catch (error) {
      console.error(`API PUT ${endpoint} failed:`, error.message);
      throw error;
    }
  },

  delete: async (endpoint) => {
    try {
      const response = await fetch(`${BASE_URL}${endpoint}`, {
        method: 'DELETE',
        headers: getHeaders(),
      });
      return await handleResponse(response);
    } catch (error) {
      console.error(`API DELETE ${endpoint} failed:`, error.message);
      throw error;
    }
  },

  // Special method for uploading files (Multer expects form-data, so no JSON content-type)
  upload: async (endpoint, file) => {
    try {
      const formData = new FormData();
      formData.append('file', file);

      const headers = {};
      const token = localStorage.getItem('token');
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }

      const response = await fetch(`${BASE_URL}${endpoint}`, {
        method: 'POST',
        headers,
        body: formData,
      });
      return await handleResponse(response);
    } catch (error) {
      console.error(`API UPLOAD ${endpoint} failed:`, error.message);
      throw error;
    }
  },
};
