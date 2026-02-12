import React, { useEffect } from "react";
import { AuthProvider, useAuth } from "./src/context/Auth.context";
import RootNavigator from "./src/navigator/Root.navigator";
import { firebase } from "@react-native-firebase/auth";
import ApplianceProvider from "./src/context/Applience.context";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import SocketService from "./src/services/Socket.service";

function AppContent() {
  const { user } = useAuth();

  useEffect(() => {
    if (user?._id) {
      console.log("🔌 Initializing socket for user:", user._id);
      SocketService.init(user._id);
    } else {
      SocketService.disconnect();
    }

    return () => {
      SocketService.disconnect();
    };
  }, [user]);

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
