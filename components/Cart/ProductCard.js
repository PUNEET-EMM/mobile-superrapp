import { ActivityIndicator, Image, Text, TouchableOpacity, View } from 'react-native';

const ProductCard = ({ item, isUpdating, onDecrement, onIncrement }) => {
  return (
    <View className="flex-row items-stretch bg-blue-50 rounded-xl p-4 mb-3">
      {/* Product Image */}
      <View className="w-[94px] h-[94px] rounded-2xl bg-white overflow-hidden mr-4 items-center justify-center">
        {item.image ? (
          <Image
            source={{ uri: item.image }}
            className="w-full h-full"
            resizeMode="cover"
          />
        ) : (
          <Text className="text-gray-400 text-4xl">📦</Text>
        )}
      </View>

      {/* Product Details */}
      <View className="flex-1 justify-center mr-3">
        <Text className="font-semibold text-base text-gray-800 mb-2" numberOfLines={2}>
          {item?.name?.trim() || ''}
        </Text>

        <View className="flex-row flex-wrap items-center gap-3">
          <Text className="text-sm text-gray-700">
            <Text className="text-gray-500">Price: </Text>
            {item.price ? `₹${item.price}` : '-'}
          </Text>
          {item.gstPercentage ? (
            <Text className="text-sm text-gray-600">
              <Text className="text-gray-500">GST: </Text>
              {item.gstPercentage}%
            </Text>
          ) : null}
        </View>
      </View>

      {/* Quantity Controls */}
      <View className="self-center">
        <View className="flex-row items-center justify-center bg-blue-600 rounded-md px-3 h-10">
          <TouchableOpacity
            className={`w-8 h-8 items-center justify-center rounded ${
              isUpdating ? 'opacity-50' : ''
            }`}
            onPress={onDecrement}
            disabled={isUpdating}
            activeOpacity={0.7}
          >
            <Text className="text-white text-lg leading-none">−</Text>
          </TouchableOpacity>

          <View className="w-8 items-center justify-center">
            {isUpdating ? (
              <ActivityIndicator size="small" color="#ffffff" />
            ) : (
              <Text className="text-white font-medium text-base">{item.qty}</Text>
            )}
          </View>

          <TouchableOpacity
            className={`w-8 h-8 items-center justify-center rounded ${
              isUpdating ? 'opacity-50' : ''
            }`}
            onPress={onIncrement}
            disabled={isUpdating}
            activeOpacity={0.7}
          >
            <Text className="text-white text-lg leading-none">+</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

export default ProductCard;