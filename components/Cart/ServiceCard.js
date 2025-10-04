import { ActivityIndicator, Image, Text, TouchableOpacity, View } from 'react-native';

const ServiceCard = ({ image, name, timeSlot, date, price, onRemove, isRemoving = false }) => {
  return (
    <View className="flex-row items-start bg-blue-50 rounded-xl p-4 mb-3">
      {/* Service Image */}
      <View className="w-16 h-16 rounded-xl overflow-hidden bg-white mr-4 items-center justify-center">
        {image ? (
          <Image
            source={{ uri: image }}
            className="w-full h-full"
            resizeMode="cover"
          />
        ) : (
          <Text className="text-gray-400 text-3xl">🔧</Text>
        )}
      </View>

      {/* Service Details */}
      <View className="flex-1 mr-3">
        <Text className="font-semibold text-base text-gray-900 mb-2" numberOfLines={2}>
          {name}
        </Text>

        <View className="space-y-1">
          <Text className="text-sm text-gray-700">
            <Text className="text-gray-500">Price: </Text>
            {price}
          </Text>
          <Text className="text-sm text-gray-700">
            <Text className="text-gray-500">Time: </Text>
            {timeSlot}
          </Text>
          <Text className="text-sm text-gray-700">
            <Text className="text-gray-500">Date: </Text>
            {date}
          </Text>
        </View>
      </View>

      {/* Remove Button */}
      <TouchableOpacity
        className={`px-4 py-2 rounded-lg bg-blue-600 items-center justify-center min-w-[80px] ${
          isRemoving ? 'opacity-50' : ''
        }`}
        onPress={onRemove}
        disabled={isRemoving}
        activeOpacity={0.7}
      >
        {isRemoving ? (
          <View className="flex-row items-center">
            <ActivityIndicator size="small" color="#ffffff" />
            <Text className="text-white font-medium text-sm ml-2">...</Text>
          </View>
        ) : (
          <Text className="text-white font-medium text-sm">Remove</Text>
        )}
      </TouchableOpacity>
    </View>
  );
};

export default ServiceCard;