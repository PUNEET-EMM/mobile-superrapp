import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";
import * as SecureStore from "expo-secure-store";

const API_URL = process.env.EXPO_PUBLIC_API_URL;
const TOKEN_KEY = "token";

// Get token (SecureStore first, fallback to AsyncStorage)
async function getToken() {
  let token = await SecureStore.getItemAsync(TOKEN_KEY);
  if (!token) {
    token = await AsyncStorage.getItem(TOKEN_KEY);
    if (token) {
      await SecureStore.setItemAsync(TOKEN_KEY, token); // restore into SecureStore
    }
  }
  return token;
}

const axiosInstance = axios.create({
  baseURL: API_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Attach token to every request
axiosInstance.interceptors.request.use(
  async (config) => {
    if (config.skipAuth) return config;

    const token = await getToken();

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    } else {
      return Promise.reject(new Error("No Token found"));
    }
    return config;
  },
  (error) => Promise.reject(error)
);

export default axiosInstance;
