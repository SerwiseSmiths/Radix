import React from "react";
import { NavigationContainer } from "@react-navigation/native";
import { useAuth } from "../context/Auth.context";
import AuthNavigator from "./Auth.navigator";
import AddressNavigator from "./Address.navigator"
import MainNavigator from "./main.navigator"
import ApplienceNavigator from "./Applience.navigator";
import { createStackNavigator } from "@react-navigation/stack";
import { RootStackParamList } from "./type";
import QuoteNavigator from "./quote.navigation";
// import AppNavigator from "./AppNavigator";

export default function RootNavigator() {
  const { user, initializing } = useAuth();
  const RootStack = createStackNavigator<RootStackParamList>();

//   if (initializing) return null; // Show splash if you want

  return (
    <NavigationContainer>
      <RootStack.Navigator screenOptions={{ headerShown: false }}>
        <RootStack.Screen name="Auth" component={AuthNavigator} />
        <RootStack.Screen name="Address" component={AddressNavigator} />
        <RootStack.Screen name="Main" component={MainNavigator} />
        <RootStack.Screen name="Aplience" component={ApplienceNavigator} />
        <RootStack.Screen name="Quote" component={QuoteNavigator} />
      </RootStack.Navigator>
    </NavigationContainer>
  );
}
