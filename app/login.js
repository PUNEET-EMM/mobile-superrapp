import ProductSlider from '@/components/ProductSlider';
import { useAuth } from '@/context/AuthContext';
import { authService } from '@/services/api/authService';
import { Formik } from 'formik';
import { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Animated,
  Dimensions,
  Keyboard,
  Platform,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';
import * as Yup from 'yup';

const { width, height } = Dimensions.get('window');

// Custom hook for keyboard offset
function useKeyboardOffsetHeight() {
  const [keyboardOffsetHeight, setKeyboardOffsetHeight] = useState(0);

  useEffect(() => {
    const keyboardWillAndroidShowListener = Keyboard.addListener(
      'keyboardDidShow',
      e => {
        setKeyboardOffsetHeight(e.endCoordinates.height);
      }
    );

    const keyboardWillAndroidHideListener = Keyboard.addListener(
      'keyboardDidHide',
      e => {
        setKeyboardOffsetHeight(0);
      }
    );

    const keyboardWillShowListener = Keyboard.addListener(
      'keyboardWillShow',
      e => {
        setKeyboardOffsetHeight(e.endCoordinates.height);
      }
    );

    const keyboardWillHideListener = Keyboard.addListener(
      'keyboardWillHide',
      e => {
        setKeyboardOffsetHeight(0);
      }
    );

    return () => {
      keyboardWillAndroidHideListener.remove();
      keyboardWillAndroidShowListener.remove();
      keyboardWillHideListener.remove();
      keyboardWillShowListener.remove();
    };
  }, []);

  return keyboardOffsetHeight;
}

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
  const contentAnimValue = useRef(new Animated.Value(0)).current;
  const otpRefs = [useRef(), useRef(), useRef(), useRef(), useRef()];
  const formikRef = useRef();
  const scrollViewRef = useRef();

  // Get keyboard height
  const keyboardOffsetHeight = useKeyboardOffsetHeight();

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

  // Animate content when keyboard appears/disappears
  useEffect(() => {
    if (keyboardOffsetHeight === 0) {
      Animated.timing(contentAnimValue, {
        toValue: 0,
        duration: 250,
        useNativeDriver: true
      }).start();
    } else {
      Animated.timing(contentAnimValue, {
        toValue: -keyboardOffsetHeight * 0.9,
        duration: 250,
        useNativeDriver: true
      }).start();

      setTimeout(() => {
        scrollViewRef.current?.scrollToEnd({ animated: true });
      }, 100);
    }
  }, [keyboardOffsetHeight]);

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
      setResendTimer(600);
      setCanResend(false);

      setTimeout(() => otpRefs[0].current?.focus(), 300);

      Alert.alert('OTP Sent', 'Check your email for verification code');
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

      setResendTimer(600);
      setCanResend(false);
      setOtpDigits(['', '', '', '', '']);
      if (formikRef.current) {
        formikRef.current.setFieldValue('otp', '');
      }

      Alert.alert('OTP Resent', 'New code sent to your email');
      otpRefs[0].current?.focus();
    } catch (err) {
      Alert.alert('Error', err.message || 'Failed to resend OTP');
    } finally {
      setLoading(false);
    }
  };

  // Login handler
  const handleLogin = async (values) => {
    setLoading(true);
    try {
      const result = await authService.verifyOTP(userEmail, values.otp);

      if (!result.success) {
        throw new Error(result.message);
      }

      if (result.token) {
        await login(result.token);
        Alert.alert('Welcome!', 'Login successful');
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
    Keyboard.dismiss();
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
    <View style={{ flex: 1 }} className="bg-white">
      {/* Background Product Slider - Show on both screens */}
      <View style={{ position: 'absolute', top: 0, left: 0, right: 0, height: height * 0.5 }}>
        <ProductSlider />
      </View>

      <ScrollView
        ref={scrollViewRef}
        contentContainerStyle={{
          flexGrow: 1,
          paddingBottom: Platform.OS === 'ios' ? keyboardOffsetHeight : 0
        }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        bounces={false}
        keyboardDismissMode="on-drag"
      >
        <Animated.View
          style={{
            minHeight: height,
            opacity: fadeAnim,
            transform: [
              { translateY: slideAnim },
              { translateY: contentAnimValue }
            ],
          }}
        >
          {/* Spacer for both screens */}
          <View style={{ height: height * 0.45 }} />

          {/* Bottom Card Section */}
          <View className="bg-white px-6 pb-8 rounded-t-3xl">
            {/* Logo and Content */}
            <View className="mb-6 mt-6">
              {/* Logo */}
              <View className="items-center mb-4">
                <View className="w-20 h-20 bg-yellow-400 rounded-3xl items-center justify-center mb-4">
                  <Text className="text-4xl">{showOTP ? '🔐' : '🏢'}</Text>
                </View>
              </View>

              {/* Content */}
              <View className="mb-6">
                {!showOTP ? (
                  <>
                    <Text className="text-2xl font-bold text-gray-900 mb-2 text-center">
                      Hi Super Admin,
                    </Text>
                    <Text className="text-base font-semibold text-gray-800 mb-2 text-center">
                      Streamline your office management
                    </Text>
                    <Text className="text-sm text-gray-600 text-center leading-5 px-2">
                      Procure supplies. Book services. One platform for everything your office needs.
                    </Text>
                  </>
                ) : (
                  <>
                    <Text className="text-2xl font-bold text-gray-900 mb-2 text-center">
                      Verify Your Email
                    </Text>
                    <Text className="text-sm text-gray-600 text-center px-4">
                      Enter the 5-digit code sent to
                    </Text>
                    <Text className="text-sm font-semibold text-gray-900 mt-1 text-center">
                      {userEmail}
                    </Text>
                  </>
                )}
              </View>
            </View>

            {/* Email Form */}
            {!showOTP && (
              <Formik
                initialValues={{ email: '' }}
                validationSchema={emailSchema}
                onSubmit={handleSendOTP}
              >
                {({ handleChange, handleBlur, handleSubmit, values, errors, touched }) => (
                  <View>
                    <View className="mb-5">
                      <View
                        className={`border ${errors.email && touched.email ? 'border-red-500' : 'border-gray-300'
                          } rounded-xl bg-white px-4 h-14 flex-row items-center`}
                        style={{
                          shadowColor: '#000',
                          shadowOffset: { width: 0, height: 1 },
                          shadowOpacity: 0.05,
                          shadowRadius: 2,
                          elevation: 1,
                        }}
                      >
                        <Text className="text-gray-500 text-base mr-2">📧</Text>
                        <TextInput
                          value={values.email}
                          onChangeText={handleChange('email')}
                          onBlur={handleBlur('email')}
                          placeholder="Enter email address"
                          placeholderTextColor="#9CA3AF"
                          keyboardType="email-address"
                          autoCapitalize="none"
                          autoCorrect={false}
                          returnKeyType="done"
                          onSubmitEditing={() => handleSubmit()}
                          className="flex-1 text-base text-gray-900"
                        />
                      </View>
                      {errors.email && touched.email && (
                        <Text className="text-xs text-red-500 mt-2 ml-1">
                          {errors.email}
                        </Text>
                      )}
                    </View>

                    <TouchableOpacity
                      onPress={handleSubmit}
                      disabled={loading}
                      activeOpacity={0.8}
                      className={`h-14 rounded-xl ${loading ? 'bg-gray-400' : 'bg-gray-800'
                        } items-center justify-center mb-4`}
                    >
                      {loading ? (
                        <ActivityIndicator color="#FFFFFF" size="small" />
                      ) : (
                        <Text className="text-white text-base font-bold">
                          Continue
                        </Text>
                      )}
                    </TouchableOpacity>

                    <Text className="text-xs text-gray-500 text-center mt-4 px-4 leading-4">
                      By continuing, you agree to our{' '}
                      <Text className="text-gray-700 font-medium">Terms of service</Text>
                      {' '}&{' '}
                      <Text className="text-gray-700 font-medium">Privacy policy</Text>
                    </Text>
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
                    <View className="mb-6">
                      {/* OTP Boxes */}
                      <View className="flex-row justify-between mb-5">
                        {otpDigits.map((digit, idx) => (
                          <View
                            key={idx}
                            style={{ width: (width - 80) / 5 }}
                            className={`h-16 border-2 ${errors.otp && touched.otp
                              ? 'border-red-500 bg-red-50'
                              : 'border-gray-300 bg-white'
                              } rounded-xl items-center justify-center`}
                          >
                            <TextInput
                              ref={otpRefs[idx]}
                              value={digit}
                              onChangeText={(val) => handleOTPChange(val, idx, setFieldValue)}
                              onKeyPress={(e) => handleOTPKeyPress(e, idx, setFieldValue)}
                              keyboardType="number-pad"
                              maxLength={1}
                              returnKeyType={idx === 4 ? "done" : "next"}
                              onSubmitEditing={() => {
                                if (idx === 4) {
                                  handleSubmit();
                                }
                              }}
                              className="text-center text-2xl font-bold text-gray-900 w-full"
                            />
                          </View>
                        ))}
                      </View>

                      {errors.otp && touched.otp && (
                        <Text className="text-xs text-red-500 mb-3 text-center">
                          {errors.otp}
                        </Text>
                      )}

                      {/* Resend Timer/Button */}
                      <View className="flex-row items-center justify-between py-2 mb-4">
                        {resendTimer > 0 ? (
                          <Text className="text-sm text-gray-600">
                            Resend code in{' '}
                            <Text className="font-bold text-gray-900">
                              {Math.floor(resendTimer / 60)}:
                              {(resendTimer % 60).toString().padStart(2, '0')}
                            </Text>
                          </Text>
                        ) : (
                          <TouchableOpacity
                            onPress={handleResendOTP}
                            disabled={!canResend || loading}
                          >
                            <Text
                              className={`text-sm font-semibold ${canResend && !loading ? 'text-blue-600' : 'text-gray-400'
                                }`}
                            >
                              {loading ? 'Sending...' : 'Resend OTP'}
                            </Text>
                          </TouchableOpacity>
                        )}

                        <TouchableOpacity
                          onPress={handleBackToEmail}
                          className="items-center py-2"
                        >
                          <Text className="text-sm text-blue-600 font-semibold ml-4">
                            Change Email
                          </Text>

                        </TouchableOpacity>


                      </View>


                    </View>

                    <TouchableOpacity
                      onPress={handleSubmit}
                      disabled={loading}
                      activeOpacity={0.8}
                      className={`h-14 rounded-xl ${loading ? 'bg-gray-400' : 'bg-gray-800'
                        } items-center justify-center mb-3`}
                    >
                      {loading ? (
                        <ActivityIndicator color="#FFFFFF" size="small" />
                      ) : (
                        <Text className="text-white text-base font-bold">
                          Verify & Continue
                        </Text>
                      )}
                    </TouchableOpacity>


                  </View>
                )}
              </Formik>
            )}

            {/* Sign Up Link */}
            {/* {!showOTP && (
              <View className="flex-row justify-center items-center mt-3">
                <Text className="text-sm text-gray-600">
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
            )} */}
          </View>
        </Animated.View>
      </ScrollView>
    </View>
  );
}