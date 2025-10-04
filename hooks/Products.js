import { useQuery } from '@tanstack/react-query';
import { fetchAllProductsBySubcategories } from '../services/api/ProductService';

export const useDiscoverProducts = (categoriesData) => {
  // Create a stable query key based on the actual data structure
  const queryKey = ['discoverProducts', JSON.stringify(categoriesData)];

  return useQuery({
    queryKey,
    queryFn: () => fetchAllProductsBySubcategories(categoriesData),
    enabled: !!categoriesData && categoriesData.length > 0 &&
      categoriesData.some(cat => cat.list && cat.list.length > 0),
    staleTime: 5 * 60 * 1000, 
    gcTime: 10 * 60 * 1000, 
    retry: 2,
    retryDelay: attemptIndex => Math.min(1000 * 2 ** attemptIndex, 30000),
  });
};