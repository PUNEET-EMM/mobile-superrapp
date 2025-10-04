// app/orders/index.tsx
import axiosInstance from '@/services/axiosInstance';
import { useRouter } from 'expo-router';
import { Building2, Calendar, CheckCircle, Clock, Eye, Package, Truck, User } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { ActivityIndicator, RefreshControl, ScrollView, Text, TouchableOpacity, View } from 'react-native';

const statusConfig = {
  'Order Placed': { color: 'bg-blue-100', textColor: 'text-blue-800', Icon: Clock },
  'Out for Delivery': { color: 'bg-orange-100', textColor: 'text-orange-800', Icon: Truck },
  'Delivered': { color: 'bg-green-100', textColor: 'text-green-800', Icon: CheckCircle },
};

export default function Orders() {
  const router = useRouter();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(true);

  const fetchOrders = async (pageNum, isRefresh = false) => {
    if (loading || (!hasMore && !isRefresh)) return;

    setLoading(true);
    try {
      const res = await axiosInstance.get(`order?page=${pageNum}`);
      const newOrders = res?.data?.orders || [];
      
      if (isRefresh) {
        setOrders(newOrders);
        setPage(0);
        setHasMore(true);
      } else {
        setOrders(prev => [...prev, ...newOrders]);
      }
      
      setHasMore(newOrders.length > 0);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchOrders(0, true);
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    fetchOrders(0, true);
  };

  const loadMore = () => {
    if (!loading && hasMore) {
      const nextPage = page + 1;
      setPage(nextPage);
      fetchOrders(nextPage);
    }
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  };

  const formatCurrency = (amount) => {
    return `₹${amount.toLocaleString('en-IN')}`;
  };

  const isCloseToBottom = ({ layoutMeasurement, contentOffset, contentSize }) => {
    return layoutMeasurement.height + contentOffset.y >= contentSize.height - 100;
  };

  return (
    <View className="flex-1 bg-gray-50">
      {/* Header */}
      <View className="bg-white border-b border-gray-200 px-4 pt-12 pb-4">
        <View className="flex-row items-center space-x-3">
          <View className="bg-blue-100 p-3 rounded-xl">
            <Package size={24} color="#2563eb" />
          </View>
          <View>
            <Text className="text-2xl font-bold text-gray-800">My Orders</Text>
            <Text className="text-sm text-gray-600">Track your purchases</Text>
          </View>
        </View>
      </View>

      <ScrollView
        className="flex-1"
        contentContainerClassName="p-4"
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        onScroll={({ nativeEvent }) => {
          if (isCloseToBottom(nativeEvent)) {
            loadMore();
          }
        }}
        scrollEventThrottle={400}
      >
        {orders.length === 0 && !loading ? (
          <View className="bg-white rounded-2xl p-8 items-center mt-8">
            <Package size={48} color="#9ca3af" />
            <Text className="text-lg font-semibold text-gray-900 mt-4">No Orders Found</Text>
            <Text className="text-gray-500 mt-2">Your orders will appear here</Text>
          </View>
        ) : (
          <View className="space-y-3">
            {orders.map((order) => {
              const status = statusConfig[order.currentStatus] || statusConfig['Order Placed'];
              const StatusIcon = status.Icon;

              return (
                <TouchableOpacity
                  key={order._id}
                  className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 active:bg-gray-50"
                  onPress={() => router.push({
                    pathname: `/orders/${order._id}`,
                    params: { order: JSON.stringify(order) }
                  })}
                >
                  {/* Order ID & Status */}
                  <View className="flex-row items-center justify-between mb-3">
                    <Text className="text-base font-bold text-gray-900">
                      #{order.orderId}
                    </Text>
                    <View className={`flex-row items-center px-3 py-1.5 rounded-full ${status.color}`}>
                      <StatusIcon size={14} color="#1f2937" />
                      <Text className={`text-xs font-medium ml-1.5 ${status.textColor}`}>
                        {order.currentStatus}
                      </Text>
                    </View>
                  </View>

                  {/* Company & Customer */}
                  <View className="space-y-2 mb-3">
                    <View className="flex-row items-center">
                      <Building2 size={16} color="#6b7280" />
                      <Text className="text-sm text-gray-700 ml-2 flex-1" numberOfLines={1}>
                        {order.companyName}
                      </Text>
                    </View>
                    <View className="flex-row items-center">
                      <User size={16} color="#6b7280" />
                      <Text className="text-sm text-gray-700 ml-2 flex-1" numberOfLines={1}>
                        {order.orderByName}
                      </Text>
                    </View>
                  </View>

                  {/* Amount & Date */}
                  <View className="flex-row items-center justify-between pt-3 border-t border-gray-100">
                    <Text className="text-lg font-bold text-blue-600">
                      {formatCurrency(order.totalAmount)}
                    </Text>
                    <View className="flex-row items-center">
                      <Calendar size={14} color="#6b7280" />
                      <Text className="text-xs text-gray-600 ml-1.5">
                        {formatDate(order.createdAt)}
                      </Text>
                    </View>
                  </View>

                  {/* View Details */}
                  <View className="flex-row items-center justify-end mt-3">
                    <Eye size={16} color="#2563eb" />
                    <Text className="text-sm font-medium text-blue-600 ml-1.5">
                      View Details
                    </Text>
                  </View>
                </TouchableOpacity>
              );
            })}

            {/* Loading More Indicator */}
            {loading && orders.length > 0 && (
              <View className="py-4">
                <ActivityIndicator size="small" color="#2563eb" />
              </View>
            )}

            {/* No More Orders */}
            {!hasMore && orders.length > 0 && (
              <Text className="text-center text-gray-500 text-sm py-4">
                No more orders
              </Text>
            )}
          </View>
        )}
      </ScrollView>
    </View>
  );
}