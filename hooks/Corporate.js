import { fetchCorporateProfile } from "@/services/api/CorporateProfileService";
import { useQuery } from "@tanstack/react-query";

export const useCorporateProfile = () => {
  return useQuery({
    queryKey: ["corporateProfile"],
    queryFn: fetchCorporateProfile,
    staleTime: 5 * 60 * 1000,
    retry: 1, 
  });
};