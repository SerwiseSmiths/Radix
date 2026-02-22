import { createStackNavigator } from "@react-navigation/stack";
import AvailableAppliance from "../screens/applience/AvailableApplience.scree";
import AddDevice from "../screens/applience/AddDevice.component";
import AddBasicTech from "../screens/applience/AddBasicTechnology.component";
import AddAdditionalTech from "../screens/applience/AddAdditionalTechnology.component";
import QuotePartsScreen from "../screens/quote/QuoteParts.screen";
import { ApplienceStackParamList } from "./type";
import ApplianceWorkHistoryScreen from "../screens/applience/ApplienceWorkHistory.sceen";
import QRScanScreen from "../screens/applience/QRScanScreen";

const Stack = createStackNavigator<ApplienceStackParamList>();

export default function ApplianceNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="AvailableApplience" component={AvailableAppliance} />
      <Stack.Screen name="AddDevice" component={AddDevice} />
      <Stack.Screen name="AddBasicTech" component={AddBasicTech} />
      <Stack.Screen name="AddAdditionalTech" component={AddAdditionalTech} />
      <Stack.Screen name="WorkHistory" component={ApplianceWorkHistoryScreen} />
      <Stack.Screen name="QRScan" component={QRScanScreen} />
    </Stack.Navigator>
  );
}
