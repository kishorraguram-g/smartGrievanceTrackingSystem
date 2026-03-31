import axios from 'axios';

const API_URL = 'http://localhost:5000/api/grievances';

// Get authorization token from localStorage
const getAuthToken = () => {
  const storedUser = localStorage.getItem('user');
  if (storedUser) {
    const userData = JSON.parse(storedUser);
    return userData.token;
  }
  return null;
};

// Create axios instance with auth headers
const getAxiosInstance = () => {
  const instance = axios.create({
    baseURL: API_URL,
  });

  instance.interceptors.request.use(
    (config) => {
      const token = getAuthToken();
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    },
    (error) => Promise.reject(error)
  );

  return instance;
};

// Create a new grievance
export const createGrievance = async (grievanceData) => {
  try {
    const axiosInstance = getAxiosInstance();
    const response = await axiosInstance.post('/', grievanceData);
    return response.data;
  } catch (error) {
    throw error.response?.data?.message || 'Failed to create grievance';
  }
};

// Get all grievances (filtered by role)
export const getGrievances = async () => {
  try {
    const axiosInstance = getAxiosInstance();
    const response = await axiosInstance.get('/');
    return response.data;
  } catch (error) {
    throw error.response?.data?.message || 'Failed to fetch grievances';
  }
};

// Get a specific grievance by ID
export const getGrievanceById = async (id) => {
  try {
    const axiosInstance = getAxiosInstance();
    const response = await axiosInstance.get(`/${id}`);
    return response.data;
  } catch (error) {
    throw error.response?.data?.message || 'Failed to fetch grievance';
  }
};

// Update grievance status (Admin/HoD/Advisor only)
export const updateGrievanceStatus = async (id, statusData) => {
  try {
    const axiosInstance = getAxiosInstance();
    const response = await axiosInstance.put(`/${id}/status`, statusData);
    return response.data;
  } catch (error) {
    throw error.response?.data?.message || 'Failed to update grievance status';
  }
};

// Escalate grievance manually (Admin only)
export const escalateGrievance = async (id, escalationData) => {
  try {
    const axiosInstance = getAxiosInstance();
    const response = await axiosInstance.put(`/${id}/escalate`, escalationData);
    return response.data;
  } catch (error) {
    throw error.response?.data?.message || 'Failed to escalate grievance';
  }
};
