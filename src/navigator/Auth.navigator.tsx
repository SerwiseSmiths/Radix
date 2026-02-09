import React from "react";
import { createStackNavigator } from "@react-navigation/stack";
import SplashLoader from "../screens/Auth/Splash.screen";
import EntryScreen from "../screens/Auth/Entry.screen";
import { AuthStackParamList } from "./type";
import RefCodeScreen from "../screens/Auth/RefCode.screen";
import MobileNoScreen from "../screens/Auth/MobNo.screen";
import OtpScreen from "../screens/Auth/Otp.screen";
import InvitesOnlyScreen from "../screens/Auth/InviteOnly.screen";
import ProfilePictureScreen from "../screens/Auth/ProfilePicture.screen";

const Stack = createStackNavigator<AuthStackParamList>();

const StackNavigator = () => {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }} initialRouteName="MobNo">
      <Stack.Screen name="Splash" component={SplashLoader}  initialParams={{
    progress: 100,
    stage: "Initializing",
    onFinish: () => {},
  }}/>
  <Stack.Screen name="Entry" component={EntryScreen}/>
  <Stack.Screen name="RefCode" component={InvitesOnlyScreen} />
  <Stack.Screen name="MobNo" component={MobileNoScreen} />
  <Stack.Screen name="Otp" component={OtpScreen} />
  <Stack.Screen name="ProfilePicture" component={ProfilePictureScreen} />

    </Stack.Navigator>
  );
};

export default StackNavigator;
