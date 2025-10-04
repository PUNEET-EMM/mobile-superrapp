import axiosInstance from "../axiosInstance";




export const fetchCategories = async (categoryType) => {
  const response = await axiosInstance.get("category", {
    params: { categoryType },
    
  });
  return response.data;
};


export async function fetchSubcategories(mainCategory) {
  if (!mainCategory) throw new Error("mainCategory is required");

  const res = await axiosInstance.get("/category/subcategory", {
    params: { mainCategory },
  });

  return res.data;
}


export async function fetchCategoriesWithSubcategories(categoryType) {
  try {
    // First fetch all categories
    const categories = await fetchCategories(categoryType);

    const categoriesWithSubcategories = await Promise.allSettled(
      categories.map(async (category) => {
        try {
          const subcategories = await fetchSubcategories(category.uniqueId);
          return {
            ...category,
            subcategories: subcategories || []
          };
        } catch (error) {
          // If subcategories fetch fails, return category with empty subcategories
          console.warn(`Failed to fetch subcategories for ${category.name}:`, error);
          return {
            ...category,
            subcategories: []
          };
        }
      })
    );


    return categoriesWithSubcategories
      .filter(result => result.status === 'fulfilled')
      .map(result => result.value);

  } catch (error) {
    console.error('Error fetching categories with subcategories:', error);
    throw error;
  }
}
