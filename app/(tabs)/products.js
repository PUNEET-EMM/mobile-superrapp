import ProductCard from '@/components/ProductCard';
import { useCategoriesWithSubcategories } from '@/hooks/Categories';
import { fetchProducts } from '@/services/api/ProductService';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Home } from 'lucide-react-native';
import { useEffect, useRef, useState } from 'react';
import {
    ActivityIndicator,
    Dimensions,
    FlatList,
    Image,
    ScrollView,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const isTablet = SCREEN_WIDTH >= 768;

const Products = () => {
  const router = useRouter();
  const params = useLocalSearchParams();
  const didInit = useRef(false);
  const scrollViewRef = useRef(null);

  const {
    data: categoriesWithSubcategories = [],
    isLoading: categoriesLoading,
    error: categoriesError,
  } = useCategoriesWithSubcategories('product');

  const [products, setProducts] = useState([]);
  const [isProductsLoading, setIsProductsLoading] = useState(true);
  const [selectedSubcategory, setSelectedSubcategory] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [sortBy, setSortBy] = useState('');
  const [showSortMenu, setShowSortMenu] = useState(false);

  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalProducts, setTotalProducts] = useState(0);

  const sortOptions = [
    { value: '', label: 'Default' },
    { value: 'Low-High', label: 'Price: Low to High' },
    { value: 'High-Low', label: 'Price: High to Low' },
    { value: 'A-Z', label: 'Name: A to Z' },
    { value: 'Z-A', label: 'Name: Z to A' },
  ];

  const loadProducts = async (page = 1, categoryId = null, subCategoryId = null, sort = '') => {
    setIsProductsLoading(true);
    try {
      const result = await fetchProducts(page, categoryId, subCategoryId, sort);
      setProducts(result.products);
      setTotalPages(result.totalPages);
      setTotalProducts(result.totalProducts);
      setCurrentPage(page);
    } catch (error) {
      setProducts([]);
      setTotalPages(1);
      setTotalProducts(0);
    } finally {
      setIsProductsLoading(false);
    }
  };

  useEffect(() => {
    if (categoriesLoading || didInit.current) return;

    const categoryParam = params.category;
    const subcategoryParam = params.subcategory;
    const pageParam = parseInt(params.page || '1', 10);
    const sortParam = params.sortBy || '';

    setCurrentPage(pageParam);
    setSortBy(sortParam);

    const urlCategory = categoriesWithSubcategories.find(
      (cat) => cat.uniqueId == categoryParam
    );

    if (urlCategory) {
      setSelectedCategory(urlCategory);

      let subcategoryToSelect = null;
      if (subcategoryParam && urlCategory.subcategories) {
        subcategoryToSelect = urlCategory.subcategories.find(
          (sub) => sub.uniqueId == subcategoryParam
        );
      }

      if (!subcategoryToSelect && urlCategory?.subcategories?.length) {
        subcategoryToSelect = urlCategory.subcategories[0];
      }

      setSelectedSubcategory(subcategoryToSelect);
    }

    didInit.current = true;
  }, [categoriesLoading, categoriesWithSubcategories, params]);

  useEffect(() => {
    if (!didInit.current) return;

    const pageParam = parseInt(params.page || '1', 10);
    const sortParam = params.sortBy || sortBy;

    loadProducts(
      pageParam,
      selectedCategory?.uniqueId || null,
      selectedSubcategory?.uniqueId || null,
      sortParam
    );
  }, [selectedCategory, selectedSubcategory, params.page, params.sortBy]);

  const handleSubcategoryClick = (subcategory) => {
    setSelectedSubcategory(subcategory);
    
    const queryParams = new URLSearchParams();
    queryParams.set('category', selectedCategory.uniqueId);
    queryParams.set('subcategory', subcategory.uniqueId);
    queryParams.set('page', '1');
    
    if (sortBy) {
      queryParams.set('sortBy', sortBy);
    }

    router.push(`/products?${queryParams.toString()}`);
    scrollViewRef.current?.scrollTo({ y: 0, animated: true });
  };

  const handlePageChange = (newPage) => {
    if (newPage < 1 || newPage > totalPages || newPage === currentPage) return;

    const queryParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (key !== 'page') queryParams.set(key, value);
    });
    queryParams.set('page', newPage.toString());

    router.push(`/products?${queryParams.toString()}`);
    scrollViewRef.current?.scrollTo({ y: 0, animated: true });
  };

  const handleSortChange = (value) => {
    setSortBy(value);
    setShowSortMenu(false);

    const queryParams = new URLSearchParams();
    Object.entries(params).forEach(([key, val]) => {
      if (key !== 'page' && key !== 'sortBy') queryParams.set(key, val);
    });
    queryParams.set('page', '1');
    
    if (value) {
      queryParams.set('sortBy', value);
    }

    router.push(`/products?${queryParams.toString()}`);
  };

  const clearSort = () => {
    handleSortChange('');
  };

  const getSortLabel = (value) => {
    const option = sortOptions.find((opt) => opt.value === value);
    return option ? option.label : 'Sort';
  };

  const renderProductItem = ({ item }) => (
    <View className="w-1/2 p-1">
      <ProductCard product={item} />
    </View>
  );

  if (categoriesLoading) {
    return (
      <View className="flex-1 bg-gray-50 justify-center items-center">
        <ActivityIndicator size="large" color="#2563eb" />
        <Text className="text-gray-600 mt-4">Loading categories...</Text>
      </View>
    );
  }

  if (categoriesError) {
    return (
      <View className="flex-1 bg-gray-50 justify-center items-center px-4">
        <Text className="text-red-600 text-lg font-semibold text-center">
          Error loading categories. Please try again.
        </Text>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-gray-50">
      <View className="flex-row flex-1">
        {/* Sidebar */}
        {selectedCategory && (
          <View className="w-20 bg-white border-r border-gray-200">
            <ScrollView
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{ padding: 4, paddingTop: 8 }}
            >
              {selectedCategory.subcategories?.map((subcategory) => (
                <TouchableOpacity
                  key={subcategory._id}
                  onPress={() => handleSubcategoryClick(subcategory)}
                  className={`mb-2 py-2 px-1 rounded-lg items-center ${
                    selectedSubcategory?.uniqueId === subcategory.uniqueId
                      ? 'bg-blue-100'
                      : 'bg-white'
                  }`}
                >
                  <View className="w-12 h-12 mb-1 bg-white rounded-lg overflow-hidden border border-gray-100">
                    <Image
                      source={{
                        uri: `https://backend.superrapp.com/uploads/${subcategory.image}`,
                      }}
                      className="w-full h-full"
                      resizeMode="cover"
                    />
                  </View>
                  <Text
                    className={`text-[10px] text-center leading-tight px-0.5 ${
                      selectedSubcategory?.uniqueId === subcategory.uniqueId
                        ? 'text-blue-700 font-semibold'
                        : 'text-gray-600 font-medium'
                    }`}
                    numberOfLines={2}
                  >
                    {subcategory.name}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        )}

        {/* Main Content */}
        <View className="flex-1">
          {/* Header */}
          <View className="bg-white border-b border-gray-200 p-3">
            {selectedCategory ? (
              <>
                <View className="flex-row items-center mb-3">
                  <Image
                    source={{
                      uri: `https://backend.superrapp.com/uploads/${selectedCategory.image}`,
                    }}
                    className="w-10 h-10 rounded mr-3"
                    resizeMode="cover"
                  />
                  <View className="flex-1">
                    <Text className="text-base font-bold text-gray-900" numberOfLines={1}>
                      {selectedCategory.name}
                    </Text>
                    {selectedSubcategory && (
                      <Text className="text-xs text-gray-600" numberOfLines={1}>
                        {selectedSubcategory.name}
                      </Text>
                    )}
                  </View>
                </View>

                {/* Sort Button */}
                <TouchableOpacity
                  onPress={() => setShowSortMenu(!showSortMenu)}
                  className="bg-white border border-gray-300 rounded-lg px-3 py-2 flex-row justify-between items-center"
                >
                  <Text className="text-sm text-gray-700">
                    {getSortLabel(sortBy)}
                  </Text>
                  <Text className="text-gray-400 text-xs">▼</Text>
                </TouchableOpacity>

                {/* Sort Menu */}
                {showSortMenu && (
                  <View className="mt-2 bg-white border border-gray-200 rounded-lg overflow-hidden shadow-lg">
                    {sortOptions.map((option) => (
                      <TouchableOpacity
                        key={option.value}
                        onPress={() => handleSortChange(option.value)}
                        className={`px-3 py-3 border-b border-gray-100 ${
                          sortBy === option.value ? 'bg-blue-50' : ''
                        }`}
                      >
                        <Text
                          className={`text-sm ${
                            sortBy === option.value
                              ? 'text-blue-600 font-semibold'
                              : 'text-gray-700'
                          }`}
                        >
                          {option.label}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                )}
              </>
            ) : (
              <View className="items-center py-4">
                <Text className="text-base font-semibold text-gray-900 mb-2 text-center">
                  Select a Product Category
                </Text>
                <TouchableOpacity
                  onPress={() => router.push('/')}
                  className="mt-3 px-5 py-2 bg-blue-600 rounded-lg flex-row items-center"
                >
                  <Home size={16} color="white" />
                  <Text className="text-white font-semibold ml-2 text-sm">
                    Go to Homepage
                  </Text>
                </TouchableOpacity>
              </View>
            )}
          </View>

          {/* Products */}
          <ScrollView
            ref={scrollViewRef}
            className="flex-1"
            showsVerticalScrollIndicator={false}
          >
            {sortBy && (
              <View className="m-3 p-3 bg-blue-50 rounded-lg border border-blue-200">
                <View className="flex-row justify-between items-center">
                  <Text className="text-xs font-medium text-blue-900">
                    Sorted by: {getSortLabel(sortBy)}
                  </Text>
                  <TouchableOpacity onPress={clearSort}>
                    <Text className="text-xs text-blue-600 font-semibold">Clear</Text>
                  </TouchableOpacity>
                </View>
              </View>
            )}

            {selectedCategory && (
              <View className="p-2">
                {isProductsLoading ? (
                  <View className="py-32 items-center justify-center">
                    <ActivityIndicator size="large" color="#2563eb" />
                    <Text className="text-gray-600 mt-4 text-sm">Loading products...</Text>
                  </View>
                ) : products.length === 0 ? (
                  <View className="py-32 items-center px-4">
                    <View className="w-16 h-16 bg-gray-100 rounded-full items-center justify-center mb-4">
                      <Text className="text-3xl">⏰</Text>
                    </View>
                    <Text className="text-lg font-semibold text-gray-900 mb-2 text-center">
                      Coming Soon
                    </Text>
                    <Text className="text-gray-600 text-center text-sm">
                      This category will be available soon
                    </Text>
                  </View>
                ) : (
                  <FlatList
                    data={products}
                    renderItem={renderProductItem}
                    keyExtractor={(item, index) => item._id || item.id || index.toString()}
                    numColumns={2}
                    scrollEnabled={false}
                    contentContainerStyle={{ paddingBottom: 20 }}
                  />
                )}
              </View>
            )}

            {/* Pagination */}
            {!isProductsLoading && products.length > 0 && totalPages > 1 && (
              <View className="p-3 bg-white border-t border-gray-200 mb-4">
                <View className="flex-row justify-between items-center mb-3">
                  <Text className="text-xs text-gray-600">
                    Page {currentPage} of {totalPages}
                  </Text>
                  <Text className="text-xs text-gray-600">
                    {totalProducts} items
                  </Text>
                </View>
                <View className="flex-row justify-center items-center gap-2">
                  <TouchableOpacity
                    onPress={() => handlePageChange(currentPage - 1)}
                    disabled={currentPage === 1}
                    className={`px-3 py-2 rounded-lg ${
                      currentPage === 1 ? 'bg-gray-100' : 'bg-blue-600'
                    }`}
                  >
                    <Text className={`text-sm font-semibold ${
                      currentPage === 1 ? 'text-gray-400' : 'text-white'
                    }`}>
                      ←
                    </Text>
                  </TouchableOpacity>

                  <View className="flex-row gap-1">
                    {[...Array(Math.min(5, totalPages))].map((_, idx) => {
                      let pageNum;
                      if (totalPages <= 5) {
                        pageNum = idx + 1;
                      } else if (currentPage <= 3) {
                        pageNum = idx + 1;
                      } else if (currentPage >= totalPages - 2) {
                        pageNum = totalPages - 4 + idx;
                      } else {
                        pageNum = currentPage - 2 + idx;
                      }

                      return (
                        <TouchableOpacity
                          key={pageNum}
                          onPress={() => handlePageChange(pageNum)}
                          className={`w-8 h-8 rounded-lg items-center justify-center ${
                            currentPage === pageNum ? 'bg-blue-600' : 'bg-gray-100'
                          }`}
                        >
                          <Text
                            className={`text-xs font-semibold ${
                              currentPage === pageNum ? 'text-white' : 'text-gray-700'
                            }`}
                          >
                            {pageNum}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>

                  <TouchableOpacity
                    onPress={() => handlePageChange(currentPage + 1)}
                    disabled={currentPage === totalPages}
                    className={`px-3 py-2 rounded-lg ${
                      currentPage === totalPages ? 'bg-gray-100' : 'bg-blue-600'
                    }`}
                  >
                    <Text className={`text-sm font-semibold ${
                      currentPage === totalPages ? 'text-gray-400' : 'text-white'
                    }`}>
                      →
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            )}
          </ScrollView>
        </View>
      </View>
    </View>
  );
};

export default Products;