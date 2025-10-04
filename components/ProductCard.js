import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { ActivityIndicator, Image, Pressable, Text, TouchableOpacity, View } from 'react-native';
import { useCart } from '../hooks/Cart';

const ProductCard = ({ product }) => {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  const {
    cart,
    addToCart,
    increaseQuantity,
    decreaseQuantity,
    removeFromCart,
    getItemQuantity,
    isItemInCart,
    findItemInCart
  } = useCart();

  const cartItems = cart.items || [];

  const cartItem = useMemo(() => {
    if (!product._id || !product.variants?.length) return null;

    const variant = product.variants[0];
    const foundItem = findItemInCart(variant._id, product._id);

    return foundItem;
  }, [cartItems, product._id, product.variants, findItemInCart]);

  const addedToCart = !!cartItem;
  const quantity = cartItem ? cartItem.quantity : 0;

  const getTruncatedName = (name) => {
    return name;
  };

  const displayNameRaw = (product.name && product.name.trim() !== '')
    ? product.name
    : (product.productName && product.productName.trim() !== '')
      ? product.productName
      : (product.title && product.title.trim() !== '')
        ? product.title
        : 'Unnamed Product';
  const displayName = displayNameRaw !== 'Unnamed Product' ? getTruncatedName(displayNameRaw) : displayNameRaw;
  const displayImage = product.image && product.image !== ''
    ? product.image
    : (product.images && product.images.length > 0 ? product.images[0] : null);

  const superrOffer = product.superrOffer && product.superrOffer !== ''
    ? product.superrOffer
    : (product.variants && product.variants.length > 0 && product.variants[0].sellingPrice)
      ? product.variants[0].sellingPrice
      : '';

  const mrp = product.mrp && product.mrp !== ''
    ? product.mrp
    : (product.variants && product.variants.length > 0 && product.variants[0].mrp)
      ? product.variants[0].mrp
      : '';

  const discountPercentage = useMemo(() => {
    if (!mrp || !superrOffer) return null;

    const mrpValue = parseFloat(mrp);
    const sellingPrice = parseFloat(superrOffer);

    if (mrpValue <= 0 || sellingPrice <= 0 || sellingPrice >= mrpValue) return null;

    const discount = ((mrpValue - sellingPrice) / mrpValue) * 100;
    return Math.round(discount);
  }, [mrp, superrOffer]);

  const handleAddToCart = () => {
    setIsLoading(true);

    if (!product.variants?.length) {
      console.error('No variants available');
      setIsLoading(false);
      return;
    }

    const variant = product.variants[0];
    const productId = product._id;
    const variantId = variant._id;

    if (!productId || !variantId) {
      console.error('Missing IDs - Product:', productId, 'Variant:', variantId);
      setIsLoading(false);
      return;
    }

    const payload = {
      productId: productId,
      variantId: variantId,
      name: product.name || product.productName || product.title || 'Unnamed Product',
      superPrice: variant.sellingPrice ? `₹${variant.sellingPrice}` : (superrOffer ? `₹${superrOffer}` : '₹0'),
      moq: variant.moq || product.moq || 1,
      image: variant.image || displayImage || '',
      subcategory: product.subCategory || product.subcategory || 1,
      category: product.category || 1,
      gstPercentage: variant.gstPercentage || product.gstPercentage || 0,
      gstAmount: (variant.sellingPrice && variant.gstPercentage)
        ? ((parseFloat(variant.sellingPrice) * parseFloat(variant.gstPercentage) / 100).toFixed(2))
        : '0'
    };

    try {
      addToCart(payload);
      setIsLoading(false);
    } catch (error) {
      console.error('Error adding to cart:', error);
      setIsLoading(false);
    }
  };

  const handleIncreaseQuantity = () => {
    setIsLoading(true);

    if (!cartItem || !product.variants?.length) {
      setIsLoading(false);
      return;
    }

    const variant = product.variants[0];

    try {
      increaseQuantity(
        cartItem.variantId,
        cartItem.productId,
        cartItem.sellingPrice ? `₹${cartItem.sellingPrice}` : (superrOffer ? `₹${superrOffer}` : '₹0'),
        cartItem.gst || variant.gstPercentage || 0,
        variant.moq || product.moq || 1
      );
      setIsLoading(false);
    } catch (error) {
      console.error('Error increasing quantity:', error);
      setIsLoading(false);
    }
  };

  const handleDecreaseQuantity = () => {
    setIsLoading(true);

    if (!cartItem || !product.variants?.length) {
      setIsLoading(false);
      return;
    }

    const variant = product.variants[0];

    try {
      decreaseQuantity(
        cartItem.variantId,
        cartItem.productId,
        cartItem.sellingPrice ? `₹${cartItem.sellingPrice}` : (superrOffer ? `₹${superrOffer}` : '₹0'),
        cartItem.gst || variant.gstPercentage || 0,
        variant.moq || product.moq || 1
      );
      setIsLoading(false);
    } catch (error) {
      console.error('Error decreasing quantity:', error);
      setIsLoading(false);
    }
  };

  const handleCardClick = () => {
    if (!product._id) {
      console.error('ERROR: Product ID is missing!');
      return;
    }
    router.push({
      pathname: `/productspage/${product._id}`,
      params: {
        product: JSON.stringify(product)
      }
    });
  };

  return (
    <Pressable
      onPress={handleCardClick}
      className="bg-white rounded-lg shadow-md active:shadow-lg overflow-hidden border border-gray-200 mb-4"
    >
      {/* GST Badge */}
      <View className="absolute right-2 top-2 z-10 flex-col gap-1">
        <View className={`px-2 py-1 rounded-full ${product.gstPercentage
          ? 'bg-blue-300/80'
          : 'bg-gray-100'
          }`}>
          <Text className={`text-xs font-bold ${product.gstPercentage ? 'text-black/80' : 'text-gray-400'}`}>
            {product.gstPercentage ? `+GST ${product.gstPercentage}%` : 'GST --%'}
          </Text>
        </View>
      </View>

      {/* Product Image */}
      <View className="aspect-square bg-gray-50">
        {displayImage ? (
          <Image
            source={{ uri: displayImage }}
            className="w-full h-full"
            resizeMode="contain"
          />
        ) : (
          <View className="w-full h-full flex items-center justify-center">
            <Text className="text-sm text-gray-400">No Image</Text>
          </View>
        )}
      </View>

      {/* Product Info */}
      <View className="p-4">
        {/* Product Name */}
        <Text className="font-semibold text-gray-900 text-sm mb-1" numberOfLines={1}>
          {displayName}
        </Text>

        {/* Price Section with Discount */}
        <View className="mb-1 flex-row items-center gap-2 flex-wrap">
          <Text className={`text-xs font-semibold ${mrp ? 'text-red-500 line-through' : 'text-gray-300'}`}>
            MRP: {mrp ? `₹${mrp}` : 'N/A'}
          </Text>

          {discountPercentage && (
            <View className="px-2 py-1 rounded bg-green-50">
              <Text className="text-xs font-medium text-green-600">
                {discountPercentage}% OFF
              </Text>
            </View>
          )}
        </View>

        {/* Superr Offer */}
        <View className="mb-2 flex-row items-center">
          <Text className="text-sm font-semibold text-pink-500">Superr </Text>
          <Text className="text-sm font-semibold text-purple-500">offer: </Text>
          <Text className={`text-sm font-bold ${superrOffer ? 'text-gray-800' : 'text-gray-400'}`}>
            {superrOffer ? `₹${superrOffer}` : 'N/A'}
          </Text>
        </View>

        {/* MOQ */}
        <View className="flex-row justify-between mb-3">
          <Text className="text-xs text-gray-600">
            MOQ: {product.moq || product.variants?.[0]?.moq || '--'}pcs
          </Text>
        </View>

        {/* Add to Cart / Quantity Controls */}
        <View className="mt-auto">
          {!addedToCart ? (
            <TouchableOpacity
              className={`h-11 rounded-lg bg-blue-100/60 items-center justify-center active:bg-blue-200/80 ${isLoading ? 'opacity-50' : ''}`}
              onPress={handleAddToCart}
              disabled={isLoading}
              activeOpacity={0.7}
            >
              {isLoading ? (
                <View className="flex-row items-center justify-center gap-2">
                  <ActivityIndicator size="small" color="#1e3a8a" />
                  <Text className="text-sm text-blue-900 font-medium">Adding...</Text>
                </View>
              ) : (
                <Text className="text-sm text-blue-900 font-medium">Add to Cart</Text>
              )}
            </TouchableOpacity>
          ) : (
            <View className="flex-row items-center h-11">
              {/* Decrease Button */}
              <TouchableOpacity
                className={`w-10 h-full bg-blue-900 rounded-l-2xl items-center justify-center active:bg-blue-800 ${isLoading ? 'opacity-50' : ''}`}
                onPress={handleDecreaseQuantity}
                disabled={isLoading}
                activeOpacity={0.7}
              >
                <Text className="text-white font-bold text-xl">−</Text>
              </TouchableOpacity>

              {/* Quantity Display */}
              <View className="flex-1 h-full bg-blue-100 items-center justify-center">
                <Text className="text-lg text-blue-900 font-semibold">{quantity}</Text>
              </View>

              {/* Increase Button */}
              <TouchableOpacity
                className={`w-10 h-full bg-blue-900 rounded-r-2xl items-center justify-center active:bg-blue-800 ${isLoading ? 'opacity-50' : ''}`}
                onPress={handleIncreaseQuantity}
                disabled={isLoading}
                activeOpacity={0.7}
              >
                <Text className="text-white font-bold text-xl">+</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      </View>
    </Pressable>
  );
};

export default ProductCard;