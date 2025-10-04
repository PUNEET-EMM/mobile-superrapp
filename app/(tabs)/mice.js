import axiosInstance from '@/services/axiosInstance';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useRouter } from 'expo-router';
import { Formik } from 'formik';
import {
    Building,
    Calendar,
    ChevronDown,
    MapPin,
    Search,
    Users,
    X
} from 'lucide-react-native';
import { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    KeyboardAvoidingView,
    Modal,
    Platform,
    ScrollView,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import * as Yup from 'yup';

// Validation Schema
const miceSchema = Yup.object().shape({
  locations: Yup.array()
    .min(1, 'At least one location is required')
    .required('Location is required'),
  startDate: Yup.date()
    .required('Start date is required')
    .min(new Date(), 'Start date must be in the future'),
  endDate: Yup.date()
    .required('End date is required')
    .min(Yup.ref('startDate'), 'End date must be after start date'),
  pax: Yup.number()
    .required('Number of attendees is required')
    .min(1, 'At least 1 attendee required')
    .integer('Must be a whole number'),
  eventType: Yup.string().required('Event type is required'),
  roomRequired: Yup.string().required('Room requirement is required'),
  mgRooms: Yup.number().when('roomRequired', {
    is: 'Yes',
    then: (schema) => schema.required('Number of rooms required').min(1, 'At least 1 room'),
    otherwise: (schema) => schema.notRequired(),
  }),
  mgPax: Yup.number().when('roomRequired', {
    is: 'Yes',
    then: (schema) => schema.required('Number of pax required').min(1, 'At least 1 pax'),
    otherwise: (schema) => schema.notRequired(),
  }),
  inclusions: Yup.string().required('Requirements are required'),
});

// State Picker Modal
const StatePickerModal = ({ visible, onClose, onSelect, selectedState, states, loading }) => {
  const [searchQuery, setSearchQuery] = useState('');
  
  const filteredStates = states.filter(state =>
    state.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <Modal visible={visible} transparent animationType="slide">
      <View className="flex-1 justify-end bg-black/50">
        <View className="bg-white rounded-t-3xl max-h-[80%]">
          {/* Header */}
          <View className="p-4 border-b border-gray-200">
            <View className="flex-row justify-between items-center mb-3">
              <Text className="text-lg font-semibold text-gray-900">Select State</Text>
              <TouchableOpacity onPress={onClose}>
                <Text className="text-blue-600 font-semibold">Cancel</Text>
              </TouchableOpacity>
            </View>
            
            {/* Search Bar */}
            <View className="flex-row items-center bg-gray-100 rounded-lg px-3 py-2">
              <Search size={18} color="#9CA3AF" />
              <TextInput
                value={searchQuery}
                onChangeText={setSearchQuery}
                placeholder="Search state..."
                className="flex-1 ml-2 text-gray-900"
              />
            </View>
          </View>

          {/* States List */}
          {loading ? (
            <View className="p-8 items-center">
              <ActivityIndicator size="large" color="#3B82F6" />
            </View>
          ) : (
            <ScrollView className="max-h-96">
              {filteredStates.map((state, idx) => (
                <TouchableOpacity
                  key={idx}
                  onPress={() => {
                    onSelect(state.name);
                    onClose();
                    setSearchQuery('');
                  }}
                  className={`px-4 py-3.5 border-b border-gray-50 ${
                    selectedState === state.name ? 'bg-blue-50' : ''
                  }`}
                >
                  <Text className={`text-base ${
                    selectedState === state.name
                      ? 'text-blue-600 font-semibold'
                      : 'text-gray-700'
                  }`}>
                    {state.name}
                  </Text>
                </TouchableOpacity>
              ))}
              {filteredStates.length === 0 && (
                <View className="p-8 items-center">
                  <Text className="text-gray-500">No states found</Text>
                </View>
              )}
            </ScrollView>
          )}
        </View>
      </View>
    </Modal>
  );
};

// City Picker Modal
const CityPickerModal = ({ visible, onClose, onSelect, selectedCity, cities, loading }) => {
  const [searchQuery, setSearchQuery] = useState('');
  
  const filteredCities = cities.filter(city =>
    city.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <Modal visible={visible} transparent animationType="slide">
      <View className="flex-1 justify-end bg-black/50">
        <View className="bg-white rounded-t-3xl max-h-[80%]">
          {/* Header */}
          <View className="p-4 border-b border-gray-200">
            <View className="flex-row justify-between items-center mb-3">
              <Text className="text-lg font-semibold text-gray-900">Select City</Text>
              <TouchableOpacity onPress={onClose}>
                <Text className="text-blue-600 font-semibold">Cancel</Text>
              </TouchableOpacity>
            </View>
            
            {/* Search Bar */}
            <View className="flex-row items-center bg-gray-100 rounded-lg px-3 py-2">
              <Search size={18} color="#9CA3AF" />
              <TextInput
                value={searchQuery}
                onChangeText={setSearchQuery}
                placeholder="Search city..."
                className="flex-1 ml-2 text-gray-900"
              />
            </View>
          </View>

          {/* Cities List */}
          {loading ? (
            <View className="p-8 items-center">
              <ActivityIndicator size="large" color="#3B82F6" />
            </View>
          ) : (
            <ScrollView className="max-h-96">
              {filteredCities.map((city, idx) => (
                <TouchableOpacity
                  key={idx}
                  onPress={() => {
                    onSelect(city);
                    onClose();
                    setSearchQuery('');
                  }}
                  className={`px-4 py-3.5 border-b border-gray-50 ${
                    selectedCity === city ? 'bg-blue-50' : ''
                  }`}
                >
                  <Text className={`text-base ${
                    selectedCity === city
                      ? 'text-blue-600 font-semibold'
                      : 'text-gray-700'
                  }`}>
                    {city}
                  </Text>
                </TouchableOpacity>
              ))}
              {filteredCities.length === 0 && (
                <View className="p-8 items-center">
                  <Text className="text-gray-500">
                    {cities.length === 0 ? 'Please select a state first' : 'No cities found'}
                  </Text>
                </View>
              )}
            </ScrollView>
          )}
        </View>
      </View>
    </Modal>
  );
};

// Event Type Picker Modal
const EventTypePickerModal = ({ visible, onClose, onSelect, selectedType, eventTypes }) => {
  return (
    <Modal visible={visible} transparent animationType="slide">
      <View className="flex-1 justify-end bg-black/50">
        <View className="bg-white rounded-t-3xl max-h-[70%]">
          {/* Header */}
          <View className="flex-row justify-between items-center p-4 border-b border-gray-200">
            <Text className="text-lg font-semibold text-gray-900">Select Event Type</Text>
            <TouchableOpacity onPress={onClose}>
              <Text className="text-blue-600 font-semibold">Cancel</Text>
            </TouchableOpacity>
          </View>

          {/* Popular Event Types */}
          <View className="p-4 border-b border-gray-100">
            <Text className="text-xs font-medium text-gray-500 mb-2">Popular Events</Text>
            <View className="flex-row flex-wrap gap-2">
              {['Day Conference', 'Residential Conference', 'Offsite'].map((type, idx) => (
                <TouchableOpacity
                  key={idx}
                  onPress={() => {
                    onSelect(type);
                    onClose();
                  }}
                  className="px-3 py-1.5 bg-blue-50 rounded-lg"
                >
                  <Text className="text-xs text-blue-600 font-medium">{type}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* All Event Types */}
          <ScrollView className="max-h-80">
            {eventTypes.map((type, idx) => (
              <TouchableOpacity
                key={idx}
                onPress={() => {
                  onSelect(type);
                  onClose();
                }}
                className={`px-4 py-3.5 border-b border-gray-50 ${
                  selectedType === type ? 'bg-blue-50' : ''
                }`}
              >
                <Text className={`text-base ${
                  selectedType === type
                    ? 'text-blue-600 font-semibold'
                    : 'text-gray-700'
                }`}>
                  {type}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};

const MiceForm = () => {
  const router = useRouter();

  const [showStartDate, setShowStartDate] = useState(false);
  const [showEndDate, setShowEndDate] = useState(false);
  const [currentLocation, setCurrentLocation] = useState({
    state: '',
    city: '',
    address: '',
  });
  
  // Modal visibility states
  const [showStatePicker, setShowStatePicker] = useState(false);
  const [showCityPicker, setShowCityPicker] = useState(false);
  const [showEventTypePicker, setShowEventTypePicker] = useState(false);
  
  // States for API data
  const [indianStates, setIndianStates] = useState([]);
  const [availableCities, setAvailableCities] = useState([]);
  const [loadingStates, setLoadingStates] = useState(true);
  const [loadingCities, setLoadingCities] = useState(false);

  const eventTypes = [
    'Day Conference',
    'Normal Dinner',
    'Hi Tea Session',
    'Cocktail Dinner',
    'Residential Conference',
    'Offsite',
    'Day Outing',
  ];

  // Fetch states on component mount
  useEffect(() => {
    fetchIndianStates();
  }, []);

  const fetchIndianStates = async () => {
    try {
      setLoadingStates(true);
      const res = await fetch('https://countriesnow.space/api/v0.1/countries/states');
      const data = await res.json();
      
      if (!data.error) {
        const indiaData = data.data.find(
          country => country.name === 'India' || country.iso2 === 'IN'
        );
        
        if (indiaData && indiaData.states) {
          setIndianStates(indiaData.states);
        }
      }
    } catch (error) {
      console.error('Error fetching states:', error);
      Alert.alert('Error', 'Failed to load states. Please try again.');
    } finally {
      setLoadingStates(false);
    }
  };

  const fetchCitiesForState = async (stateName) => {
    try {
      setLoadingCities(true);
      const res = await fetch('https://countriesnow.space/api/v0.1/countries/state/cities', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          country: 'India',
          state: stateName,
        }),
      });
      
      const data = await res.json();
      
      if (!data.error && data.data) {
        setAvailableCities(data.data);
      } else {
        setAvailableCities([]);
      }
    } catch (error) {
      console.error('Error fetching cities:', error);
      setAvailableCities([]);
    } finally {
      setLoadingCities(false);
    }
  };

  const formatDate = (date) => {
    if (!date) return '';
    const d = new Date(date);
    const months = [
      'January', 'February', 'March', 'April', 'May', 'June',
      'July', 'August', 'September', 'October', 'November', 'December'
    ];
    return `${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}`;
  };

  const handleStateChange = (stateName) => {
    setCurrentLocation({ state: stateName, city: '', address: '' });
    if (stateName) {
      fetchCitiesForState(stateName);
    } else {
      setAvailableCities([]);
    }
  };

  const addLocation = (values, setFieldValue) => {
    if (currentLocation.state && currentLocation.city && currentLocation.address) {
      const locationString = `${currentLocation.address}, ${currentLocation.city}, ${currentLocation.state}`;
      
      if (!values.locations.some(loc => loc.display === locationString)) {
        const newLocation = {
          display: locationString,
          state: currentLocation.state,
          city: currentLocation.city,
          address: currentLocation.address,
        };
        
        setFieldValue('locations', [...values.locations, newLocation]);
        setCurrentLocation({ state: '', city: '', address: '' });
        setAvailableCities([]);
      }
    }
  };

  const removeLocation = (locationToRemove, values, setFieldValue) => {
    setFieldValue(
      'locations',
      values.locations.filter(loc => loc.display !== locationToRemove)
    );
  };

  const handleSubmit = async (values, { setSubmitting, resetForm }) => {
    try {
      const locations = values.locations.map(loc => loc.display);
      
      const payload = {
        startDate: formatDate(values.startDate),
        endDate: formatDate(values.endDate),
        noofPax: Number(values.pax),
        location: locations,
        eventType: values.eventType,
        roomsRequired: values.roomRequired === 'Yes' ? 'true' : 'false',
        inclusions: values.inclusions,
      };

      if (values.roomRequired === 'Yes') {
        if (values.mgRooms) payload.mgRooms = Number(values.mgRooms);
        if (values.mgPax) payload.mgPax = Number(values.mgPax);
      }

      const response = await axiosInstance.post('/quote', payload);

      if (response.status === 200 || response.status === 201) {
        Alert.alert('Success', 'Query submitted successfully!', [
          { text: 'OK', onPress: () => router.push('/miceformplaced') }
        ]);
        resetForm();
      }
    } catch (error) {
      console.error('API Error:', error);
      Alert.alert('Error', error.response?.data?.message || 'Failed to submit query');
    } finally {
      setSubmitting(false);
    }
  };

  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      className="flex-1 bg-gray-50"
    >

      <Formik
        initialValues={{
          locations: [],
          startDate: null,
          endDate: null,
          pax: '',
          eventType: '',
          roomRequired: 'No',
          mgRooms: '',
          mgPax: '',
          inclusions: '',
        }}
        validationSchema={miceSchema}
        onSubmit={handleSubmit}
      >
        {({ values, errors, touched, handleChange, handleBlur, setFieldValue, handleSubmit, isSubmitting }) => (
          <>
            <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
              <View className="flex flex-col gap-7 p-4">
                {/* Header Card */}
                <View className="bg-white rounded-2xl p-5 border border-gray-200">
                  <Text className="text-2xl font-bold text-gray-900 mb-2 text-center">
                    Plan Your Corporate Event
                  </Text>
                  <Text className="text-gray-600 text-center text-sm">
                    Share your requirements and we'll provide customized quotes
                  </Text>
                </View>

                {/* Locations Section */}
                <View className="bg-white rounded-2xl p-5 border border-gray-200">
                  <View className="flex-row items-center mb-4">
                    <MapPin size={20} color="#3B82F6" />
                    <Text className="text-lg font-bold text-gray-900 ml-2">Event Locations</Text>
                  </View>

                  {/* Added Locations */}
                  {values.locations.length > 0 && (
                    <View className="flex-row flex-wrap gap-2 mb-4">
                      {values.locations.map((loc, idx) => (
                        <View key={idx} className="flex-row items-center bg-blue-50 border border-blue-200 rounded-lg px-3 py-2">
                          <MapPin size={14} color="#3B82F6" />
                          <Text className="text-blue-700 text-xs font-medium mx-2" numberOfLines={1}>
                            {loc.display}
                          </Text>
                          <TouchableOpacity onPress={() => removeLocation(loc.display, values, setFieldValue)}>
                            <X size={14} color="#3B82F6" />
                          </TouchableOpacity>
                        </View>
                      ))}
                    </View>
                  )}

                  {/* State Selector */}
                  <View className="mb-4">
                    <Text className="text-sm font-medium text-gray-700 mb-2">State</Text>
                    <TouchableOpacity
                      onPress={() => setShowStatePicker(true)}
                      className="border border-gray-300 rounded-lg px-4 py-3 flex-row items-center justify-between"
                    >
                      <Text className={currentLocation.state ? 'text-gray-900' : 'text-gray-400'}>
                        {currentLocation.state || 'Select State'}
                      </Text>
                      <ChevronDown size={20} color="#9CA3AF" />
                    </TouchableOpacity>
                  </View>

                  {/* City Selector */}
                  <View className="mb-4">
                    <Text className="text-sm font-medium text-gray-700 mb-2">City</Text>
                    <TouchableOpacity
                      onPress={() => currentLocation.state && setShowCityPicker(true)}
                      disabled={!currentLocation.state}
                      className={`border border-gray-300 rounded-lg px-4 py-3 flex-row items-center justify-between ${
                        !currentLocation.state ? 'bg-gray-50' : ''
                      }`}
                    >
                      <Text className={currentLocation.city ? 'text-gray-900' : 'text-gray-400'}>
                        {currentLocation.city || 'Select City'}
                      </Text>
                      <ChevronDown size={20} color="#9CA3AF" />
                    </TouchableOpacity>
                  </View>

                  {/* Address Input */}
                  <View className="mb-4">
                    <Text className="text-sm font-medium text-gray-700 mb-2">Preferred Location</Text>
                    <TextInput
                      value={currentLocation.address}
                      onChangeText={(value) => setCurrentLocation(prev => ({ ...prev, address: value }))}
                      placeholder="Enter preferred location"
                      className="border border-gray-300 rounded-lg px-4 py-3"
                    />
                  </View>

                  {/* Add Location Button */}
                  <TouchableOpacity
                    onPress={() => addLocation(values, setFieldValue)}
                    disabled={!currentLocation.state || !currentLocation.city || !currentLocation.address}
                    className={`rounded-lg py-3 ${
                      currentLocation.state && currentLocation.city && currentLocation.address
                        ? 'bg-blue-600'
                        : 'bg-gray-300'
                    }`}
                  >
                    <Text className="text-white font-semibold text-center">Add Location</Text>
                  </TouchableOpacity>

                  {touched.locations && errors.locations && (
                    <Text className="text-red-600 text-xs mt-2">{errors.locations}</Text>
                  )}
                </View>

                {/* Date Selection */}
                <View className="bg-white rounded-2xl p-5 border border-gray-200">
                  <View className="flex-row items-center mb-4">
                    <Calendar size={20} color="#3B82F6" />
                    <Text className="text-lg font-bold text-gray-900 ml-2">Event Dates</Text>
                  </View>

                  {/* Start Date */}
                  <View className="mb-4">
                    <Text className="text-sm font-medium text-gray-700 mb-2">Start Date</Text>
                    <TouchableOpacity
                      onPress={() => setShowStartDate(true)}
                      className="border border-gray-300 rounded-lg px-4 py-3 flex-row items-center justify-between"
                    >
                      <Text className={values.startDate ? 'text-gray-900' : 'text-gray-400'}>
                        {values.startDate ? formatDate(values.startDate) : 'Select start date'}
                      </Text>
                      <Calendar size={20} color="#9CA3AF" />
                    </TouchableOpacity>
                    {showStartDate && (
                      <DateTimePicker
                        value={values.startDate || tomorrow}
                        mode="date"
                        display="default"
                        minimumDate={tomorrow}
                        onChange={(event, date) => {
                          setShowStartDate(Platform.OS === 'ios');
                          if (date) setFieldValue('startDate', date);
                        }}
                      />
                    )}
                    {touched.startDate && errors.startDate && (
                      <Text className="text-red-600 text-xs mt-1">{errors.startDate}</Text>
                    )}
                  </View>

                  {/* End Date */}
                  <View>
                    <Text className="text-sm font-medium text-gray-700 mb-2">End Date</Text>
                    <TouchableOpacity
                      onPress={() => setShowEndDate(true)}
                      className="border border-gray-300 rounded-lg px-4 py-3 flex-row items-center justify-between"
                    >
                      <Text className={values.endDate ? 'text-gray-900' : 'text-gray-400'}>
                        {values.endDate ? formatDate(values.endDate) : 'Select end date'}
                      </Text>
                      <Calendar size={20} color="#9CA3AF" />
                    </TouchableOpacity>
                    {showEndDate && (
                      <DateTimePicker
                        value={values.endDate || values.startDate || tomorrow}
                        mode="date"
                        display="default"
                        minimumDate={values.startDate || tomorrow}
                        onChange={(event, date) => {
                          setShowEndDate(Platform.OS === 'ios');
                          if (date) setFieldValue('endDate', date);
                        }}
                      />
                    )}
                    {touched.endDate && errors.endDate && (
                      <Text className="text-red-600 text-xs mt-1">{errors.endDate}</Text>
                    )}
                  </View>
                </View>

                {/* Pax & Event Type */}
                <View className="bg-white rounded-2xl p-5 border border-gray-200">
                  <View className="flex-row items-center mb-4">
                    <Users size={20} color="#3B82F6" />
                    <Text className="text-lg font-bold text-gray-900 ml-2">Event Details</Text>
                  </View>

                  {/* Pax */}
                  <View className="mb-4">
                    <Text className="text-sm font-medium text-gray-700 mb-2">Number of Attendees</Text>
                    <TextInput
                      value={values.pax}
                      onChangeText={handleChange('pax')}
                      onBlur={handleBlur('pax')}
                      placeholder="Enter number of people"
                      keyboardType="numeric"
                      className="border border-gray-300 rounded-lg px-4 py-3"
                    />
                    {touched.pax && errors.pax && (
                      <Text className="text-red-600 text-xs mt-1">{errors.pax}</Text>
                    )}
                  </View>

                  {/* Event Type */}
                  <View>
                    <Text className="text-sm font-medium text-gray-700 mb-2">Event Type</Text>
                    <TouchableOpacity
                      onPress={() => setShowEventTypePicker(true)}
                      className="border border-gray-300 rounded-lg px-4 py-3 flex-row items-center justify-between"
                    >
                      <Text className={values.eventType ? 'text-gray-900' : 'text-gray-400'}>
                        {values.eventType || 'Select event type'}
                      </Text>
                      <ChevronDown size={20} color="#9CA3AF" />
                    </TouchableOpacity>
                    {touched.eventType && errors.eventType && (
                      <Text className="text-red-600 text-xs mt-1">{errors.eventType}</Text>
                    )}
                  </View>
                </View>

                {/* Room Requirements */}
                <View className="bg-white rounded-2xl p-5 border border-gray-200">
                  <View className="flex-row items-center mb-4">
                    <Building size={20} color="#3B82F6" />
                    <Text className="text-lg font-bold text-gray-900 ml-2">Room Required</Text>
                  </View>

                  <View className="flex-row gap-4 mb-4">
                    {['No', 'Yes'].map(option => (
                      <TouchableOpacity
                        key={option}
                        onPress={() => setFieldValue('roomRequired', option)}
                        className="flex-row items-center"
                      >
                        <View className={`w-5 h-5 rounded-full border-2 items-center justify-center mr-2 ${
                          values.roomRequired === option ? 'border-blue-600' : 'border-gray-300'
                        }`}>
                          {values.roomRequired === option && (
                            <View className="w-3 h-3 rounded-full bg-blue-600" />
                          )}
                        </View>
                        <Text className="text-gray-700">{option}</Text>
                      </TouchableOpacity>
                    ))}
                  </View>

                  {values.roomRequired === 'Yes' && (
                    <>
                      <View className="mb-4">
                        <Text className="text-sm font-medium text-gray-700 mb-2">MG - Rooms</Text>
                        <TextInput
                          value={values.mgRooms}
                          onChangeText={handleChange('mgRooms')}
                          onBlur={handleBlur('mgRooms')}
                          placeholder="Enter number of rooms"
                          keyboardType="numeric"
                          className="border border-gray-300 rounded-lg px-4 py-3"
                        />
                        {touched.mgRooms && errors.mgRooms && (
                          <Text className="text-red-600 text-xs mt-1">{errors.mgRooms}</Text>
                        )}
                      </View>

                      <View>
                        <Text className="text-sm font-medium text-gray-700 mb-2">MG - Pax</Text>
                        <TextInput
                          value={values.mgPax}
                          onChangeText={handleChange('mgPax')}
                          onBlur={handleBlur('mgPax')}
                          placeholder="Enter number of people"
                          keyboardType="numeric"
                          className="border border-gray-300 rounded-lg px-4 py-3"
                        />
                        {touched.mgPax && errors.mgPax && (
                          <Text className="text-red-600 text-xs mt-1">{errors.mgPax}</Text>
                        )}
                      </View>
                    </>
                  )}
                </View>

                {/* Inclusions */}
                <View className="bg-white rounded-2xl p-5 border border-gray-200">
                  <Text className="text-lg font-bold text-gray-900 mb-2">Requirements & Inclusions</Text>
                  <TextInput
                    value={values.inclusions}
                    onChangeText={handleChange('inclusions')}
                    onBlur={handleBlur('inclusions')}
                    placeholder="Describe your event requirements, inclusions, preferences..."
                    multiline
                    numberOfLines={5}
                    textAlignVertical="top"
                    className="border border-gray-300 rounded-lg px-4 py-3"
                  />
                  {touched.inclusions && errors.inclusions && (
                    <Text className="text-red-600 text-xs mt-1">{errors.inclusions}</Text>
                  )}
                </View>

                {/* Submit Button */}
                <TouchableOpacity
                  onPress={handleSubmit}
                  disabled={isSubmitting}
                  className={`rounded-xl py-4 mb-6 ${
                    isSubmitting ? 'bg-gray-300' : 'bg-blue-600'
                  }`}
                >
                  {isSubmitting ? (
                    <ActivityIndicator color="white" />
                  ) : (
                    <Text className="text-white font-bold text-center text-lg">Submit MICE Query</Text>
                  )}
                </TouchableOpacity>

              </View>
            </ScrollView>

            {/* Modal Pickers */}
            <StatePickerModal
              visible={showStatePicker}
              onClose={() => setShowStatePicker(false)}
              onSelect={handleStateChange}
              selectedState={currentLocation.state}
              states={indianStates}
              loading={loadingStates}
            />

            <CityPickerModal
              visible={showCityPicker}
              onClose={() => setShowCityPicker(false)}
              onSelect={(city) => setCurrentLocation(prev => ({ ...prev, city }))}
              selectedCity={currentLocation.city}
              cities={availableCities}
              loading={loadingCities}
            />

            <EventTypePickerModal
              visible={showEventTypePicker}
              onClose={() => setShowEventTypePicker(false)}
              onSelect={(type) => setFieldValue('eventType', type)}
              selectedType={values.eventType}
              eventTypes={eventTypes}
            />
          </>
        )}
      </Formik>
    </KeyboardAvoidingView>
  );
};

export default MiceForm;