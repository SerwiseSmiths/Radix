import React from "react";
import { createStackNavigator } from "@react-navigation/stack";
import { MainStackParamList } from "./type";
import HomeScreen from "../screens/main/Home.screen";
import ComplaintsScreen from "../screens/main/complaint.screen";


const Stack = createStackNavigator<MainStackParamList>();

const StackNavigator = () => {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }} initialRouteName="Home">
        <Stack.Screen name="Home" component={HomeScreen}/>
        <Stack.Screen name="Complaints" component={ComplaintsScreen}/>

    </Stack.Navigator>
  );
};

export default StackNavigator;
