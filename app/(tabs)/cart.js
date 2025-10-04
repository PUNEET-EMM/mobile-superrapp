import ProductCard from '@/components/Cart/ProductCard';
import ServiceCard from '@/components/Cart/ServiceCard';
import { useCart as useLocalCart } from '@/hooks/Cart';
import { useCategories } from '@/hooks/Categories';
import { useCorporateProfile } from '@/hooks/Corporate';
import { useServiceCart, useServiceRemoveFromCart } from '@/hooks/ServiceCart';
import axiosInstance from '@/services/axiosInstance';
import {
    calculateCartTotal,
    decodeUserLevel,
    getToken,
    validateCartItemsForCheckout
} from '@/utils/helper';
import { Picker } from '@react-native-picker/picker';
import { useRouter } from 'expo-router';
import { Trash2 } from 'lucide-react-native';
import { useEffect, useMemo, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    Dimensions,
    ScrollView,
    Text,
    TouchableOpacity,
    View
} from 'react-native';

const { width } = Dimensions.get('window');

const Cart = () => {
  const router = useRouter();
  const { data: corporateData, isLoading: corporateLoading } = useCorporateProfile();

  // Local cart hook for products
  const {
    cart,
    increaseQuantity,
    decreaseQuantity,
    clearCart,
  } = useLocalCart();

  // Service cart hooks
  const {
    data: serviceCartData,
    isLoading: serviceCartLoading,
    error: serviceCartError,
    refetch: refetchServiceCart
  } = useServiceCart();
  const removeServiceMutation = useServiceRemoveFromCart();

  const { data: categories, isLoading: categoriesLoading, error: categoriesError } = useCategories("product");

  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const [isEmptyingCart, setIsEmptyingCart] = useState(false);
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [removingServices, setRemovingServices] = useState(new Set());

  // Address selection states
  const [selectedBillingAddress, setSelectedBillingAddress] = useState('');
  const [selectedDeliveryAddress, setSelectedDeliveryAddress] = useState('');

  const creditsAvailable = useMemo(() => {
    if (!corporateData) return 0;
    const credits = corporateData.credits ?? 0;
    return Number(credits) || 0;
  }, [corporateData]);

  // Transform address data
  const billingAddressOptions = useMemo(() => {
    if (!corporateData?.profile?.billingAddress) return [];
    return corporateData.profile.billingAddress;
  }, [corporateData]);

  const deliveryAddressOptions = useMemo(() => {
    if (!corporateData?.profile?.deliveryAddress) return [];
    return corporateData.profile.deliveryAddress;
  }, [corporateData]);

  // Set default selections
  useEffect(() => {
    if (billingAddressOptions.length > 0 && !selectedBillingAddress) {
      setSelectedBillingAddress(billingAddressOptions[0]._id);
    }
  }, [billingAddressOptions, selectedBillingAddress]);

  useEffect(() => {
    if (deliveryAddressOptions.length > 0 && !selectedDeliveryAddress) {
      setSelectedDeliveryAddress(deliveryAddressOptions[0]._id);
    }
  }, [deliveryAddressOptions, selectedDeliveryAddress]);

  // Auto dismiss messages
  useEffect(() => {
    if (success) {
      const timer = setTimeout(() => setSuccess(''), 3000);
      return () => clearTimeout(timer);
    }
  }, [success]);

  useEffect(() => {
    if (error) {
      const timer = setTimeout(() => setError(''), 5000);
      return () => clearTimeout(timer);
    }
  }, [error]);

useEffect(() => {
  const checkToken = async () => {
    const token = await getToken();
    if (!token) {
      router.push('/login');
    }
  };
  checkToken();
}, [router]);

 const [userLevel, setUserLevel] = useState(null);

  useEffect(() => {
    const fetchLevel = async () => {
      const level = await decodeUserLevel();
      setUserLevel(level);
    };
    fetchLevel();
  }, []);
  // Transform cart data
  const cartItems = useMemo(() => {
    if (!cart?.items?.length) return [];
    
    return cart.items.map((item) => ({
      name: item.name || '',
      image: item.image || '',
      gstPercentage: item.gst || item.gstPercentage || 0,
      gstTotal: item.gstTotal || 0,
      qty: item.quantity || 1,
      productId: item.productId || '',
      variantId: item.variantId || '',
      categoryId: item.categoryId || '',
      superPrice: `₹${item.sellingPrice || 0}`,
      price: item.sellingPrice || 0,
      totalPrice: item.totalPrice || 0,
      moq: item.moq || 1,
      _id: `${item.productId}_${item.variantId}`,
      subcategory: item.subCategoryId || item.subcategory || '',
      sellingPrice: item.sellingPrice || 0,
    }));
  }, [cart]);

  const serviceItems = useMemo(() => {
    if (!serviceCartData || serviceCartData?.message === 'No cart found!' || !serviceCartData?.items) return [];

    const items = Array.isArray(serviceCartData.items) ? serviceCartData.items : [];
    return items.map((item) => ({
      name: item.name || '',
      image: item.image || '',
      timeSlot: item.time || '',
      date: item.date || '',
      basePrice: item.basePrice ?? 0,
      totalPrice: item.totalPrice ?? undefined,
      visitCharge: item.visitCharge ?? undefined,
      price: item.price ?? 0,
      gstPercentage: item.gstPercentage || 0,
      gstTotal: item.gstTotal || '',
      qty: item.qty || item.quantity || 1,
      serviceId: item.serviceId || item._id || item.id || '',
    }));
  }, [serviceCartData]);

  // Cart validation
  const cartValidation = useMemo(() => {
    return validateCartItemsForCheckout(cartItems, categories || []);
  }, [cartItems, categories]);

  const getCurrentError = () => {
    if (error) return error;
    if (serviceCartError?.message) return serviceCartError.message;
    if (categoriesError?.message) return categoriesError.message;
    if (removeServiceMutation.error?.message) return removeServiceMutation.error.message;
    return null;
  };

  const currentError = getCurrentError();

  const handleRemoveService = async (service) => {
    if (!service?.serviceId) return;

    const serviceKey = `${service.serviceId}`;
    setRemovingServices(prev => new Set([...prev, serviceKey]));

    try {
      await removeServiceMutation.mutateAsync(service.serviceId);
    } catch (error) {
      console.error('Failed to remove service:', error);
    } finally {
      setRemovingServices(prev => {
        const newSet = new Set(prev);
        newSet.delete(serviceKey);
        return newSet;
      });
    }
  };

  const handleProductIncrement = (item) => {
    increaseQuantity(
      item.variantId,
      item.productId,
      `₹${item.sellingPrice}`,
      item.gstPercentage,
      item.moq
    );
  };

  const handleProductDecrement = (item) => {
    decreaseQuantity(
      item.variantId,
      item.productId,
      `₹${item.sellingPrice}`,
      item.gstPercentage,
      item.moq
    );
  };

  const handleEmptyCart = () => {
    Alert.alert(
      'Empty Cart',
      'Are you sure you want to empty your cart?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Empty',
          style: 'destructive',
          onPress: async () => {
            setIsEmptyingCart(true);
            try {
              clearCart();
              const res = await axiosInstance.delete("cart");
              if (res?.status >= 200 && res?.status < 300) {
                await refetchServiceCart();
                setSuccess('Cart emptied successfully');
                setError('');
              }
            } catch (error) {
              setError('Failed to empty cart. Please try again.');
            } finally {
              setIsEmptyingCart(false);
            }
          }
        }
      ]
    );
  };

  const handleCheckout = async () => {
    const token =  await getToken();
    const level =  await decodeUserLevel();
    console.log('User Level:', level);

    if (!token || !['level1', 'level2'].includes(level)) {
      setError('Authentication required');
      return;
    }

    if (!selectedBillingAddress) {
      setError('Please select a billing address');
      return;
    }

    if (!selectedDeliveryAddress) {
      setError('Please select a delivery address');
      return;
    }

    const cartTotal = calculateCartTotal(cartItems, serviceItems);
    if (cartTotal > creditsAvailable) {
      setError('Insufficient credits available');
      return;
    }

    if (!cartValidation.isValid) {
      const invalidCategoryNames = cartValidation.invalidCategories.map(cat => cat.name).join(', ');
      setError(`Minimum order value not met for: ${invalidCategoryNames}`);
      return;
    }

    if (cartItems.length === 0 && serviceItems.length === 0) {
      setError('Cart is empty');
      return;
    }

    setIsCheckingOut(true);

    const selectedBilling = billingAddressOptions.find(addr => addr._id === selectedBillingAddress);
    const selectedDelivery = deliveryAddressOptions.find(addr => addr._id === selectedDeliveryAddress);

    const payload = {
      billingAddress: selectedBilling?.address || '',
      deliveryAddress: selectedDelivery?.address || '',
      ...(cartItems.length > 0 && {
        items: cartItems.map((it) => ({
          productId: it.productId,
          variantId: it.variantId,
          categoryId: Number(it.categoryId),
          quantity: it.qty,
          name: it.name,
          sellingPrice: it.price || it.sellingPrice || '',
          subCategoryId: Number(it.subcategory)
        })),
      }),
    };

    const endpoint = level === 'level2' ? "approval" : "order";

    try {
        console.log('Checkout payload:', payload);
      const res = await axiosInstance.post(endpoint, payload);
      console.log('Checkout response:', res);
      if (res?.status >= 200 && res?.status < 300) {
        clearCart();
        refetchServiceCart();
        if (level === 'level2') {
          router.push('/order-sent-for-approval');
        } else {
          router.push('/order-placed');
        }
      } else {
        setError('Checkout failed. Please try again.');
      }
    } catch {
      setError('Checkout failed. Please try again.');
    } finally {
      setIsCheckingOut(false);
    }
  };

  const summary = useMemo(() => {
    const subtotal =
      cartItems.reduce((sum, it) => sum + (parseFloat(it.price || 0) * (it.qty || 1)), 0) +
      serviceItems.reduce((sum, s) => sum + (parseFloat(s.basePrice || 0)), 0);

    const gst =
      cartItems.reduce((sum, it) => sum + (parseFloat(it.gstTotal || 0)), 0) +
      serviceItems.reduce((sum, s) => sum + (parseFloat(s.gstTotal || 0)), 0);

    const total =
      cartItems.reduce((sum, it) => sum + (parseFloat(it.totalPrice || 0)), 0) +
      serviceItems.reduce((sum, s) => sum + (parseFloat(s.totalPrice || 0)), 0);

    return {
      subtotal: subtotal.toFixed(2),
      gst: gst.toFixed(2),
      total: total.toFixed(2),
    };
  }, [cartItems, serviceItems]);

  const isLoading = serviceCartLoading || categoriesLoading || corporateLoading;

  if (isLoading) {
    return (
      <View className="flex-1 bg-white items-center justify-center">
        <ActivityIndicator size="large" color="#2563eb" />
        <Text className="mt-4 text-gray-600 font-medium">Loading cart...</Text>
      </View>
    );
  }

  return (
    <ScrollView className="flex-1 bg-white">
      {/* Header */}
      <View className="px-4 pt-6 pb-4 border-b border-gray-100">
        <View className="flex-row items-center justify-between">
          <View className="flex-1">
            <Text className="text-2xl font-bold text-gray-900">
              {cartItems.length + serviceItems.length > 0 ? 'Your Cart' : 'Empty Cart'}
            </Text>
            <Text className="text-sm text-gray-600 mt-1">
              {cartItems.length + serviceItems.length} item{cartItems.length + serviceItems.length === 1 ? '' : 's'}
            </Text>
          </View>

          {(cartItems.length > 0 || serviceItems.length > 0) && (
            <TouchableOpacity
              className="w-12 h-12 rounded-xl bg-red-50 border border-red-200 items-center justify-center active:bg-red-100"
              onPress={handleEmptyCart}
              disabled={isEmptyingCart}
              activeOpacity={0.7}
            >
              {isEmptyingCart ? (
                <ActivityIndicator size="small" color="#dc2626" />
              ) : (
                <Trash2 color="#dc2626" size={20} />
              )}
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Success Message */}
      {success && (
        <View className="mx-4 mt-4 p-4 bg-green-50 border border-green-200 rounded-xl">
          <Text className="text-sm font-medium text-green-800">{success}</Text>
        </View>
      )}

      {/* Error Message */}
      {currentError && (
        <View className="mx-4 mt-4 p-4 bg-red-50 border border-red-200 rounded-xl">
          <Text className="text-sm font-medium text-red-800">{currentError}</Text>
        </View>
      )}

      {/* Category Validation Warning */}
      {cartItems.length > 0 && !cartValidation.isValid && (
        <View className="mx-4 mt-4 p-4 bg-yellow-50 border border-yellow-200 rounded-xl">
          <Text className="text-sm font-semibold text-yellow-900 mb-2">
            Minimum Order Requirements
          </Text>
          <Text className="text-sm text-yellow-800 mb-2">
            These categories need ₹4,000 minimum:
          </Text>
          {cartValidation.invalidCategories.map((category, index) => (
            <Text key={index} className="text-sm text-yellow-800 ml-2">
              • {category.name}: ₹{category.currentTotal.toFixed(2)} 
              <Text className="text-red-600"> (Need ₹{category.shortfall.toFixed(2)} more)</Text>
            </Text>
          ))}
        </View>
      )}

      {/* Empty State */}
      {cartItems.length === 0 && serviceItems.length === 0 && (
        <View className="flex-1 items-center justify-center px-6 py-20">
          <View className="w-20 h-20 rounded-full bg-blue-100 items-center justify-center mb-4">
            <Text className="text-4xl">🛒</Text>
          </View>
          <Text className="text-xl font-bold text-gray-900 mb-2">Your cart is empty</Text>
          <Text className="text-base text-gray-600 text-center mb-6">
            Start adding products to your cart
          </Text>
          <TouchableOpacity
            className="px-6 py-3 bg-blue-600 rounded-xl active:bg-blue-700"
            onPress={() => router.push('/app')}
            activeOpacity={0.8}
          >
            <Text className="text-white font-semibold text-base">Browse Products</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Products Section */}
      {cartItems.length > 0 && (
        <View className="px-4 mt-6">
          <Text className="text-xl font-bold text-gray-900 mb-4">Products</Text>
          {cartItems.map((item) => (
            <ProductCard
              key={`${item.productId}_${item.variantId}`}
              item={item}
              onDecrement={() => handleProductDecrement(item)}
              onIncrement={() => handleProductIncrement(item)}
            />
          ))}
        </View>
      )}

      {/* Services Section */}
      {serviceItems.length > 0 && (
        <View className="px-4 mt-6">
          <Text className="text-xl font-bold text-gray-900 mb-4">Services</Text>
          {serviceItems.map((service) => {
            const serviceKey = `${service.serviceId}`;
            const isServiceRemoving = removingServices.has(serviceKey);

            return (
              <ServiceCard
                key={serviceKey}
                image={service.image}
                name={service.name}
                timeSlot={service.timeSlot}
                date={service.date}
                price={
                  service.totalPrice
                    ? `₹${service.totalPrice}`
                    : service.visitCharge
                      ? `₹${service.visitCharge}`
                      : service.price ? `₹${service.price}` : ''
                }
                onRemove={() => handleRemoveService(service)}
                isRemoving={isServiceRemoving}
              />
            );
          })}
        </View>
      )}

      {/* Order Summary */}
      {(cartItems.length > 0 || serviceItems.length > 0) && (
        <View className="mx-4 mt-6 mb-6 p-5 bg-white border border-gray-200 rounded-2xl">
          <Text className="text-xl font-bold text-gray-900 mb-4">Order Summary</Text>

          {/* Summary Details */}
          <View className="space-y-3 mb-4">
            <View className="flex-row justify-between">
              <Text className="text-base text-gray-600">Subtotal</Text>
              <Text className="text-base text-gray-900">₹{summary.subtotal}</Text>
            </View>
            <View className="flex-row justify-between">
              <Text className="text-base text-gray-600">GST</Text>
              <Text className="text-base text-gray-900">₹{summary.gst}</Text>
            </View>
            <View className="h-px bg-gray-200" />
            <View className="flex-row justify-between">
              <Text className="text-lg font-semibold text-gray-900">Total</Text>
              <Text className="text-lg font-bold text-gray-900">₹{summary.total}</Text>
            </View>
          </View>

          {/* Credits Available */}
          <View className="p-4 bg-blue-50 rounded-xl mb-4">
            <View className="flex-row justify-between items-center">
              <Text className="text-base text-gray-700">Credits Available</Text>
              <Text className="text-lg font-bold text-blue-600">
                {creditsAvailable.toLocaleString('en-IN', {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </Text>
            </View>
          </View>

          {/* Billing Address */}
          <View className="mb-4">
            <Text className="text-sm font-semibold text-gray-700 mb-2">
              Billing Address *
            </Text>
            <View className="border border-gray-300 rounded-xl overflow-hidden bg-white">
              <Picker
                selectedValue={selectedBillingAddress}
                onValueChange={setSelectedBillingAddress}
                style={{ height: 50 }}
              >
                <Picker.Item label="Select billing address..." value="" />
                {billingAddressOptions.map((addr) => (
                  <Picker.Item key={addr._id} label={addr.address} value={addr._id} />
                ))}
              </Picker>
            </View>
          </View>

          {/* Delivery Address */}
          <View className="mb-4">
            <Text className="text-sm font-semibold text-gray-700 mb-2">
              Delivery Address *
            </Text>
            <View className="border border-gray-300 rounded-xl overflow-hidden bg-white">
              <Picker
                selectedValue={selectedDeliveryAddress}
                onValueChange={setSelectedDeliveryAddress}
                style={{ height: 50 }}
              >
                <Picker.Item label="Select delivery address..." value="" />
                {deliveryAddressOptions.map((addr) => (
                  <Picker.Item key={addr._id} label={addr.address} value={addr._id} />
                ))}
              </Picker>
            </View>
          </View>

          {/* GSTIN */}
          {corporateData?.profile?.gstin && (
            <View className="p-4 bg-blue-50 rounded-xl mb-4">
              <Text className="text-sm font-semibold text-gray-900 mb-1">GSTIN</Text>
              <Text className="text-sm text-gray-700">{corporateData.profile.gstin}</Text>
            </View>
          )}

          {/* Checkout Button */}
          <TouchableOpacity
            className={`h-14 rounded-xl items-center justify-center ${
              isCheckingOut || !selectedBillingAddress || !selectedDeliveryAddress
                ? 'bg-gray-400'
                : 'bg-blue-600 active:bg-blue-700'
            }`}
            onPress={handleCheckout}
            disabled={isCheckingOut || !selectedBillingAddress || !selectedDeliveryAddress}
            activeOpacity={0.8}
          >
            {isCheckingOut ? (
              <View className="flex-row items-center">
                <ActivityIndicator size="small" color="#ffffff" />
                <Text className="text-white font-semibold text-lg ml-2">
                  {userLevel === 'level2' ? 'Sending...' : 'Processing...'}
                </Text>
              </View>
            ) : (
              <Text className="text-white font-semibold text-lg">
                {userLevel === 'level2' ? 'Send for Approval' : 'Checkout'}
              </Text>
            )}
          </TouchableOpacity>
        </View>
      )}
    </ScrollView>
  );
};

export default Cart;