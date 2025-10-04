import axiosInstance from "../axiosInstance";

export const fetchProductsForSubcategory = async (categoryId, subCategoryId, page = 0) => {
  try {
    const response = await axiosInstance.get(`product`, {
      params: {
        page,
        category: categoryId,
        subCategory: subCategoryId
      }
    });

    // Adjusted for new response structure
    const products = response?.data?.data || [];
    return Array.isArray(products) ? products : [];
  } catch (error) {
    console.error(`Error fetching products for category ${categoryId}, subcategory ${subCategoryId}:`, error);
    return [];
  }
};

export const fetchAllProductsBySubcategories = async (categoriesData) => {
  const allSubcategories = categoriesData.flatMap(cat => 
    cat.list.map(item => ({
      categoryId: item.category,
      subCategoryId: item.subCategory,
      categoryName: item.fieldname
    }))
  );
  
  const productsBySubcat = {};

  for (const subcat of allSubcategories) {
    const key = `${subcat.categoryName}`;
    
    const products = await fetchProductsForSubcategory(subcat.categoryId, subcat.subCategoryId);
    
    productsBySubcat[key] = products.map(apiProduct => {
      const variant = (apiProduct.variants && apiProduct.variants.length > 0) ? apiProduct.variants[0] : {};
      return {
        ...apiProduct,
        image: variant.image || apiProduct.image || '',
        category: apiProduct.category || subcat.categoryId,
        subcategory: apiProduct.subCategory || subcat.subCategoryId,
        categoryName: subcat.categoryName,
        superPrice: variant.sellingPrice || '',
        price: variant.mrp || variant.unitPrice || '', 
        moq: variant.moq || '',
        gstPercentage: variant.gstPercentage || '',
        totalPrice: variant.totalPrice || '',
      };
    });
  }

  return productsBySubcat;
};





export const fetchProducts = async (page = 1, categoryId = null, subCategoryId = null, sortBy = '') => {
  try {
    const apiPage = page - 1;
    const params = { page: apiPage };

    if (categoryId) {
      params.category = categoryId;
    }

    if (subCategoryId) {
      params.subCategory = subCategoryId;
    } else {
      return {
        products: [],
        totalPages: 1,
        totalProducts: 0
      };
    }

    if (sortBy) {
      params.sortBy = sortBy;
    }

    const response = await axiosInstance.get('/product', { params });

    if (response.status === 200 && response.data) {
      const apiResponse = response.data;
      const productsData = apiResponse.data || [];
      const totalPagesFromApi = apiResponse.totalPages || 1;
      const totalCount = productsData.length;

      const transformedProducts = productsData.map(apiProduct => {
        let variant = (apiProduct.variants && apiProduct.variants.length > 0) 
          ? apiProduct.variants[0] 
          : {};
        
        return {
          ...apiProduct,
          image: variant.image || apiProduct.image,
          category: apiProduct.category || '',
          subcategory: apiProduct.subCategory || '',
          superrOffer: variant.sellingPrice || '',
          price: variant.unitPrice || variant.sellingPrice || '',
          mrp: variant.mrp || apiProduct.mrp || '',
          moq: variant.moq || '',
          gstPercentage: variant.gstPercentage || '',
          variantId: variant._id || '',
          totalPrice: variant.totalPrice || ''
        };
      });

      return {
        products: transformedProducts,
        totalPages: totalPagesFromApi,
        totalProducts: totalCount
      };
    }

    return {
      products: [],
      totalPages: 1,
      totalProducts: 0
    };
  } catch (error) {
    console.error('Error fetching products:', error);
    throw error;
  }
};


