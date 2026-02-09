import { createStackNavigator } from "@react-navigation/stack";
import QuotePartsScreen from "../screens/quote/QuoteParts.screen";
import { QuoteStackParamList } from "./type";

const Stack = createStackNavigator<QuoteStackParamList>();
// const Stack = createStackNavigator<ApplienceStackParamList>();

export default function QuoteNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {/* <Stack.Screen name="AvailableAppliance" component={AvailableAppliance} />
      <Stack.Screen name="AddDevice" component={AddDevice} />
      <Stack.Screen name="AddBasicTech" component={AddBasicTech} />
      <Stack.Screen name="AddAdditionalTech" component={AddAdditionalTech} /> */}
      <Stack.Screen name="AddQuote" component={QuotePartsScreen} />
      {/* <Stack.Screen name="QuoteSummary" component={QuoteSummaryScreen} /> */}
    </Stack.Navigator>
  );
}
