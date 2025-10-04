import { addServiceToCart, getServiceCart, removeServiceFromCart } from "@/services/api/ServiceCartService";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";



// Service Cart Hooks
export const useServiceCart = () => {
  return useQuery({
    queryKey: ["service-cart"],
    queryFn: async () => {
      try {
        const data = await getServiceCart();
        return data;
      } catch (error) {
        if (error.response?.status === 404) {
          return { items: [] };
        }
        throw error;
      }
    },
    staleTime: 1000 * 60,
    retry: 1,
    refetchOnWindowFocus: false,
  });
};




export const useServiceAddToCart = () => {

  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: addServiceToCart,
    onSuccess: (data) => {
      queryClient.invalidateQueries(["service-cart"]);
    },
    onError: (error) => {
      console.error("Failed to add item:", error.message);
    },
  })


}


export const useServiceRemoveFromCart = () => {

  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: removeServiceFromCart,
    onSuccess: (data, variables) => {
      // Immediately invalidate and refetch
      queryClient.invalidateQueries(['service-cart']);
      queryClient.refetchQueries(['service-cart']);
    },
    onError: (error) => {
      console.error("Failed to remove item:", error.message);
          // Force refetch to get the actual state
      queryClient.invalidateQueries(['service-cart']);
    },
  })

}