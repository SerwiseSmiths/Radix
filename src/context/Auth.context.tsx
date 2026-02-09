import React, { createContext, useContext, useEffect, useState } from "react";
import { AuthStorage } from "../utils/AuthStorage.util";
import api from "../config/api.config";

export type User = {
  _id: string;
  name: string;
  email: string;
  profileImage?: string;
};

type AuthContextType = {
  user: User | null;
  loading: boolean;
  initializing: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType | null>(null);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [initializing, setInitializing] = useState(true); // App launch
  const [loading, setLoading] = useState(false); // Login button loader

  // ==================================
  // 1️⃣ LOAD STORED TOKEN ON APP START
  // ==================================
  useEffect(() => {
    const init = async () => {
      const accessToken = await AuthStorage.getAccessToken();

      if (accessToken) {
        try {
          // Fetch current user
          const { data } = await api.get("/auth/me");
          setUser(data.user);
        } catch (err) {
          console.log("Auto login failed:", err);
          await AuthStorage.clearTokens();
        }
      }

      setInitializing(false);
    };

    init();
  }, []);

  // =======================
  // 2️⃣ HANDLE LOGIN ACTION
  // =======================
  const login = async (email: string, password: string) => {
    try {
      setLoading(true);

      const { data } = await api.post("/auth/login", {
        email,
        password,
      });

      // Save tokens
      await AuthStorage.setTokens(data.accessToken, data.refreshToken);

      // Save user
      setUser(data.user);
    } catch (err) {
      throw err;
    } finally {
      setLoading(false);
    }
  };

  // ========================
  // 3️⃣ HANDLE LOGOUT ACTION
  // ========================
  const logout = async () => {
    await AuthStorage.clearTokens();
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        initializing,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

// Hook to use AuthContext
export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return ctx;
};
