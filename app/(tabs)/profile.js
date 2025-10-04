import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import {
    CheckCircle,
    ChevronRight,
    FileText,
    HelpCircle,
    LogOut,
    ShoppingCart,
    User,
    Wallet
} from 'lucide-react-native';
import {
    Alert,
    ScrollView,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';

const ProfileScreen = ({ notificationCount = 0 }) => {
    const router = useRouter();

    const handleLogout = async () => {
        Alert.alert(
            'Logout',
            'Are you sure you want to logout?',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Logout',
                    style: 'destructive',
                    onPress: async () => {
                        await AsyncStorage.clear();
                        router.replace('/login');
                    },
                },
            ]
        );
    };

    const menuItems = [
        {
            path: '/profile',
            icon: User,
            label: 'My Profile',
            color: '#3B82F6',
            bgColor: '#EFF6FF',
        },
        {
            path: '/orders',
            icon: ShoppingCart,
            label: 'Orders',
            color: '#10B981',
            bgColor: '#ECFDF5',
        },
        {
            path: '/wallet',
            icon: Wallet,
            label: 'SuperrWallet',
            color: '#F59E0B',
            bgColor: '#FFFBEB',
        },
        {
            path: '/support',
            icon: HelpCircle,
            label: 'Support',
            color: '#8B5CF6',
            bgColor: '#F5F3FF',
        },
        {
            path: '/approval',
            icon: CheckCircle,
            label: 'Approvals',
            color: '#EF4444',
            bgColor: '#FEF2F2',
            hasNotification: notificationCount > 0,
            notificationCount: notificationCount,
        },
        {
            path: '/invoice',
            icon: FileText,
            label: 'Invoices',
            color: '#06B6D4',
            bgColor: '#ECFEFF',
        },
    ];

    return (
        <View className="flex-1 bg-gray-50">
            {/* Header */}

            <ScrollView showsVerticalScrollIndicator={false}>
                {/* Profile Card */}


                {/* Menu Items */}
                <View className="mx-4 mt-6 space-y-3 pb-6">
                    {menuItems.map((item) => {
                        const Icon = item.icon;

                        return (
                            <TouchableOpacity
                                key={item.path}
                                onPress={() => router.push(item.path)}
                                activeOpacity={0.7}
                                className="bg-white rounded-2xl p-4 flex-row items-center border border-gray-100 mb-4"
                                style={{
                                    shadowColor: '#000',
                                    shadowOffset: { width: 0, height: 1 },
                                    shadowOpacity: 0.05,
                                    shadowRadius: 2,
                                    elevation: 1,
                                }}
                            >
                                {/* Icon */}
                                <View
                                    className="w-12 h-12 rounded-xl items-center justify-center mr-4 relative"
                                    style={{ backgroundColor: item.bgColor }}
                                >
                                    <Icon size={24} color={item.color} />
                                    {item.hasNotification && (
                                        <View className="absolute -top-1 -right-1 bg-red-500 w-5 h-5 rounded-full items-center justify-center border-2 border-white">
                                            <Text className="text-white text-xs font-bold">
                                                {item.notificationCount}
                                            </Text>
                                        </View>
                                    )}
                                </View>

                                {/* Label */}
                                <Text className="flex-1 text-gray-900 font-semibold text-base">
                                    {item.label}
                                </Text>

                                {/* Arrow */}
                                <ChevronRight size={20} color="#D1D5DB" />
                            </TouchableOpacity>


                        );
                    })}

                    {/* Logout Button */}
                    <TouchableOpacity
                        onPress={handleLogout}
                        activeOpacity={0.7}
                        className="bg-red-50 rounded-2xl p-4 border border-red-100 mt-2"
                    >
                        <View className="flex-row items-center justify-center">
                            <LogOut size={20} color="#EF4444" />
                            <Text className="text-red-600 font-semibold text-base ml-2">
                                Log out
                            </Text>
                        </View>
                    </TouchableOpacity>
                </View>
            </ScrollView>
        </View>
    );
};

export default ProfileScreen;