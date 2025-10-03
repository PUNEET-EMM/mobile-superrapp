import * as SecureStore from "expo-secure-store";
import jwtDecode from "jwt-decode";
import { createContext, useContext, useEffect, useState } from "react";

import { router } from "expo-router";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    try {
      const token = await SecureStore.getItemAsync("token");

      if (token) {
        try {
          const decoded = jwtDecode(token);
          const now = Date.now() / 1000;

          if (decoded.exp && decoded.exp > now) {
            setUser({ token });
          } else {
            await SecureStore.deleteItemAsync("token");
            setUser(null);
          }
        } catch (err) {
          await SecureStore.deleteItemAsync("token");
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
      await SecureStore.setItemAsync("token", token);
      setUser({ token });
      router.replace("/(tabs)/home"); 
    } catch (error) {
      console.error("Login error:", error);
    }
  };

  const logout = async () => {
    try {
      await SecureStore.deleteItemAsync("token");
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
