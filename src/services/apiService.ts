// apiService.ts - Service for API communication
import axios from 'axios';

// Use the environment variable for the API URL, with a fallback
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

console.log('API Base URL:', API_BASE_URL); // Debug log

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add token if available
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
    console.log('Token found and added to request'); // Debug log
  } else {
    console.log('No token found'); // Debug log
  }
  return config;
}, (error) => {
  console.error('Request interceptor error:', error); // Debug log
  return Promise.reject(error);
});

// Response interceptor to handle errors
api.interceptors.response.use(
  (response) => {
    console.log('API Response:', response); // Debug log
    return response;
  },
  (error) => {
    console.error('API Error:', error.response || error.message || error); // More detailed error logging
    if (error.response) {
      console.error('Error status:', error.response.status);
      console.error('Error data:', error.response.data);
    }
    return Promise.reject(error);
  }
);

export default api;