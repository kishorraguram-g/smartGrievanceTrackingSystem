import { createContext, useState, useContext, useEffect } from 'react';
import axios from 'axios';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Get Base URL (Backend runs on 5000, Vite on 5173 so we need absolute URL or proxy)
  // Assuming Backend is running locally on 5000
  const apiUrl = 'http://localhost:5000/api';

  // Create axios instance for API calls
  const apiClient = axios.create({
    baseURL: apiUrl,
  });

  // Add axios interceptor to include authorization token
  apiClient.interceptors.request.use(
    (config) => {
      const storedUser = localStorage.getItem('user');
      if (storedUser) {
        const userData = JSON.parse(storedUser);
        if (userData.token) {
          config.headers.Authorization = `Bearer ${userData.token}`;
        }
      }
      return config;
    },
    (error) => Promise.reject(error)
  );

  useEffect(() => {
    // Check local storage for token
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
    setLoading(false);
  }, []);

  const login = async (email, password) => {
    try {
      const response = await axios.post(`${apiUrl}/auth/login`, { email, password });
      setUser(response.data);
      localStorage.setItem('user', JSON.stringify(response.data));
      return response.data;
    } catch (error) {
      throw error.response?.data?.message || 'Login failed';
    }
  };

  const register = async (name, email, password) => {
    try {
      const response = await axios.post(`${apiUrl}/auth/register`, { name, email, password });
      return response.data;
    } catch (error) {
      throw error.response?.data?.message || 'Registration failed';
    }
  };

  const verifyOtp = async (name, email, password, otp) => {
    try {
      const response = await axios.post(`${apiUrl}/auth/verify-register`, { name, email, password, otp });
      setUser(response.data);
      localStorage.setItem('user', JSON.stringify(response.data));
      return response.data;
    } catch (error) {
      throw error.response?.data?.message || 'OTP verification failed';
    }
  };

  const googleLogin = async (token) => {
    try {
      const response = await axios.post(`${apiUrl}/auth/google`, { token });
      setUser(response.data);
      localStorage.setItem('user', JSON.stringify(response.data));
      return response.data;
    } catch (error) {
      throw error.response?.data?.message || 'Google Auth failed';
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('user');
  };

  return (
    <AuthContext.Provider value={{
      user,
      loading,
      login,
      register,
      verifyOtp,
      googleLogin,
      logout,
      apiUrl,
      apiClient
    }}>
      {!loading && children}
    </AuthContext.Provider>
  );
};
