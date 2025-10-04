// store/storage.js
import AsyncStorage from '@react-native-async-storage/async-storage';

// Custom storage adapter for Jotai
export const storage = {
  getItem: async (key, initialValue) => {
    try {
      const value = await AsyncStorage.getItem(key);
      if (value === null) {
        return initialValue;
      }
      return JSON.parse(value);
    } catch (error) {
      console.error('AsyncStorage getItem error:', error);
      return initialValue;
    }
  },
  setItem: async (key, value) => {
    try {
      await AsyncStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      console.error('AsyncStorage setItem error:', error);
    }
  },
  removeItem: async (key) => {
    try {
      await AsyncStorage.removeItem(key);
    } catch (error) {
      console.error('AsyncStorage removeItem error:', error);
    }
  },
};