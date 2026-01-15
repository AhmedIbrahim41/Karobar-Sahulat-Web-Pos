// authService.ts - Service for authentication
import axios from 'axios';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Helper function to check if we're in the browser
const isBrowser = (): boolean => {
  return typeof window !== 'undefined';
};

// Login user
export const login = async (email: string, password: string): Promise<{ token: string }> => {
  try {
    const response = await api.post('/auth/login', { email, password });
    // Store token in localStorage
    if (response.data.token && isBrowser()) {
      localStorage.setItem('token', response.data.token);
    }
    return response.data;
  } catch (error: any) {
    console.error('Login error:', error);
    // Check if it's a network error (offline)
    if (!navigator.onLine || error.code === 'ECONNREFUSED' || error.message.includes('Network Error')) {
      throw new Error('Network error - unable to login. Please check your connection.');
    }
    throw error;
  }
};

// Register user
export const register = async (name: string, email: string, password: string): Promise<{ token: string }> => {
  try {
    const response = await api.post('/auth/register', { name, email, password });
    // Store token in localStorage
    if (response.data.token && isBrowser()) {
      localStorage.setItem('token', response.data.token);
    }
    return response.data;
  } catch (error: any) {
    console.error('Registration error:', error);
    // Check if it's a network error (offline)
    if (!navigator.onLine || error.code === 'ECONNREFUSED' || error.message.includes('Network Error')) {
      throw new Error('Network error - unable to register. Please check your connection.');
    }
    throw error;
  }
};

// Logout user
export const logout = (): void => {
  if (isBrowser()) {
    localStorage.removeItem('token');
  }
};

// Get current user
export const getCurrentUser = (): { token: string } | null => {
  if (!isBrowser()) return null;

  const token = localStorage.getItem('token');
  return token ? { token } : null;
};

// Check if user is authenticated
export const isAuthenticated = (): boolean => {
  if (!isBrowser()) return false;

  return !!localStorage.getItem('token');
};