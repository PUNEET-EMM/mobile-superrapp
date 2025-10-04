// queryClient.ts
import { QueryClient } from "@tanstack/react-query";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,            // retry failed requests once
      staleTime: 1000 * 60, // 1 minute cache
      refetchOnMount: true, // refetch when component mounts
      refetchOnReconnect: true, // will work with onlineManager
    },
    mutations: {
      retry: 1,
    },
  },
});

export default queryClient;
