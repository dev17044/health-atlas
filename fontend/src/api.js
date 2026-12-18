import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:5000/api',
  withCredentials: true,
});

export function getError(err) {
  return err.response?.data?.message || 'Something went wrong. Please try again.';
}

export default api;
