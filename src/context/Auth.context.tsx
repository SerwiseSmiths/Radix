import React, { createContext, useContext, useEffect, useState } from "react";
import { AuthStorage } from "../utils/AuthStorage.util";
import api from "../config/api.config";

export type User = {
  _id: string;
  id: string;
  firstName: string;
  lastName: string;
  phoneNo: string;
  profileImage?: string | null;
  userType: string;
};

type AuthContextType = {
  user: User | null;
  loading: boolean;
  initializing: boolean;
  hasProfileImage: boolean;
  login: (tokens: { accessToken: string; refreshToken: string }, user: User) => Promise<void>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType | null>(null);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [initializing, setInitializing] = useState(true);
  const [loading, setLoading] = useState(false);

  // ============================================================
  // 1️⃣ LOAD STORED TOKEN ON APP START & CALL /me
  // ============================================================
  useEffect(() => {
    const init = async () => {
      const accessToken = await AuthStorage.getAccessToken();

      if (accessToken) {
        try {
          const { data, headers } = await api.get("/auth/me");

          // Save rolling token if backend issued a new one
          const newToken = headers["x-new-access-token"];
          if (newToken) {
            const refreshToken = await AuthStorage.getRefreshToken();
            await AuthStorage.setTokens(newToken, refreshToken ?? "");
          }

          setUser(data.data?.user ?? data.user);
        } catch (err: any) {
          console.log("Auto login failed:", err);
          if (err.response?.status === 401) {
            // await AuthStorage.clearTokens();
          }
        }
      }

      setInitializing(false);
    };

    init();
  }, []);

  // ============================================================
  // 2️⃣ HANDLE LOGIN (called from OTP screen after success)
  // ============================================================
  const login = async (
    tokens: { accessToken: string; refreshToken: string },
    userData: User
  ) => {
    try {
      setLoading(true);
      await AuthStorage.setTokens(tokens.accessToken, tokens.refreshToken);
      setUser(userData);
    } catch (err) {
      throw err;
    } finally {
      setLoading(false);
    }
  };

  // ============================================================
  // 3️⃣ HANDLE LOGOUT
  // ============================================================
  const logout = async () => {
    await AuthStorage.clearTokens();
    setUser(null);
  };

  const hasProfileImage = !!(user?.profileImage);

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        initializing,
        hasProfileImage,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return ctx;
};
