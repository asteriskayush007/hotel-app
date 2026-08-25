import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

// IMPORTANT:
// - Android emulator: use http://10.0.2.2:5000
// - iOS simulator: use http://localhost:5000
// - Physical device: use your computer's LAN IP, e.g. http://192.168.1.5:5000
export const BASE_URL = "http://localhost:5001";

const api = axios.create({ baseURL: `${BASE_URL}/api` });

// attach JWT token to every request automatically
api.interceptors.request.use(async (config) => {
  const token = await AsyncStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export default api;
