import React from "react";
import { createStackNavigator } from "@react-navigation/stack";
import SplashLoader from "../screens/Auth/Splash.screen";
import EntryScreen from "../screens/Auth/Entry.screen";
import { AddressStackParamList } from "./type";
import RefCodeScreen from "../screens/Auth/RefCode.screen";
import MobileNoScreen from "../screens/Auth/MobNo.screen";
import OtpScreen from "../screens/Auth/Otp.screen";
import AddAddressScreen from "../screens/address/AddAddress.screen";
import AddressIndexScreen from "../screens/address/AddressIndex.screen";
import EditAddressScreen from "../screens/address/EditAddress.screen";

const Stack = createStackNavigator<AddressStackParamList>();

const StackNavigator = () => {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }} initialRouteName="AddressIndex">
  <Stack.Screen name="AddressIndex" component={AddressIndexScreen}/>
  <Stack.Screen name="AddAddress" component={AddAddressScreen} />
  <Stack.Screen name="EditAddress" component={EditAddressScreen} />

    </Stack.Navigator>
  );
};

export default StackNavigator;
