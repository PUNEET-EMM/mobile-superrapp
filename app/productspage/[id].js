import ProductCard from '@/components/ProductCard';
import { useCart } from '@/hooks/Cart';
import { fetchProductsForSubcategory } from '@/services/api/ProductService';
import axiosInstance from '@/services/axiosInstance';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import {
    ActivityIndicator,
    Dimensions,
    Image,
    ScrollView,
    Text,
    TouchableOpacity,
    View
} from 'react-native';

const { width } = Dimensions.get('window');

const ProductsPage = () => {
  const params = useLocalSearchParams();
  const router = useRouter();
  const productId = params.id;

  // Parse product from params if available
  const initialProduct = params.product ? JSON.parse(params.product) : null;

  const { cart, addToCart, increaseQuantity, decreaseQuantity } = useCart();

  // State management
  const [product, setProduct] = useState(initialProduct);
  const [loading, setLoading] = useState(!initialProduct);
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [similarProducts, setSimilarProducts] = useState([]);
  const [loadingSimilar, setLoadingSimilar] = useState(true);
  const [errorSimilar, setErrorSimilar] = useState(null);

  // Get selected variant
  const selectedVariant = useMemo(() => {
    if (!product?.variants?.length) return {};
    const selectedIdx = typeof product.selectedVariant === 'number' ? product.selectedVariant : 0;
    return product.variants[selectedIdx] || product.variants[0];
  }, [product]);

  // Find if this product is in cart (Fixed: removed findItemInCart from dependency)
  const cartItem = useMemo(() => {
    if (!product?._id || !selectedVariant?._id) return null;
    return cart.items.find(
      item => item.variantId === selectedVariant._id && item.productId === product._id
    );
  }, [cart.items, product?._id, selectedVariant?._id]);

  // Calculate discount percentage
  const discountPercentage = useMemo(() => {
    const mrp = selectedVariant.mrp || product?.mrp;
    const sellingPrice = selectedVariant.sellingPrice || product?.superrOffer;
    
    if (!mrp || !sellingPrice) return null;

    const mrpValue = parseFloat(mrp);
    const sellingPriceValue = parseFloat(sellingPrice);

    if (mrpValue <= 0 || sellingPriceValue <= 0 || sellingPriceValue >= mrpValue) return null;

    return Math.round(((mrpValue - sellingPriceValue) / mrpValue) * 100);
  }, [selectedVariant.mrp, product?.mrp, selectedVariant.sellingPrice, product?.superrOffer]);

  // Display values
  const displayImage = useMemo(() => 
    selectedVariant.image || product?.image || product?.images?.[0] || null,
    [selectedVariant.image, product?.image, product?.images]
  );

  const displayName = product?.name || product?.productName || product?.title || 'Unnamed Product';
  const addedToCart = !!cartItem;
  const currentQuantity = cartItem?.quantity || 1;

  // Fetch product if not in params
  useEffect(() => {
    if (initialProduct || !productId) return;

    const fetchProduct = async () => {
      try {
        setLoading(true);
        setError(null);

        const category = initialProduct?.category;
        if (!category) {
          throw new Error('Category is required to fetch product details.');
        }

        const response = await axiosInstance.get(`products?category=${encodeURIComponent(category)}`);

        let prod = null;
        if (Array.isArray(response.data)) {
          prod = response.data.find(p => p._id === productId || p.id === productId);
        } else if (response.data && typeof response.data === 'object') {
          prod = (response.data._id === productId || response.data.id === productId) ? response.data : null;
        }

        if (!prod) throw new Error('No product found.');
        
        setProduct(prod);
      } catch (err) {
        setError(err.response?.data?.message || err.message || 'Failed to load product');
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [productId]); // Removed initialProduct from deps

  // Fetch similar products
  useEffect(() => {
    if (!product?.subCategory) return;

    const fetchSimilarProducts = async () => {
      try {
        setLoadingSimilar(true);
        setErrorSimilar(null);

        const response = await fetchProductsForSubcategory(product.category, product.subCategory);
        const filtered = Array.isArray(response) 
          ? response.filter(p => p._id !== product._id).slice(0, 10)
          : [];
        
        setSimilarProducts(filtered);
      } catch (err) {
        setErrorSimilar(err.response?.data?.message || err.message || 'Failed to load similar products');
      } finally {
        setLoadingSimilar(false);
      }
    };

    fetchSimilarProducts();
  }, [product?._id, product?.category, product?.subCategory]); // More specific deps

  // Cart handlers
  const handleAddToCart = () => {
    if (!product?.variants?.length || !product._id || !selectedVariant._id) {
      console.error('Missing product or variant data');
      return;
    }

    setIsLoading(true);

    const payload = {
      productId: product._id,
      variantId: selectedVariant._id,
      name: displayName,
      superPrice: selectedVariant.sellingPrice 
        ? `₹${selectedVariant.sellingPrice}` 
        : (product.superrOffer ? `₹${product.superrOffer}` : '₹0'),
      moq: selectedVariant.moq || product.moq || 1,
      image: displayImage || '',
      subcategory: product.subCategory || product.subcategory || 1,
      category: product.category || 1,
      gstPercentage: selectedVariant.gstPercentage || product.gstPercentage || 0,
      gstAmount: (selectedVariant.sellingPrice && selectedVariant.gstPercentage)
        ? ((parseFloat(selectedVariant.sellingPrice) * parseFloat(selectedVariant.gstPercentage) / 100).toFixed(2))
        : '0'
    };

    try {
      addToCart(payload);
    } catch (error) {
      console.error('Error adding to cart:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleIncreaseQuantity = () => {
    if (!cartItem) return;

    setIsLoading(true);
    const sellingPrice = selectedVariant.sellingPrice || product.superrOffer;

    try {
      increaseQuantity(
        cartItem.variantId,
        cartItem.productId,
        sellingPrice ? `₹${sellingPrice}` : '₹0',
        cartItem.gst || selectedVariant.gstPercentage || 0,
        selectedVariant.moq || product.moq || 1
      );
    } catch (error) {
      console.error('Error increasing quantity:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDecreaseQuantity = () => {
    if (!cartItem) return;

    setIsLoading(true);
    const sellingPrice = selectedVariant.sellingPrice || product.superrOffer;

    try {
      decreaseQuantity(
        cartItem.variantId,
        cartItem.productId,
        sellingPrice ? `₹${sellingPrice}` : '₹0',
        cartItem.gst || selectedVariant.gstPercentage || 0,
        selectedVariant.moq || product.moq || 1
      );
    } catch (error) {
      console.error('Error decreasing quantity:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <ScrollView className="flex-1 bg-white">
      {/* Product Image Section */}
      <View className="bg-white" style={{ width: width, height: width }}>
        {loading ? (
          <View className="flex-1 items-center justify-center">
            <ActivityIndicator size="large" color="#2563eb" />
            <Text className="mt-3 text-gray-600 font-medium">Loading...</Text>
          </View>
        ) : error ? (
          <View className="flex-1 items-center justify-center p-4">
            <Text className="text-red-500 text-lg font-medium mb-2">⚠️ Error</Text>
            <Text className="text-red-600 text-sm text-center">{error}</Text>
          </View>
        ) : displayImage ? (
          <Image
            source={{ uri: displayImage }}
            className="w-full h-full"
            resizeMode="contain"
          />
        ) : (
          <View className="flex-1 items-center justify-center">
            <Text className="text-gray-400 text-6xl mb-4">📷</Text>
            <Text className="text-gray-500">No Image Available</Text>
          </View>
        )}
      </View>

      {/* Product Details Section */}
      <View className="px-4 py-6">
        {loading ? (
          <View>
            <View className="h-8 bg-gray-200 rounded mb-4" />
            <View className="h-6 bg-gray-200 rounded mb-2" />
            <View className="h-6 bg-gray-200 rounded mb-4" />
          </View>
        ) : error ? (
          <View className="text-center p-8">
            <Text className="text-red-600 text-lg">{error}</Text>
          </View>
        ) : product ? (
          <View>
            {/* Product Name */}
            <Text className="text-2xl font-semibold text-gray-900 leading-tight mb-4">
              {displayName}
            </Text>

            {/* Price Section with Discount */}
            <View className="mb-2 flex-row items-center gap-2 flex-wrap">
              <Text className={`text-base font-semibold ${selectedVariant.mrp || product.mrp ? 'text-red-500 line-through' : 'text-gray-300'}`}>
                MRP: {selectedVariant.mrp || product.mrp ? `₹${selectedVariant.mrp || product.mrp}` : 'N/A'}
              </Text>

              {discountPercentage && (
                <View className="px-2 py-1 rounded bg-green-50">
                  <Text className="text-sm font-medium text-green-600">
                    {discountPercentage}% OFF
                  </Text>
                </View>
              )}
            </View>

            {/* Super Offer Price */}
            <View className="flex-row items-center mb-4 flex-wrap">
              <Text className="text-lg font-semibold text-pink-500">Superr </Text>
              <Text className="text-lg font-semibold text-purple-500">offer: </Text>
              <Text className={`text-2xl font-bold ${selectedVariant.sellingPrice || product.superrOffer ? 'text-gray-800' : 'text-gray-400'}`}>
                {selectedVariant.sellingPrice || product.superrOffer ? `₹${selectedVariant.sellingPrice || product.superrOffer}` : 'N/A'}
              </Text>
            </View>

            {/* GST Info */}
            <View className="flex-row gap-6 mb-4">
              <View className="flex-row items-center gap-2">
                <Text className="font-medium text-gray-700">GST:</Text>
                <View className="bg-green-100 px-2 py-1 rounded-md">
                  <Text className="text-green-800 text-sm font-medium">
                    {selectedVariant.gstPercentage || product.gstPercentage ? `${selectedVariant.gstPercentage || product.gstPercentage}%` : 'N/A'}
                  </Text>
                </View>
              </View>

              <View className="flex-row items-center gap-2">
                <Text className="font-medium text-gray-700">MOQ:</Text>
                <View className="bg-blue-100 px-2 py-1 rounded-md">
                  <Text className="text-blue-800 text-sm font-medium">
                    {selectedVariant.moq || product.moq || '--'}pcs
                  </Text>
                </View>
              </View>
            </View>

            {/* Description */}
            {product.description && (
              <View className="bg-gray-50 rounded-xl p-4 border border-gray-100 mb-6">
                <Text className="text-gray-600 leading-relaxed">
                  {String(product.description)}
                </Text>
              </View>
            )}

            {/* Quantity Control Section */}
            <View className="mb-6">
              {!addedToCart ? (
                <TouchableOpacity
                  className={`h-14 rounded-xl bg-blue-600 items-center justify-center active:bg-blue-700 ${isLoading ? 'opacity-50' : ''}`}
                  onPress={handleAddToCart}
                  disabled={isLoading}
                  activeOpacity={0.8}
                >
                  {isLoading ? (
                    <View className="flex-row items-center justify-center gap-2">
                      <ActivityIndicator size="small" color="#ffffff" />
                      <Text className="text-white font-semibold text-lg">Adding...</Text>
                    </View>
                  ) : (
                    <Text className="text-white font-semibold text-lg">Add to Cart</Text>
                  )}
                </TouchableOpacity>
              ) : (
                <View className="flex-row items-center justify-center">
                  <View className="flex-row items-center bg-white rounded-2xl shadow-lg border border-gray-200 overflow-hidden">
                    <TouchableOpacity
                      className={`w-14 h-14 bg-blue-900 items-center justify-center active:bg-blue-800 ${isLoading ? 'opacity-50' : ''}`}
                      onPress={handleDecreaseQuantity}
                      disabled={isLoading}
                      activeOpacity={0.7}
                    >
                      <Text className="text-white font-bold text-2xl">−</Text>
                    </TouchableOpacity>

                    <View className="w-20 h-14 bg-blue-50 items-center justify-center">
                      <Text className="text-gray-800 font-semibold text-xl">{currentQuantity}</Text>
                    </View>

                    <TouchableOpacity
                      className={`w-14 h-14 bg-blue-900 items-center justify-center active:bg-blue-800 ${isLoading ? 'opacity-50' : ''}`}
                      onPress={handleIncreaseQuantity}
                      disabled={isLoading}
                      activeOpacity={0.7}
                    >
                      <Text className="text-white font-bold text-2xl">+</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              )}
            </View>
          </View>
        ) : null}
      </View>

      {/* Similar Products Section */}
      <View className="px-4 pb-8">
        <Text className="text-2xl font-bold text-gray-900 mb-4">
          Similar Products
        </Text>

        {loadingSimilar ? (
          <View className="items-center justify-center py-12">
            <ActivityIndicator size="large" color="#2563eb" />
            <Text className="mt-3 text-gray-600 font-medium">Loading similar products...</Text>
          </View>
        ) : errorSimilar ? (
          <View className="items-center justify-center py-12">
            <Text className="text-red-500 text-xl font-medium mb-2">⚠️ Error</Text>
            <Text className="text-red-600">{errorSimilar}</Text>
          </View>
        ) : similarProducts.length === 0 ? (
          <View className="items-center justify-center py-12">
            <Text className="text-gray-400 text-6xl mb-4">📦</Text>
            <Text className="text-gray-500 text-lg">No similar products found.</Text>
          </View>
        ) : (
          <View className="flex-row flex-wrap gap-1">
            {similarProducts.map(prod => {
              const variant = prod.variants?.[0] || {};
              const flatProduct = {
                ...prod,
                image: prod.image || prod.images?.[0] || variant.image || '',
                gstPercentage: String(prod.gstPercentage || variant.gstPercentage || ''),
                price: String(prod.price || variant.unitPrice || ''),
                moq: String(prod.moq || variant.moq || ''),
                superPrice: String(prod.superPrice || variant.sellingPrice || ''),
              };
              return (
                <View key={prod._id} style={{ width: (width - 20) / 2 }}>
                  <ProductCard product={flatProduct} />
                </View>
              );
            })}
          </View>
        )}
      </View>
    </ScrollView>
  );
};

export default ProductsPage;