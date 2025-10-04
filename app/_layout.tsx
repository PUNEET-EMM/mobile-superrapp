import { AuthProvider } from "@/context/AuthContext";
import queryClient from "@/services/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Stack } from "expo-router";
import { Provider } from 'jotai';
import "./global.css";


export default function RootLayout() {
  return (
    <QueryClientProvider client={queryClient}>
      <Provider >
        <AuthProvider>
          <Stack screenOptions={{ headerShown: false }} />
        </AuthProvider>
      </Provider>

    </QueryClientProvider>
  );
}

