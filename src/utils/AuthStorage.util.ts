// utils/authStorage.ts
import AsyncStorage from "@react-native-async-storage/async-storage";

const ACCESS_TOKEN_KEY = "access_token";
const REFRESH_TOKEN_KEY = "refresh_token";

export const AuthStorage = {
  setTokens: async (access: string, refresh: string) => {
    await AsyncStorage.multiSet([
      [ACCESS_TOKEN_KEY, access],
      [REFRESH_TOKEN_KEY, refresh]
    ]);
  },

  getAccessToken: async () => {
    return await AsyncStorage.getItem(ACCESS_TOKEN_KEY);
  },

  getRefreshToken: async () => {
    return await AsyncStorage.getItem(REFRESH_TOKEN_KEY);
  },

  clearTokens: async () => {
    await AsyncStorage.multiRemove([ACCESS_TOKEN_KEY, REFRESH_TOKEN_KEY]);
  }
};
