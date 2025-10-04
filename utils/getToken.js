
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as SecureStore from "expo-secure-store";
const TOKEN_KEY = "token";


export async function getToken() {
  let token = await SecureStore.getItemAsync(TOKEN_KEY);

  if (!token) {
    token = await AsyncStorage.getItem(TOKEN_KEY); 
    if (token) {
      await SecureStore.setItemAsync(TOKEN_KEY, token); 
    }
  }
  return token;
}

