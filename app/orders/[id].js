// app/orders/[id].tsx
import axiosInstance from '@/services/axiosInstance';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ArrowLeft, CheckCircle, Clock, Mail, MapPin, Package, Phone, ShoppingBag, Truck, User } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, Text, TouchableOpacity, View } from 'react-native';

const statusConfig = {
  'Order Placed': { color: 'bg-blue-100', textColor: 'text-blue-800', Icon: Clock },
  'Out for Delivery': { color: 'bg-orange-100', textColor: 'text-orange-800', Icon: Truck },
  'Delivered': { color: 'bg-green-100', textColor: 'text-green-800', Icon: CheckCircle },
};

export default function OrderDetails() {
  const router = useRouter();
  const { id, order: orderParam } = useLocalSearchParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Try to use passed order data first
    if (orderParam) {
      try {
        const parsedOrder = JSON.parse(orderParam );
        setOrder(parsedOrder);
        setLoading(false);
      } catch (err) {
        console.error('Failed to parse order:', err);
        fetchOrderDetails();
      }
    } else {
      fetchOrderDetails();
    }
  }, [id, orderParam]);

  const fetchOrderDetails = async () => {
    try {
      const res = await axiosInstance.get(`order/${id}`);
      setOrder(res?.data?.order);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const formatCurrency = (amount) => {
    return `₹${amount.toLocaleString('en-IN')}`;
  };

  if (loading) {
    return (
      <View className="flex-1 bg-gray-50 items-center justify-center">
        <ActivityIndicator size="large" color="#2563eb" />
      </View>
    );
  }

  if (!order) {
    return (
      <View className="flex-1 bg-gray-50 items-center justify-center">
        <Text className="text-gray-600">Order not found</Text>
      </View>
    );
  }

  const status = statusConfig[order.currentStatus] || statusConfig['Order Placed'];
  const StatusIcon = status.Icon;

  return (
    <View className="flex-1 bg-gray-50">
      {/* Header */}
      <View className="bg-white border-b border-gray-200 px-4 pt-12 pb-4">
        <View className="flex-row items-center space-x-3">
          <TouchableOpacity onPress={() => router.back()} className="p-2 -ml-2">
            <ArrowLeft size={24} color="#374151" />
          </TouchableOpacity>
          <View className="flex-1">
            <Text className="text-xl font-bold text-gray-800">Order #{order.orderId}</Text>
            <View className="flex-row items-center mt-1">
              <View className={`flex-row items-center px-2.5 py-1 rounded-full ${status.color}`}>
                <StatusIcon size={12} color="#1f2937" />
                <Text className={`text-xs font-medium ml-1 ${status.textColor}`}>
                  {order.currentStatus}
                </Text>
              </View>
            </View>
          </View>
        </View>
      </View>

      <ScrollView className="flex-1" contentContainerClassName="p-4">
        {/* Customer Info */}
        <View className="bg-white rounded-2xl p-4 mb-3 shadow-sm">
          <View className="flex-row items-center mb-3">
            <User size={20} color="#2563eb" />
            <Text className="text-base font-semibold text-gray-800 ml-2">Customer Info</Text>
          </View>
          <View className="space-y-3">
            <InfoRow label="Company" value={order.companyName} />
            <InfoRow label="GST Number" value={order.companyGst} mono />
            <InfoRow label="Ordered By" value={order.orderByName} />
            <View className="flex-row items-start">
              <Mail size={16} color="#6b7280" />
              <View className="ml-2 flex-1">
                <Text className="text-xs text-gray-600">Email</Text>
                <Text className="text-sm text-gray-900 mt-0.5">{order.orderByEmail}</Text>
              </View>
            </View>
            <View className="flex-row items-start">
              <Phone size={16} color="#6b7280" />
              <View className="ml-2 flex-1">
                <Text className="text-xs text-gray-600">Contact</Text>
                <Text className="text-sm text-gray-900 mt-0.5">{order.orderByContact}</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Order Summary */}
        <View className="bg-white rounded-2xl p-4 mb-3 shadow-sm">
          <View className="flex-row items-center mb-3">
            <Package size={20} color="#2563eb" />
            <Text className="text-base font-semibold text-gray-800 ml-2">Order Summary</Text>
          </View>
          <View className="space-y-2">
            <SummaryRow label="Subtotal" value={formatCurrency(order.subTotal)} />
            <SummaryRow label="GST" value={formatCurrency(order.gstTotal)} />
            <View className="border-t border-gray-200 pt-2 mt-2">
              <View className="flex-row justify-between items-center">
                <Text className="text-base font-bold text-gray-900">Total</Text>
                <Text className="text-xl font-bold text-blue-600">
                  {formatCurrency(order.totalAmount)}
                </Text>
              </View>
            </View>
            <View className="pt-2 space-y-1">
              <Text className="text-xs text-gray-600">
                <Text className="font-medium">Ordered: </Text>
                {formatDate(order.createdAt)}
              </Text>
              <Text className="text-xs text-gray-600">
                <Text className="font-medium">Updated: </Text>
                {formatDate(order.updatedAt)}
              </Text>
            </View>
          </View>
        </View>

        {/* Addresses */}
        <View className="bg-white rounded-2xl p-4 mb-3 shadow-sm">
          <View className="flex-row items-center mb-3">
            <MapPin size={20} color="#2563eb" />
            <Text className="text-base font-semibold text-gray-800 ml-2">Addresses</Text>
          </View>
          <View className="space-y-3">
            <View>
              <Text className="text-xs font-medium text-gray-600 mb-1">Billing Address</Text>
              <Text className="text-sm text-gray-900 leading-5">{order.billingAddress}</Text>
            </View>
            <View className="border-t border-gray-200 pt-3">
              <Text className="text-xs font-medium text-gray-600 mb-1">Delivery Address</Text>
              <Text className="text-sm text-gray-900 leading-5">{order.deliveryAddress}</Text>
            </View>
          </View>
        </View>

        {/* Items */}
        <View className="bg-white rounded-2xl p-4 mb-3 shadow-sm">
          <View className="flex-row items-center mb-3">
            <ShoppingBag size={20} color="#2563eb" />
            <Text className="text-base font-semibold text-gray-800 ml-2">
              Order Items ({order.items?.length || 0})
            </Text>
          </View>
          <View className="space-y-3">
            {order.items?.map((item, index) => (
              <View key={index} className="bg-gray-50 rounded-xl p-3">
                <Text className="font-medium text-gray-900 mb-2">{item.name}</Text>
                <View className="space-y-1">
                  <Text className="text-xs text-gray-600">
                    {formatCurrency(item.unitPrice)} × {item.quantity} | GST: {item.gstPercentage}%
                  </Text>
                  <View className="flex-row justify-between items-center pt-1">
                    <Text className="text-xs text-gray-600">
                      Subtotal: {formatCurrency(item.subTotal)} + GST: {formatCurrency(item.gstTotal)}
                    </Text>
                    <Text className="font-bold text-gray-900">
                      {formatCurrency(item.totalPrice)}
                    </Text>
                  </View>
                </View>
              </View>
            ))}
          </View>

          {/* Services */}
          {order.services && order.services.length > 0 && (
            <View className="mt-4 pt-4 border-t border-gray-200">
              <Text className="font-medium text-gray-800 mb-3">Services</Text>
              {order.services.map((service, index) => (
                <View key={index} className="bg-blue-50 rounded-xl p-3 mb-2">
                  <Text className="font-medium text-gray-900">{service.name}</Text>
                  {service.date && (
                    <Text className="text-xs text-gray-600 mt-1">Date: {service.date}</Text>
                  )}
                  {service.time && (
                    <Text className="text-xs text-gray-600">Time: {service.time}</Text>
                  )}
                </View>
              ))}
            </View>
          )}
        </View>
      </ScrollView>
    </View>
  );
}

// Helper Components
const InfoRow = ({ label, value, mono = false }) => (
  <View>
    <Text className="text-xs text-gray-600">{label}</Text>
    <Text className={`text-sm text-gray-900 mt-0.5 ${mono ? 'font-mono' : ''}`}>
      {value}
    </Text>
  </View>
);

const SummaryRow = ({ label, value }) => (
  <View className="flex-row justify-between items-center">
    <Text className="text-sm text-gray-600">{label}</Text>
    <Text className="text-sm font-medium text-gray-900">{value}</Text>
  </View>
);