import { useQuery } from "@tanstack/react-query";
import { fetchCategories, fetchCategoriesWithSubcategories } from "../services/api/categoryService";

export const useCategories = (categoryType) => {
  return useQuery({
    queryKey: ["categories", categoryType],
    queryFn: () => fetchCategories(categoryType),
    enabled: !!categoryType, 
  });
};


export const useCategoriesWithSubcategories = (categoryType) => {
  return useQuery({
    queryKey: ["categoriesWithSubcategories", categoryType],
    queryFn: () => fetchCategoriesWithSubcategories(categoryType),
    enabled: !!categoryType,
    staleTime: 10 * 60 * 1000, // Cache for 10 minutes since it's expensive
    gcTime: 30 * 60 * 1000,
    retry: 2, 
  });
};