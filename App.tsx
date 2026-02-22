import React, { useEffect, useRef } from "react";
import { AppState, AppStateStatus } from "react-native";
import { AuthProvider, useAuth } from "./src/context/Auth.context";
import RootNavigator from "./src/navigator/Root.navigator";
import { firebase } from "@react-native-firebase/auth";
import ApplianceProvider from "./src/context/Applience.context";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import SocketService from "./src/services/Socket.service";

function AppContent() {
  const { user } = useAuth();
  const appStateRef = useRef<AppStateStatus>(AppState.currentState);

  // Connect socket when user is set (login or app reopen with stored session).
  // No disconnect in cleanup — avoids killing the socket when user just became available (cold start).
  useEffect(() => {
    if (user?._id) {
      console.log("🔌 Initializing socket for user:", user._id);
      SocketService.init(user._id);

      // Fallback: if still not connected after a delay (e.g. slow network), reconnect once
      const fallback = setTimeout(() => {
        if (user?._id && !SocketService.isConnected()) {
          console.log("🔌 Socket not connected after delay — reconnecting");
          SocketService.reconnect(user._id);
        }
      }, 2000);
      return () => clearTimeout(fallback);
    } else {
      SocketService.disconnect();
      return () => {};
    }
  }, [user]);

  // Reconnect when app comes back to foreground (background/inactive → active)
  useEffect(() => {
    const subscription = AppState.addEventListener("change", (nextState: AppStateStatus) => {
      const wasBackground = appStateRef.current === "background" || appStateRef.current === "inactive";
      appStateRef.current = nextState;

      if (nextState === "active" && user?._id) {
        if (wasBackground) {
          console.log("🔌 App foregrounded — reconnecting socket");
          SocketService.reconnect(user._id);
        } else if (!SocketService.isConnected()) {
          console.log("🔌 App active but socket disconnected — reconnecting");
          SocketService.reconnect(user._id);
        }
      }
    });

    return () => subscription.remove();
  }, [user?._id]);

  return (
    <ApplianceProvider>
      <RootNavigator />
    </ApplianceProvider>
  );
}

export default function App() {
  useEffect(() => {
    const firebaseConfig = {
      apiKey: "AIzaSyAhDAnean5TYU5kvwb7cpsNTQ2JabqJ6sI",
      authDomain: "servicesmith-de08c.firebaseapp.com",
      projectId: "servicesmith-de08c",
      storageBucket: "servicesmith-de08c.firebasestorage.app",
      messagingSenderId: "805365673790",
      appId: "1:805365673790:android:a95f9d2489fe5525ee066f",
    };
    firebase.initializeApp(firebaseConfig);
  });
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
