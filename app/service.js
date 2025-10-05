import { useCategoriesWithSubcategories } from '@/hooks/Categories';
import { useServiceAddToCart, useServiceCart, useServiceRemoveFromCart } from '@/hooks/ServiceCart';
import { fetchService } from '@/services/api/ServiceApi';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Clock, Home } from 'lucide-react-native';
import { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Dimensions,
  Image,
  Modal,
  Platform,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from "react-native-safe-area-context";


const { width: SCREEN_WIDTH } = Dimensions.get('window');

const getServiceImage = (apiImage) => {
  if (!apiImage) return null;
  if (apiImage.startsWith('http')) return apiImage;
  return `https://backend.superrapp.com/uploads/${apiImage}`;
};

const formatDateForAPI = (date) => {
  if (!date) return '';
  const months = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];
  return `${date.getDate()} ${months[date.getMonth()]} ${date.getFullYear()}`;
};

const formatTime = (date) => {
  if (!date) return '';
  const hours = date.getHours();
  const minutes = date.getMinutes();
  const hour12 = hours % 12 || 12;
  const ampm = hours >= 12 ? 'PM' : 'AM';
  return `${hour12}:${minutes.toString().padStart(2, '0')} ${ampm}`;
};

// Time Picker Modal Component
const TimePickerModal = ({ visible, onClose, onSelect, selectedTime }) => {
  const [tempTime, setTempTime] = useState(selectedTime || new Date());

  const generateTimes = () => {
    const times = [];
    for (let hour = 9; hour <= 21; hour++) {
      for (let minute = 0; minute < 60; minute += 15) {
        if (hour === 21 && minute > 0) break;
        const date = new Date();
        date.setHours(hour, minute, 0, 0);
        times.push(date);
      }
    }
    return times;
  };

  const times = generateTimes();

  return (
    <Modal visible={visible} transparent animationType="slide">
      <View className="flex-1 justify-end bg-black/50">
        <View className="bg-white rounded-t-3xl max-h-[70%]">
          {/* Header */}
          <View className="flex-row justify-between items-center p-4 border-b border-gray-200">
            <Text className="text-lg font-semibold text-gray-900">Select Time</Text>
            <TouchableOpacity onPress={onClose}>
              <Text className="text-blue-600 font-semibold">Cancel</Text>
            </TouchableOpacity>
          </View>

          {/* Popular Times */}
          <View className="p-4 border-b border-gray-100">
            <Text className="text-xs font-medium text-gray-500 mb-2">Popular Times</Text>
            <View className="flex-row flex-wrap gap-2">
              {times.filter(t => [9, 10, 14, 16, 18].includes(t.getHours()) && t.getMinutes() === 0).map((time, idx) => (
                <TouchableOpacity
                  key={idx}
                  onPress={() => {
                    onSelect(time);
                    onClose();
                  }}
                  className="px-3 py-1.5 bg-blue-50 rounded-lg"
                >
                  <Text className="text-xs text-blue-600 font-medium">{formatTime(time)}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* All Times */}
          <ScrollView className="max-h-80">
            {times.map((time, idx) => (
              <TouchableOpacity
                key={idx}
                onPress={() => {
                  onSelect(time);
                  onClose();
                }}
                className={`px-4 py-3 border-b border-gray-50 ${
                  selectedTime && time.getHours() === selectedTime.getHours() && 
                  time.getMinutes() === selectedTime.getMinutes()
                    ? 'bg-blue-50'
                    : ''
                }`}
              >
                <Text className={`text-base ${
                  selectedTime && time.getHours() === selectedTime.getHours() && 
                  time.getMinutes() === selectedTime.getMinutes()
                    ? 'text-blue-600 font-semibold'
                    : 'text-gray-700'
                }`}>
                  {formatTime(time)}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};

export default function ServicePage() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const didInit = useRef(false);
  const scrollViewRef = useRef(null);

  const {
    data: categoriesWithSubcategories = [],
    isLoading: categoriesLoading,
    error: categoriesError,
  } = useCategoriesWithSubcategories('service');

  const { data: serviceCart, isLoading: cartLoading } = useServiceCart();
  const addToCartMutation = useServiceAddToCart();
  const removeServiceMutation = useServiceRemoveFromCart();

  const [selectedCategory, setSelectedCategory] = useState(null);
  const [selectedSubcategory, setSelectedSubcategory] = useState(null);
  const [serviceData, setServiceData] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [officeArea, setOfficeArea] = useState('');
  const [numPeople, setNumPeople] = useState('');
  const [selectedDate, setSelectedDate] = useState(null);
  const [scheduleTime, setScheduleTime] = useState(null);
  const [cartMessage, setCartMessage] = useState('');

  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);

  const isServiceInCart = () => {
    if (!serviceCart?.items || !serviceData?._id) return false;
    return serviceCart.items.some(item => item.serviceId === serviceData._id);
  };

  const getCartItem = () => {
    if (!serviceCart?.items || !serviceData?._id) return null;
    return serviceCart.items.find(item => item.serviceId === serviceData._id);
  };

  // Initialize from URL
  useEffect(() => {
    if (categoriesLoading) return;

    const categoryParam = params.category;
    const subcategoryParam = params.subcategory;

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
      didInit.current = true;
    }
  }, [categoriesLoading, categoriesWithSubcategories, params.category, params.subcategory]);

  // Clear inputs on URL change
  useEffect(() => {
    setOfficeArea('');
    setNumPeople('');
    setSelectedDate(null);
    setScheduleTime(null);
    setCartMessage('');
  }, [params.category, params.subcategory]);

  // Fetch service
  useEffect(() => {
    if (!didInit.current) return;

    const categoryUniqueId = selectedCategory?.uniqueId;
    const subcategoryUniqueId = selectedSubcategory?.uniqueId;

    if (!categoryUniqueId) {
      setServiceData({});
      setLoading(false);
      return;
    }

    const loadService = async () => {
      setLoading(true);
      setError(null);

      try {
        const data = await fetchService(categoryUniqueId, subcategoryUniqueId);
        setServiceData(data);
      } catch (err) {
        setServiceData({});
        setError(null);
      } finally {
        setLoading(false);
      }
    };

    loadService();
  }, [selectedCategory, selectedSubcategory]);

  const handleSubcategoryClick = (subcategory) => {
    setSelectedSubcategory(subcategory);
    router.push(`/service?category=${selectedCategory.uniqueId}&subcategory=${subcategory.uniqueId}`);
    scrollViewRef.current?.scrollTo({ y: 0, animated: true });
  };

  const serviceName = serviceData.name || selectedSubcategory?.name || selectedCategory?.name || '';
  const pricingModel = serviceData.pricingModel || 'visit_based';

  const showOfficeArea = pricingModel === 'area_based' ||
    ['Pest Control', 'Office Celebration'].includes(serviceName);

  const showNumPeople = pricingModel === 'people_based' || [
    'Employee Grooming', 'Self Defence Training', 'Employee Care', 'Team Building',
    'In Office Catering', 'Silver Veg Menu', 'Gold Veg Menu', 'Premium Veg Menu',
    'Silver Non-Veg Menu', 'Gold Non-Veg Menu', 'Premium Non-Veg Menu'
  ].includes(serviceName);

  const pricePerSqFt = serviceData.pricePerSqFt || 10;
  const pricePerPerson = serviceData.pricePerPerson || 999;
  const visitCharge = serviceData.visitCharge || 500;

  const isFormValid = () => {
    if (isServiceInCart()) return true;
    return selectedDate &&
      scheduleTime &&
      (!showOfficeArea || (officeArea && Number(officeArea) >= 2000)) &&
      (!showNumPeople || (numPeople && Number(numPeople) >= 10));
  };

  const handleAddToCart = async () => {
    setCartMessage('');

    if (!isFormValid()) {
      Alert.alert('Missing Information', 'Please complete all required fields');
      return;
    }

    const serviceType = pricingModel === 'people_based' || pricingModel === 'area_based' ? 'other' : 'general';
    let userInput = null;

    if (pricingModel === 'people_based' && numPeople) {
      userInput = Number(numPeople);
    } else if (pricingModel === 'area_based' && officeArea) {
      userInput = Number(officeArea);
    }

    const payload = {
      serviceId: serviceData._id,
      date: formatDateForAPI(selectedDate),
      time: formatTime(scheduleTime),
      serviceType,
      ...(userInput !== null ? { userInput } : {})
    };

    try {
      await addToCartMutation.mutateAsync(payload);
      setCartMessage('Service added to cart!');
    } catch (error) {
      setCartMessage('Error adding service to cart');
    }

    setTimeout(() => setCartMessage(''), 3000);
  };

  const handleRemoveFromCart = async () => {
    setCartMessage('');
    const cartItem = getCartItem();

    if (!cartItem) {
      setCartMessage('Service not found in cart');
      setTimeout(() => setCartMessage(''), 3000);
      return;
    }

    try {
      await removeServiceMutation.mutateAsync(cartItem?.serviceId);
      setCartMessage('Service removed from cart!');
      setOfficeArea('');
      setNumPeople('');
      setSelectedDate(null);
      setScheduleTime(null);
    } catch (error) {
      setCartMessage('Error removing service from cart');
    }

    setTimeout(() => setCartMessage(''), 3000);
  };

  const handleCartAction = () => {
    if (isServiceInCart()) {
      handleRemoveFromCart();
    } else {
      handleAddToCart();
    }
  };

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
          Error loading service categories. Please try again.
        </Text>
      </View>
    );
  }

  const serviceInCart = isServiceInCart();
  const cartItem = getCartItem();
  const isProcessing = addToCartMutation.isPending || removeServiceMutation.isPending;
  const minDate = new Date();
  minDate.setDate(minDate.getDate() + 1);

  return (
      <SafeAreaView className="flex-1 bg-gray-50">    
    <View className="flex-1 bg-gray-50">
      <View className="flex-row flex-1">
        {/* Sidebar */}
        {selectedCategory && (
          <View className="w-20 bg-white border-r border-gray-200">
            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: 4, paddingTop: 8 }}>
              {selectedCategory.subcategories?.map((subcategory) => (
                <TouchableOpacity
                  key={subcategory._id}
                  onPress={() => handleSubcategoryClick(subcategory)}
                  className={`mb-2 py-2 px-1 rounded-lg items-center ${
                    selectedSubcategory?.uniqueId === subcategory.uniqueId ? 'bg-blue-100' : 'bg-white'
                  }`}
                >
                  <View className="w-12 h-12 mb-1 bg-white rounded-lg overflow-hidden border border-gray-100">
                    <Image
                      source={{ uri: getServiceImage(subcategory.image) }}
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
              <View className="flex-row items-center">
                <Image
                  source={{ uri: getServiceImage(selectedCategory.image) }}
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
            ) : (
              <View className="items-center py-4">
                <Text className="text-base font-semibold text-gray-900 mb-2 text-center">
                  Select a Service Category
                </Text>
                <TouchableOpacity
                  onPress={() => router.push('/')}
                  className="mt-3 px-5 py-2 bg-blue-600 rounded-lg flex-row items-center"
                >
                  <Home size={16} color="white" />
                  <Text className="text-white font-semibold ml-2 text-sm">Go to Homepage</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>

          {/* Scrollable Content */}
          <ScrollView ref={scrollViewRef} className="flex-1" showsVerticalScrollIndicator={false}>
            {loading ? (
              <View className="py-32 items-center justify-center">
                <ActivityIndicator size="large" color="#2563eb" />
                <Text className="text-gray-600 mt-4 text-sm">Loading service...</Text>
              </View>
            ) : !serviceData || Object.keys(serviceData).length === 0 ? (
              <View className="py-32 items-center px-4">
                <View className="w-16 h-16 bg-gray-100 rounded-full items-center justify-center mb-4">
                  <Clock size={32} color="#9CA3AF" />
                </View>
                <Text className="text-lg font-semibold text-gray-900 mb-2 text-center">Coming Soon</Text>
                <Text className="text-gray-600 text-center text-sm">
                  This service will be available soon
                </Text>
              </View>
            ) : (
              <View className="p-3 flex gap-6 ">
                {/* Service Header */}
                <View className="bg-white rounded-2xl border border-gray-200 p-4">
                  <Text className="text-xl font-semibold text-gray-900 mb-2">{serviceData.name || serviceName}</Text>
                  <View className="flex-row justify-between items-center">
                    <Text className="text-xs text-gray-500">
                      GST: <Text className="font-medium text-gray-700">{serviceData.gstPercentage || 5}%</Text>
                    </Text>
                    <View className="bg-gradient-to-r from-blue-500 to-blue-700 px-4 py-2 rounded-lg">
                      <Text className="text-gray-500 font-semibold">
                        ₹{pricingModel === 'people_based' ? pricePerPerson : pricingModel === 'area_based' ? pricePerSqFt : visitCharge}
                      </Text>
                    </View>
                  </View>
                </View>

                {/* Service Image */}
                <View className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
                  <View className="aspect-[4/3]">
                    {serviceData.image ? (
                      <Image
                        source={{ uri: getServiceImage(serviceData.image) }}
                        className="w-full h-full"
                        resizeMode="cover"
                      />
                    ) : (
                      <View className="w-full h-full bg-gray-100 items-center justify-center">
                        <Text className="text-4xl">🔧</Text>
                        <Text className="text-xs text-gray-500 mt-2">Service Image</Text>
                      </View>
                    )}
                  </View>
                </View>

                {/* Cart Info */}
                {serviceInCart && cartItem && (
                  <View className="bg-green-50 border border-green-200 rounded-2xl p-4">
                    <Text className="text-green-800 font-semibold mb-2">This service is in your cart</Text>
                    <Text className="text-xs text-green-800">Date: {cartItem.date}</Text>
                    <Text className="text-xs text-green-800">Time: {cartItem.time}</Text>
                    {cartItem.userInputValue > 0 && (
                      <Text className="text-xs text-green-800">
                        {cartItem.pricingModel === 'people_based' ? 'People' : 'Area'}: {cartItem.userInputValue}
                      </Text>
                    )}
                    <Text className="text-sm font-semibold text-green-800 mt-1">Total: ₹{cartItem.totalPrice}</Text>
                  </View>
                )}

                {/* Form */}
                {!serviceInCart && (
                  <View className="bg-white rounded-2xl border border-gray-200 p-4 space-y-4">
                    {/* Office Area */}
                    {showOfficeArea && (
                      <View>
                        <Text className="text-sm font-medium text-gray-800 mb-2">Office Area (sq/ft)</Text>
                        <TextInput
                          value={officeArea}
                          onChangeText={setOfficeArea}
                          placeholder="Minimum 2000 sq/ft"
                          keyboardType="numeric"
                          className="border border-gray-300 rounded-lg p-3 text-base"
                        />
                        <Text className="text-sm font-semibold text-gray-800 mt-2">
                          Estimated Price: ₹{officeArea ? Number(officeArea) * pricePerSqFt : 0}
                        </Text>
                      </View>
                    )}

                    {/* Number of People */}
                    {showNumPeople && (
                      <View>
                        <Text className="text-sm font-medium text-gray-800 mb-2">Number of People</Text>
                        <TextInput
                          value={numPeople}
                          onChangeText={setNumPeople}
                          placeholder="Minimum 10 people"
                          keyboardType="numeric"
                          className="border border-gray-300 rounded-lg p-3 text-base bg-blue-50"
                        />
                        <Text className="text-sm font-semibold text-gray-800 mt-2">
                          Estimated Price: ₹{numPeople ? Number(numPeople) * pricePerPerson : 0}
                        </Text>
                      </View>
                    )}

                    {/* Date Picker */}
                    <View>
                      <Text className="text-sm font-medium text-gray-800 mb-2">Select Date</Text>
                      <TouchableOpacity
                        onPress={() => setShowDatePicker(true)}
                        className="border border-gray-300 rounded-lg p-3"
                      >
                        <Text className={selectedDate ? 'text-gray-900' : 'text-gray-400'}>
                          {selectedDate ? selectedDate.toLocaleDateString() : 'Select date'}
                        </Text>
                      </TouchableOpacity>
                      {showDatePicker && (
                        <DateTimePicker
                          value={selectedDate || minDate}
                          mode="date"
                          display="default"
                          minimumDate={minDate}
                          onChange={(event, date) => {
                            setShowDatePicker(Platform.OS === 'ios');
                            if (date) setSelectedDate(date);
                          }}
                        />
                      )}
                    </View>

                    {/* Time Picker */}
                    <View>
                      <Text className="text-sm font-medium text-gray-800 mb-2">Schedule Time</Text>
                      <TouchableOpacity
                        onPress={() => setShowTimePicker(true)}
                        className="border border-gray-300 rounded-lg p-3 flex-row items-center"
                      >
                        <Clock size={16} color="#9CA3AF" />
                        <Text className={`ml-2 ${scheduleTime ? 'text-gray-900' : 'text-gray-400'}`}>
                          {scheduleTime ? formatTime(scheduleTime) : 'Select time (9 AM - 9 PM)'}
                        </Text>
                      </TouchableOpacity>
                      <TimePickerModal
                        visible={showTimePicker}
                        onClose={() => setShowTimePicker(false)}
                        onSelect={(time) => setScheduleTime(time)}
                        selectedTime={scheduleTime}
                      />
                    </View>
                  </View>
                )}

                {/* Message */}
                {cartMessage && (
                  <View className={`p-3 rounded-lg ${
                    cartMessage.includes('Error') ? 'bg-red-50 border border-red-200' : 'bg-green-50 border border-green-200'
                  }`}>
                    <Text className={cartMessage.includes('Error') ? 'text-red-800' : 'text-green-800'}>
                      {cartMessage}
                    </Text>
                  </View>
                )}

                {/* Action Button */}
                <TouchableOpacity
                  onPress={handleCartAction}
                  disabled={!isFormValid() || isProcessing}
                  className={`rounded-xl p-4 items-center ${
                    !isFormValid() || isProcessing
                      ? 'bg-gray-300'
                      : serviceInCart
                      ? 'bg-red-600'
                      : 'bg-blue-600'
                  }`}
                >
                  {isProcessing ? (
                    <ActivityIndicator color="white" />
                  ) : (
                    <Text className="text-white font-semibold text-base">
                      {serviceInCart ? 'Remove from Cart' : 'Add to Cart'}
                    </Text>
                  )}
                </TouchableOpacity>

                {/* Description */}
                <View className="bg-white rounded-2xl border border-gray-200 p-4">
                  <Text className="text-base font-semibold text-gray-900 mb-2">About this service</Text>
                  <Text className="text-sm text-gray-600">{serviceData.description || 'Service description not available.'}</Text>
                </View>
              </View>
            )}
          </ScrollView>
        </View>
      </View>
    </View>
    </SafeAreaView>
  );
}