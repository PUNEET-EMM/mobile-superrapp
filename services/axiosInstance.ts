import axios from "axios";
import * as SecureStore from "expo-secure-store";

const API_URL = process.env.EXPO_PUBLIC_API_URL;

const axiosInstance = axios.create({
  baseURL: API_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

axiosInstance.interceptors.request.use(
  async (config) => {
    if ((config as any).skipAuth) return config;

    const token = await SecureStore.getItemAsync("token");

    if (token) {
      (config.headers as Record<string, string>).Authorization = `Bearer ${token}`;
    } else {
      return Promise.reject(new Error("No Token found"));
    }
    return config;
  },
  (error) => Promise.reject(error)
);

export default axiosInstance;
