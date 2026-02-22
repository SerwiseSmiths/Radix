import { FirebaseAuthTypes } from "@react-native-firebase/auth";
import { NavigatorScreenParams } from "@react-navigation/native";

export type RootStackParamList = {
  Auth: NavigatorScreenParams<AuthStackParamList>;
  ProfileSetup: undefined; // Direct route when user is logged in but has no profile picture
  Address: undefined;
  Main: NavigatorScreenParams<MainStackParamList>;
  Aplience: NavigatorScreenParams<ApplienceStackParamList>;
  Quote: NavigatorScreenParams<QuoteStackParamList>;
}

export type ApplienceStackParamList = {
  AvailableApplience: { complaintId: string | undefined };
  AddDevice: { complaintId: string | undefined };
  AddBasicTech: { complaintId: string | undefined };
  AddAdditionalTech: { complaintId: string | undefined };
  WorkHistory: { complaintId: string | undefined };
  QRScan: { complaintId: string };
}

export type AuthStackParamList = {
  Splash: {
    progress: number;        // 0–100
    stage: string;           // "Loading assets..."
    onFinish: () => void;
  };
  Entry: undefined,
  RefCode: undefined,
  MobNo: undefined,
  Otp: {
    confirmation: FirebaseAuthTypes.ConfirmationResult,
    phone: string
  },
  ProfilePicture: undefined
};

export type AddressStackParamList = {
  AddressIndex: undefined;
  AddAddress: undefined;
  EditAddress: {
    id: string;
  }
}

export type QuoteStackParamList = {
  AddQuote: { complaintId: string | undefined };
  ApprovedQuote: { complaintId: string };
  Payment: { complaintId: string };
}

export type MainStackParamList = {
  Home: {
    name: string;
    profileImage: string | null;
    total: number;          // fractional allowed
    todaysEarning: number;  // fractional allowed
    totalTask: number;
  };
  Complaints: { complaintId: string | undefined };
}