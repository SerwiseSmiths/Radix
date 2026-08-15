import api from "../config/api.config";
import AsyncStorage from "@react-native-async-storage/async-storage";

export interface RadixConfig {
  backendUrl: string;
  supabaseUrl: string;
  supabaseAnonKey: string;
  strapiUrl: string;
  strapiToken: string;
  firebase?: {
    apiKey: string;
    authDomain: string;
    projectId: string;
    storageBucket: string;
    messagingSenderId: string;
    appId: string;
    measurementId?: string;
  };
  mapMyIndia?: {
    restApiKey: string;
    mapSdkKey: string;
    clientId: string;
    clientSecret: string;
  };
  razorpay?: {
    keyId: string;
  };
}

class ConfigService {
  private config: RadixConfig | null = null;
  private configPromise: Promise<RadixConfig> | null = null;

  async getConfig(): Promise<RadixConfig> {
    if (this.config) return this.config;
    if (this.configPromise) return this.configPromise;

    this.configPromise = this.fetchConfig();
    return this.configPromise;
  }

  private async fetchConfig(): Promise<RadixConfig> {
    try {
      const cached = await AsyncStorage.getItem("remote_config_radix");
      if (cached) {
        this.config = JSON.parse(cached);
      }

      const response = await api.get("/config/radix");
      const freshConfig = response.data.data;

      await AsyncStorage.setItem("remote_config_radix", JSON.stringify(freshConfig));
      this.config = freshConfig;
      return freshConfig;
    } catch (error) {
      console.error("Failed to fetch remote config:", error);
      if (this.config) return this.config;
      throw error;
    }
  }

  get currentConfig() {
    return this.config;
  }
}

export default new ConfigService();
