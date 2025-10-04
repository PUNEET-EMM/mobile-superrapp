import axiosInstance from "../axiosInstance";

export const fetchService = async (categoryId, subcategoryId = null) => {
  try {
    const params = { category: categoryId };
    
    if (subcategoryId) {
      params.subCategory = subcategoryId;
    }

    const response = await axiosInstance.get('/service', { params });

    // Handle array response - return first item
    if (Array.isArray(response.data)) {
      if (response.data.length > 0) {
        return response.data[0];
      }
      return {}; // Empty array
    }

    // Handle object response
    if (typeof response.data === 'object' && response.data !== null) {
      return response.data;
    }

    // Fallback for unexpected response format
    return {};
  } catch (error) {
    console.error('Error fetching service:', error);
    throw error;
  }
};