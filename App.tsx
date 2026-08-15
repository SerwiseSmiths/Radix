import React, { useEffect, useRef } from "react";
import { AppState, AppStateStatus, View } from "react-native";
import { AuthProvider, useAuth } from "./src/context/Auth.context";
import RootNavigator from "./src/navigator/Root.navigator";
import { firebase } from "@react-native-firebase/auth";
import ApplianceProvider from "./src/context/Applience.context";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import SocketService from "./src/services/Socket.service";
import { DevTag } from "./src/components/DevTag.component";
import messaging from '@react-native-firebase/messaging';

// Handle background / quit FCM messages
messaging().setBackgroundMessageHandler(async remoteMessage => {
  console.log('[FCM Background] Message:', remoteMessage);
});

function AppContent() {
  const { user } = useAuth();
  const appStateRef = useRef<AppStateStatus>(AppState.currentState);

  // Connect socket on login. Never disconnect on cleanup — socket.io
  // auto-reconnect handles transient drops (background, network switch).
  useEffect(() => {
    const userId = user?._id || user?.id;
    if (userId) {
      console.log("🔌 Initializing socket for user:", userId);
      SocketService.init(userId);
    } else {
      SocketService.disconnect();
    }
  }, [user?._id, user?.id]);

  // On foreground resume just re-auth; no need to tear down and rebuild the socket.
  useEffect(() => {
    const subscription = AppState.addEventListener("change", (nextState: AppStateStatus) => {
      const wasBackground = appStateRef.current === "background" || appStateRef.current === "inactive";
      appStateRef.current = nextState;

      const userId = user?._id || user?.id;
      if (nextState === "active" && wasBackground && userId) {
        console.log("📲 App foregrounded — ensuring socket connection...");
        SocketService.reconnectIfNeeded();
      }
    });

    return () => subscription.remove();
  }, [user?._id, user?.id]);

  return (
    <ApplianceProvider>
      <View style={{ flex: 1 }}>
        <RootNavigator />
        <DevTag />
      </View>
    </ApplianceProvider>
  );
}

import ConfigService from "./src/services/ConfigService";
import { useState } from "react";

export default function App() {
  const [isConfigLoaded, setIsConfigLoaded] = useState(false);

  useEffect(() => {
    ConfigService.getConfig()
      .then((cfg) => {
        // Initialize firebase with actual dynamic config
        const firebaseConfig = {
          apiKey: cfg.firebase?.apiKey || "AIzaSyAhDAnean5TYU5kvwb7cpsNTQ2JabqJ6sI",
          authDomain: cfg.firebase?.authDomain || "servicesmith-de08c.firebaseapp.com",
          projectId: cfg.firebase?.projectId || "servicesmith-de08c",
          storageBucket: cfg.firebase?.storageBucket || "servicesmith-de08c.firebasestorage.app",
          messagingSenderId: cfg.firebase?.messagingSenderId || "805365673790",
          appId: cfg.firebase?.appId || "1:805365673790:android:a95f9d2489fe5525ee066f",
        };
        firebase.initializeApp(firebaseConfig);
        setIsConfigLoaded(true);
      })
      .catch(err => {
        console.error("Config bootstrap failed:", err);
        setIsConfigLoaded(true); // Fallback to hardcoded defaults in env.config
      });
  }, []);

  if (!isConfigLoaded) {
    return null;
  }
  return (
    <SafeAreaProvider>
      <SafeAreaView style={{ flex: 1 }} edges={["top", "bottom"]}>
          <AuthProvider>
            <AppContent />
          </AuthProvider>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}
