import axiosInstance from '@/services/axiosInstance';

const SEND_OTP_API = 'auth/login';
const VERIFY_OTP_API = 'auth/verify';

export const authService = {
  async sendOTP(email) {
    try {
      const response = await axiosInstance.post(
        SEND_OTP_API,
        { email },
        {
          skipAuth: true,
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
          },
        }
      );

      return {
        success: true,
        status: response.status,
        data: response.data,
      };
    } catch (error) {
      return {
        success: false,
        status: error.response?.status || 500,
        data: error.response?.data || null,
        message: error.response?.data?.message || 'Failed to send OTP',
      };
    }
  },

  async verifyOTP(email, otpValue) {
    try {
      const response = await axiosInstance.post(
        VERIFY_OTP_API,
        { email, otp: otpValue },
        {
          skipAuth: true,
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
          },
        }
      );

      return {
        success: true,
        status: response.status,
        data: response.data,
        token: response.data?.token,
      };
    } catch (error) {
      return {
        success: false,
        status: error.response?.status || 500,
        data: error.response?.data || null,
        message: error.response?.data?.message || 'Invalid OTP. Please try again.',
      };
    }
  },
};