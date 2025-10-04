import AsyncStorage from "@react-native-async-storage/async-storage";
import { router } from "expo-router";
import * as SecureStore from "expo-secure-store";
import { jwtDecode } from "jwt-decode";
import { createContext, useContext, useEffect, useState } from "react";

const TOKEN_KEY = "token";
const AuthContext = createContext(null);

async function saveToken(token) {
  await SecureStore.setItemAsync(TOKEN_KEY, token);
  await AsyncStorage.setItem(TOKEN_KEY, token); // backup for Expo Go
}

async function getToken() {
  let token = await SecureStore.getItemAsync(TOKEN_KEY);

  if (!token) {
    token = await AsyncStorage.getItem(TOKEN_KEY); // fallback
    if (token) {
      await SecureStore.setItemAsync(TOKEN_KEY, token); // restore into SecureStore
    }
  }
  return token;
}

async function clearToken() {
  await SecureStore.deleteItemAsync(TOKEN_KEY);
  await AsyncStorage.removeItem(TOKEN_KEY);
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    try {
      const token = await getToken();

      if (token) {
        try {
          const decoded = jwtDecode(token);
          const now = Date.now() / 1000;

          if (decoded.exp && decoded.exp > now) {
            setUser({ token, ...decoded });
          } else {
            await clearToken();
            setUser(null);
          }
        } catch (err) {
          await clearToken();
          setUser(null);
        }
      } else {
        setUser(null);
      }
    } catch (error) {
      console.error("Error loading user:", error);
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  };

  const login = async (token) => {
    try {
      await saveToken(token);
      const decoded = jwtDecode(token);
      setUser({ token, ...decoded });
      router.replace("/(tabs)/home");
    } catch (error) {
      console.error("Login error:", error);
    }
  };

  const logout = async () => {
    try {
      await clearToken();
      setUser(null);
      router.replace("/login");
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  return (
    <AuthContext.Provider value={{ user, isLoading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider");
  return context;
};
