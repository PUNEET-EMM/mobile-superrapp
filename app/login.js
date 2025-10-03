import { useAuth } from '@/context/AuthContext';
import { authService } from '@/services/api/authService';
import { router } from 'expo-router';
import { Formik } from 'formik';
import { useEffect, useRef, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    Animated,
    Dimensions,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import * as Yup from 'yup';

const { width } = Dimensions.get('window');

// Validation Schemas
const emailSchema = Yup.object().shape({
  email: Yup.string()
    .email('Please enter a valid email address')
    .required('Email is required')
    .trim(),
});

const otpSchema = Yup.object().shape({
  otp: Yup.string()
    .matches(/^\d{5}$/, 'OTP must be exactly 5 digits')
    .required('OTP is required'),
});

export default function Index() {
  const { login } = useAuth();
  const [showOTP, setShowOTP] = useState(false);
  const [loading, setLoading] = useState(false);
  const [resendTimer, setResendTimer] = useState(0);
  const [canResend, setCanResend] = useState(false);
  const [userEmail, setUserEmail] = useState('');
  const [otpDigits, setOtpDigits] = useState(['', '', '', '', '']);

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;
  const otpRefs = [useRef(), useRef(), useRef(), useRef(), useRef()];
  const formikRef = useRef();

  // Entrance animation
  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 600,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  // Timer effect
  useEffect(() => {
    let interval;
    if (showOTP && resendTimer > 0) {
      interval = setInterval(() => {
        setResendTimer((prev) => {
          if (prev <= 1) {
            setCanResend(true);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [showOTP, resendTimer]);

  // Send OTP handler
  const handleSendOTP = async (values) => {
    setLoading(true);
    try {
      const result = await authService.sendOTP(values.email);
      
      if (!result.success) {
        let errorMessage = result.message;
        if (errorMessage.toLowerCase().includes('no user found')) {
          errorMessage = 'No account found. Please sign up first.';
        }
        throw new Error(errorMessage);
      }

      setUserEmail(values.email);
      setShowOTP(true);
      setResendTimer(300);
      setCanResend(false);
      
      setTimeout(() => otpRefs[0].current?.focus(), 100);
      
      Alert.alert('✓ OTP Sent', 'Check your email for verification code');
    } catch (err) {
      Alert.alert('Error', err.message || 'Failed to send OTP');
    } finally {
      setLoading(false);
    }
  };

  // Resend OTP handler
  const handleResendOTP = async () => {
    if (!canResend || loading) return;

    setLoading(true);
    try {
      const result = await authService.sendOTP(userEmail);
      
      if (!result.success) {
        throw new Error(result.message);
      }

      setResendTimer(300);
      setCanResend(false);
      setOtpDigits(['', '', '', '', '']);
      if (formikRef.current) {
        formikRef.current.setFieldValue('otp', '');
      }
      
      Alert.alert('✓ OTP Resent', 'New code sent to your email');
      otpRefs[0].current?.focus();
    } catch (err) {
      Alert.alert('Error', err.message || 'Failed to resend OTP');
    } finally {
      setLoading(false);
    }
  };

  // Login handler with AuthContext
  const handleLogin = async (values) => {
    setLoading(true);
    try {
      const result = await authService.verifyOTP(userEmail, values.otp);
      
      if (!result.success) {
        throw new Error(result.message);
      }

      if (result.token) {
        await login(result.token);
        Alert.alert('🎉 Welcome!', 'Login successful');
      } else {
        throw new Error('Authentication failed. Please try again.');
      }
    } catch (err) {
      Alert.alert('Login Failed', err.message || 'Please check your code and try again');
    } finally {
      setLoading(false);
    }
  };

  // Back to email
  const handleBackToEmail = () => {
    setShowOTP(false);
    setOtpDigits(['', '', '', '', '']);
    setResendTimer(0);
    setCanResend(false);
  };

  // Handle OTP input change
  const handleOTPChange = (value, index, setFieldValue) => {
    const val = value.replace(/\D/g, '');
    if (!val && value !== '') return;

    const newOtp = [...otpDigits];
    newOtp[index] = val;
    setOtpDigits(newOtp);
    setFieldValue('otp', newOtp.join(''));

    if (val && index < otpDigits.length - 1) {
      otpRefs[index + 1].current?.focus();
    }
  };

  // Handle OTP backspace
  const handleOTPKeyPress = (e, index, setFieldValue) => {
    if (e.nativeEvent.key === 'Backspace') {
      if (otpDigits[index]) {
        const newOtp = [...otpDigits];
        newOtp[index] = '';
        setOtpDigits(newOtp);
        setFieldValue('otp', newOtp.join(''));
      } else if (index > 0) {
        otpRefs[index - 1].current?.focus();
      }
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      className="flex-1 bg-white"
    >
      <ScrollView
        contentContainerStyle={{ flexGrow: 1 }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <Animated.View
          style={{
            flex: 1,
            opacity: fadeAnim,
            transform: [{ translateY: slideAnim }],
          }}
        >
          {/* Top Section with Gradient Background */}
          <View className="bg-blue-600 pt-16 pb-10 px-6 rounded-b-[32px]">
            {/* Logo/Brand Area */}
            <View className="items-center mb-6">
              <View className="w-18 h-18 rounded-2xl bg-white/20 items-center justify-center mb-4">
                <Text className="text-4xl">🚀</Text>
              </View>
              <Text className="text-3xl font-bold text-white mb-2">
                {showOTP ? 'Verify Code' : 'Welcome Back!'}
              </Text>
              <Text className="text-base text-white/85 text-center">
                {showOTP
                  ? `Enter the code sent to\n${userEmail}`
                  : 'Sign in to continue your journey'}
              </Text>
            </View>
          </View>

          {/* Form Container */}
          <View className="flex-1 px-6 pt-8">
            {/* Email Form */}
            {!showOTP && (
              <Formik
                initialValues={{ email: '' }}
                validationSchema={emailSchema}
                onSubmit={handleSendOTP}
              >
                {({ handleChange, handleBlur, handleSubmit, values, errors, touched }) => (
                  <View>
                    <View className="mb-6">
                      <Text className="text-sm font-semibold text-gray-900 mb-3 tracking-wide">
                        EMAIL ADDRESS
                      </Text>
                      <View className={`border-2 ${errors.email && touched.email ? 'border-red-500' : 'border-gray-200'} rounded-2xl bg-gray-50 px-4 h-14 justify-center`}>
                        <TextInput
                          value={values.email}
                          onChangeText={handleChange('email')}
                          onBlur={handleBlur('email')}
                          placeholder="you@example.com"
                          placeholderTextColor="#9CA3AF"
                          keyboardType="email-address"
                          autoCapitalize="none"
                          autoCorrect={false}
                          className="text-base text-gray-900 font-medium"
                        />
                      </View>
                      {errors.email && touched.email && (
                        <View className="flex-row items-center mt-2 px-1">
                          <Text className="text-red-500 mr-1">⚠️</Text>
                          <Text className="text-sm text-red-500 font-medium">
                            {errors.email}
                          </Text>
                        </View>
                      )}
                    </View>

                    <TouchableOpacity
                      onPress={handleSubmit}
                      disabled={loading}
                      activeOpacity={0.8}
                      className={`h-14 rounded-2xl ${loading ? 'bg-blue-300' : 'bg-blue-600'} items-center justify-center mb-6`}
                    >
                      {loading ? (
                        <ActivityIndicator color="#FFFFFF" size="small" />
                      ) : (
                        <Text className="text-white text-base font-bold tracking-wide">
                          Send Verification Code
                        </Text>
                      )}
                    </TouchableOpacity>
                  </View>
                )}
              </Formik>
            )}

            {/* OTP Form */}
            {showOTP && (
              <Formik
                innerRef={formikRef}
                initialValues={{ otp: '' }}
                validationSchema={otpSchema}
                onSubmit={handleLogin}
              >
                {({ handleSubmit, setFieldValue, values, errors, touched }) => (
                  <View>
                    <View className="mb-8">
                      <View className="flex-row justify-between items-center mb-5">
                        <Text className="text-sm font-semibold text-gray-900 tracking-wide">
                          ENTER 5-DIGIT CODE
                        </Text>
                        <TouchableOpacity
                          onPress={handleBackToEmail}
                          className="py-1 px-2"
                        >
                          <Text className="text-sm text-blue-600 font-semibold">
                            ← Change Email
                          </Text>
                        </TouchableOpacity>
                      </View>

                      {/* OTP Boxes */}
                      <View className="flex-row justify-between mb-4">
                        {otpDigits.map((digit, idx) => (
                          <View
                            key={idx}
                            style={{ width: (width - 72) / 5 }}
                            className={`h-16 border-2 ${
                              errors.otp && touched.otp 
                                ? 'border-red-500 bg-red-50' 
                                : digit 
                                ? 'border-blue-600 bg-blue-50' 
                                : 'border-gray-200 bg-gray-50'
                            } rounded-2xl`}
                          >
                            <TextInput
                              ref={otpRefs[idx]}
                              value={digit}
                              onChangeText={(val) => handleOTPChange(val, idx, setFieldValue)}
                              onKeyPress={(e) => handleOTPKeyPress(e, idx, setFieldValue)}
                              keyboardType="number-pad"
                              maxLength={1}
                              className="flex-1 text-center text-2xl font-bold text-gray-900"
                            />
                          </View>
                        ))}
                      </View>

                      {errors.otp && touched.otp && (
                        <View className="flex-row items-center mb-4 px-1">
                          <Text className="text-red-500 mr-1">⚠️</Text>
                          <Text className="text-sm text-red-500 font-medium">
                            {errors.otp}
                          </Text>
                        </View>
                      )}

                      {/* Resend Timer/Button */}
                      <View className="items-center py-4 bg-gray-50 rounded-xl">
                        {resendTimer > 0 ? (
                          <Text className="text-sm text-gray-600 font-medium">
                            Resend code in{' '}
                            <Text className="text-blue-600 font-bold">
                              {Math.floor(resendTimer / 60)}:
                              {(resendTimer % 60).toString().padStart(2, '0')}
                            </Text>
                          </Text>
                        ) : (
                          <TouchableOpacity
                            onPress={handleResendOTP}
                            disabled={!canResend || loading}
                          >
                            <Text className={`text-sm font-semibold ${canResend && !loading ? 'text-blue-600' : 'text-gray-400'}`}>
                              {loading ? '⏳ Sending...' : "Didn't receive? Tap to resend"}
                            </Text>
                          </TouchableOpacity>
                        )}
                      </View>
                    </View>

                    <TouchableOpacity
                      onPress={handleSubmit}
                      disabled={loading}
                      activeOpacity={0.8}
                      className={`h-14 rounded-2xl ${loading ? 'bg-blue-300' : 'bg-blue-600'} items-center justify-center mb-6`}
                    >
                      {loading ? (
                        <ActivityIndicator color="#FFFFFF" size="small" />
                      ) : (
                        <Text className="text-white text-base font-bold tracking-wide">
                          Verify & Continue
                        </Text>
                      )}
                    </TouchableOpacity>
                  </View>
                )}
              </Formik>
            )}

            {/* Sign Up Link */}
            <View className="flex-row justify-center items-center py-4">
              <Text className="text-sm text-gray-600 font-medium">
                New here?{' '}
              </Text>
              <TouchableOpacity
                onPress={() => router.push('/signup')}
                activeOpacity={0.7}
              >
                <Text className="text-sm text-blue-600 font-bold">
                  Create an account
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </Animated.View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}