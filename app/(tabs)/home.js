import ProductCard from '@/components/ProductCard';
import { useCategories } from '@/hooks/Categories';
import { useDiscoverProducts } from '@/hooks/Products';
import { useRouter } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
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

function HomePage() {
  const router = useRouter();

  const Data = [
    {
      name: "New Collection",
      list: [
        { fieldname: "Papers & More", category: 1, subCategory: 1 },
        { fieldname: "Festive Special", category: 8, subCategory: 72 },
        { fieldname: "NextGen Basics", category: 8, subCategory: 73 },
        { fieldname: "Grill n Chill", category: 8, subCategory: 70 },
      ],
    },
  ];

  const { data: discoverProducts, isLoading, error, isError } = useDiscoverProducts(Data);

  const {
    data: products,
    isLoading: productLoading,
    error: productError,
  } = useCategories("product");

  const {
    data: services,
    isLoading: serviceLoading,
    error: serviceError,
  } = useCategories("service");

  // Carousel state
  const [currentSlide, setCurrentSlide] = useState(0);
  const carouselRef = useRef(null);

  const carouselItems = [
    { link: '/service?category=19&subcategory=38&page=1', alt: "Box 1" },
    { link: '/products?category=8&subcategory=69&page=1', alt: "Box 2" },
    { link: '/service?category=19&subcategory=40&page=1', alt: "Box 3" }
  ];

  // Auto-slide effect for carousel
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentSlide((prev) => {
        const nextSlide = (prev + 1) % carouselItems.length;
        carouselRef.current?.scrollToIndex({
          index: nextSlide,
          animated: true,
        });
        return nextSlide;
      });
    }, 3000);

    return () => clearInterval(interval);
  }, [carouselItems.length]);

  // Render carousel item
  const renderCarouselItem = ({ item, index }) => (
    <TouchableOpacity
      onPress={() => router.push(item.link)}
      style={{ width: SCREEN_WIDTH - (isTablet ? 64 : 32) }}
      className={isTablet ? "mx-8" : "mx-4"}
    >
      <View className={`w-full rounded-xl bg-gray-200 ${isTablet ? 'h-80' : 'h-48'}`} />
    </TouchableOpacity>
  );

  // Render product category item
  const renderProductItem = ({ item }) => (
    <TouchableOpacity
      onPress={() => router.push(`/products?category=${item?.uniqueId}`)}
      className={`${isTablet ? 'w-1/6 p-3' : 'w-1/4 p-2'}`}
    >
      <View className="bg-blue-50 rounded-xl overflow-hidden">
        <View className="aspect-square">
          <Image
            source={{ uri: `https://backend.superrapp.com/uploads/${item.image}` }}
            className="w-full h-full"
            resizeMode="cover"
          />
        </View>
        <View className={isTablet ? "px-2 py-3" : "px-1.5 py-2"}>
          <Text 
            className={`text-center text-black font-medium leading-tight ${isTablet ? 'text-sm' : 'text-xs'}`}
            numberOfLines={2}
            ellipsizeMode="tail"
          >
            {item.name}
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );

  // Render service category item
  const renderServiceItem = ({ item }) => (
    <TouchableOpacity
      onPress={() => router.push(`/service?category=${item?.uniqueId}`)}
      className={`${isTablet ? 'w-1/6 p-3' : 'w-1/4 p-2'}`}
    >
      <View className="bg-blue-50 rounded-xl overflow-hidden">
        <View className="aspect-square">
          <Image
            source={{ uri: `https://backend.superrapp.com/uploads/${item.image}` }}
            className="w-full h-full"
            resizeMode="cover"
          />
        </View>
        <View className={isTablet ? "px-2 py-3" : "px-1.5 py-2"}>
          <Text 
            className={`text-center text-black font-medium leading-tight ${isTablet ? 'text-sm' : 'text-xs'}`}
            numberOfLines={2}
            ellipsizeMode="tail"
          >
            {item.name}
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );

  // Render discover product item
  const renderDiscoverProductItem = ({ item }) => (
    <View className={`${isTablet ? 'w-1/3 p-3' : 'w-1/2 p-2'}`}>
      <ProductCard product={item} />
    </View>
  );

  // Render loading skeleton
  const renderLoadingSkeleton = () => (
    <View className="flex-row flex-wrap">
      {[1, 2, 3, 4, 5, 6].map((index) => (
        <View key={index} className={`${isTablet ? 'w-1/6 p-3' : 'w-1/4 p-2'}`}>
          <View className={`bg-gray-200 rounded-xl ${isTablet ? 'h-40' : 'h-32'}`} />
        </View>
      ))}
    </View>
  );

  const handleViewableItemsChanged = useRef(({ viewableItems }) => {
    if (viewableItems.length > 0) {
      setCurrentSlide(viewableItems[0].index || 0);
    }
  }).current;

  const viewabilityConfig = useRef({
    itemVisiblePercentThreshold: 50
  }).current;

  return (
    <View className="flex-1 bg-white">
      <ScrollView 
        className="flex-1" 
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: isTablet ? 100 : 80 }}
      >
        
        {/* Carousel Section */}
        <View className={isTablet ? "mb-8 mt-6" : "mb-6 mt-4"}>
          <FlatList
            ref={carouselRef}
            data={carouselItems}
            renderItem={renderCarouselItem}
            keyExtractor={(item, index) => index.toString()}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            snapToInterval={SCREEN_WIDTH}
            decelerationRate="fast"
            onViewableItemsChanged={handleViewableItemsChanged}
            viewabilityConfig={viewabilityConfig}
          />

          {/* Carousel Indicators */}
          <View className={isTablet ? "flex-row justify-center mt-6" : "flex-row justify-center mt-4"}>
            {carouselItems.map((_, index) => (
              <View
                key={index}
                className={`rounded-full mx-1 ${
                  index === currentSlide ? 'bg-blue-600' : 'bg-gray-300'
                } ${isTablet ? 'h-2.5 w-2.5' : 'h-2 w-2'}`}
              />
            ))}
          </View>
        </View>

        {/* Products Section */}
        <View className={isTablet ? "px-8 mb-10" : "px-4 mb-8"}>
          {/* Products Header */}
          <View className={isTablet ? "mb-6" : "mb-4"}>
            <Text className={`font-bold text-gray-900 ${isTablet ? 'text-3xl' : 'text-2xl'}`}>
              Products
            </Text>
          </View>

          {/* Products Grid */}
          {productLoading ? (
            <View className={`flex justify-center items-center ${isTablet ? 'h-56' : 'h-40'}`}>
              <ActivityIndicator size={isTablet ? "large" : "large"} color="#2563eb" />
            </View>
          ) : (
            <FlatList
              data={products}
              renderItem={renderProductItem}
              keyExtractor={(item, index) => item?.uniqueId?.toString() || index.toString()}
              numColumns={isTablet ? 6 : 4}
              key={isTablet ? 'tablet-products' : 'mobile-products'}
              scrollEnabled={false}
            />
          )}
        </View>

        {/* Services Section */}
        <View className={isTablet ? "px-8 mb-10" : "px-4 mb-8"}>
          {/* Services Header */}
          <View className={isTablet ? "mb-6" : "mb-4"}>
            <Text className={`font-bold text-gray-900 ${isTablet ? 'text-3xl' : 'text-2xl'}`}>
              Services
            </Text>
          </View>

          {/* Services Grid */}
          {serviceLoading ? (
            <View className={`flex justify-center items-center ${isTablet ? 'h-56' : 'h-40'}`}>
              <ActivityIndicator size={isTablet ? "large" : "large"} color="#2563eb" />
            </View>
          ) : (
            <FlatList
              data={services}
              renderItem={renderServiceItem}
              keyExtractor={(item, index) => item?.uniqueId?.toString() || index.toString()}
              numColumns={isTablet ? 6 : 4}
              key={isTablet ? 'tablet-services' : 'mobile-services'}
              scrollEnabled={false}
            />
          )}
        </View>

        {/* MICE Services Card */}
        <View className={isTablet ? "px-8 mb-10" : "px-4 mb-8"}>
          <View className="bg-white rounded-2xl border border-blue-100 overflow-hidden shadow-lg">
            <View className={isTablet ? "flex-row" : "flex-col"}>
              {/* Image Section */}
              <View className={`bg-gray-200 ${isTablet ? 'w-64 h-64' : 'w-full h-48'}`} />

              {/* Content Section */}
              <View className={isTablet ? "flex-1 p-8" : "p-6"}>
                <Text className={`font-bold text-gray-900 mb-3 ${isTablet ? 'text-2xl' : 'text-xl'}`}>
                  Plan. Book. Impress.
                </Text>
                <Text className={`text-gray-700 mb-3 leading-relaxed ${isTablet ? 'text-lg' : 'text-base'}`}>
                  From boardroom meetings to full-scale offsite — manage every detail effortlessly.
                </Text>
                <Text className={`text-gray-600 mb-6 leading-relaxed ${isTablet ? 'text-base' : 'text-sm'}`}>
                  Venues, logistics, travel & more — all under one Superrapp.
                </Text>

                {/* CTA Button */}
                <View className={isTablet ? "items-start" : "items-center"}>
                  <TouchableOpacity
                    onPress={() => router.push('/miceform')}
                    className={`bg-black rounded-xl shadow-md active:bg-gray-800 ${isTablet ? 'px-10 py-4' : 'px-8 py-4'}`}
                  >
                    <Text className={`text-white font-semibold ${isTablet ? 'text-lg' : 'text-base'}`}>
                      Get a quote now
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          </View>
        </View>

        {/* Discover Products Section */}
        <View className={isTablet ? "px-8 mb-10" : "px-4 mb-8"}>
          {isLoading ? (
            <View>
              {[1, 2].map(rowIdx => (
                <View key={rowIdx} className={isTablet ? "mb-10" : "mb-8"}>
                  <View className={`bg-gray-200 rounded mb-6 ${isTablet ? 'h-8 w-64' : 'h-6 w-48'}`} />
                  {renderLoadingSkeleton()}
                </View>
              ))}
            </View>
          ) : isError ? (
            <View className={`items-center ${isTablet ? 'py-16' : 'py-10'}`}>
              <Text className={`text-red-500 mb-6 text-center ${isTablet ? 'text-xl' : 'text-lg'}`}>
                Failed to load products. Please try again.
              </Text>
              <TouchableOpacity
                onPress={() => router.replace('/')}
                className={`bg-blue-500 rounded-lg active:bg-blue-600 ${isTablet ? 'px-8 py-4' : 'px-6 py-3'}`}
              >
                <Text className={`text-white font-semibold ${isTablet ? 'text-base' : 'text-sm'}`}>
                  Retry
                </Text>
              </TouchableOpacity>
            </View>
          ) : !discoverProducts || Object.keys(discoverProducts).length === 0 ? (
            <View className={`items-center ${isTablet ? 'py-16' : 'py-10'}`}>
              <Text className={`text-gray-500 text-center ${isTablet ? 'text-xl' : 'text-lg'}`}>
                No products available at the moment.
              </Text>
            </View>
          ) : (
            Object.keys(discoverProducts).map((subcat, rowIdx) => (
              <View key={subcat} className={rowIdx > 0 ? (isTablet ? 'mt-10' : 'mt-8') : ''}>
                <Text className={`font-bold text-gray-900 mb-5 ${isTablet ? 'text-2xl' : 'text-xl'}`}>
                  {subcat}
                </Text>
                {discoverProducts[subcat] && discoverProducts[subcat].length > 0 ? (
                  <FlatList
                    data={discoverProducts[subcat].slice(0, isTablet ? 6 : 4)}
                    renderItem={renderDiscoverProductItem}
                    keyExtractor={(item) => item._id || item.id}
                    numColumns={isTablet ? 3 : 2}
                    key={`${subcat}-${isTablet ? 'tablet' : 'mobile'}`}
                    scrollEnabled={false}
                  />
                ) : (
                  <View className={`w-full items-center ${isTablet ? 'py-12' : 'py-8'}`}>
                    <Text className={`text-gray-500 ${isTablet ? 'text-base' : 'text-sm'}`}>
                      No products found in {subcat}.
                    </Text>
                  </View>
                )}
              </View>
            ))
          )}
        </View>
      </ScrollView>
    </View>
  );
}

export default HomePage;