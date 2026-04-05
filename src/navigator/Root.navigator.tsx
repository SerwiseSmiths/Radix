import React, { useCallback, useEffect, useState } from "react";
import { NavigationContainer } from "@react-navigation/native";
import { useAuth } from "../context/Auth.context";
import AuthNavigator from "./Auth.navigator";
import AddressNavigator from "./Address.navigator";
import MainNavigator from "./main.navigator";
import ApplienceNavigator from "./Applience.navigator";
import { createStackNavigator } from "@react-navigation/stack";
import { RootStackParamList } from "./type";
import QuoteNavigator from "./quote.navigation";
import ProfilePictureScreen from "../screens/Auth/ProfilePicture.screen";
import SocketService from "../services/Socket.service";
import NotificationService from "../services/Notification.service";
import ComplaintService from "../services/Complaint.service";
import NewJobPopup, { NewJobComplaint } from "../components/NewJobPopup";
import { UpdateVersionProvider, useUpdateVersion } from "../context/UpdateVersion.context";
import UpdatePopup from "../components/UpdatePopup";

const RootStack = createStackNavigator<RootStackParamList>();

// Inner navigator — always rendered inside a stable NavigationContainer.
// Which screen appears FIRST changes based on auth state, giving us
// context-driven navigation without tearing down the container.
function AppScreens() {
  const { user, initializing, hasProfileImage } = useAuth();

  // While /me call is in-flight, render nothing (native splash stays up)
  if (initializing) return null;

  if (!user) {
    // ── Not logged in → Auth flow (MobNo → OTP → ...) ──────────────
    return (
      <RootStack.Navigator screenOptions={{ headerShown: false }}>
        <RootStack.Screen name="Auth" component={AuthNavigator} />
        <RootStack.Screen name="ProfileSetup" component={ProfilePictureScreen as any} />
        <RootStack.Screen name="Address" component={AddressNavigator} />
        <RootStack.Screen name="Main" component={MainNavigator} />
        <RootStack.Screen name="Aplience" component={ApplienceNavigator} />
        <RootStack.Screen name="Quote" component={QuoteNavigator} />
      </RootStack.Navigator>
    );
  }

  if (!hasProfileImage) {
    // ── Logged in but no profile picture → ProfileSetup first ───────
    return (
      <RootStack.Navigator screenOptions={{ headerShown: false }}>
        <RootStack.Screen name="ProfileSetup" component={ProfilePictureScreen as any} />
        <RootStack.Screen name="Main" component={MainNavigator} />
        <RootStack.Screen name="Auth" component={AuthNavigator} />
        <RootStack.Screen name="Address" component={AddressNavigator} />
        <RootStack.Screen name="Aplience" component={ApplienceNavigator} />
        <RootStack.Screen name="Quote" component={QuoteNavigator} />
      </RootStack.Navigator>
    );
  }

  // ── Logged in + has profile picture → Main ───────────────────────
  return (
    <RootStack.Navigator screenOptions={{ headerShown: false }}>
      <RootStack.Screen name="Main" component={MainNavigator} />
      <RootStack.Screen name="ProfileSetup" component={ProfilePictureScreen as any} />
      <RootStack.Screen name="Auth" component={AuthNavigator} />
      <RootStack.Screen name="Address" component={AddressNavigator} />
      <RootStack.Screen name="Aplience" component={ApplienceNavigator} />
      <RootStack.Screen name="Quote" component={QuoteNavigator} />
    </RootStack.Navigator>
  );
}

export default function RootNavigator() {
  const { user } = useAuth();
  const [newJobComplaint, setNewJobComplaint] = useState<NewJobComplaint | null>(null);

  // Handler that opens the New Job popup
  const openNewJobPopup = useCallback((data: NewJobComplaint) => {
    setNewJobComplaint(data);
  }, []);

  useEffect(() => {
    // Register the popup handler with NotificationService (for FCM taps).
    // setupOpenedNotificationHandler is called inside NotificationService.init() — no need to call it here too.
    NotificationService.setNewJobHandler(openNewJobPopup);
  }, [openNewJobPopup]);

  const openNewJobPopupFromPayload = useCallback((data: any) => {
    const complaint = data?.complaint ?? data;
    openNewJobPopup({
      complaintId: complaint?._id ?? data?.complaintId ?? '',
      title: complaint?.title ?? 'New Service Request',
      deviceType: typeof complaint?.deviceId === 'object' ? (complaint?.deviceId?.name || complaint?.deviceId?.deviceType || 'Unknown Device') : String(complaint?.device?.name ?? complaint?.deviceTypeId ?? complaint?.deviceId ?? 'Unknown Device'),
      customerName: `${complaint?.user?.firstName ?? ''} ${complaint?.user?.lastName ?? ''}`.trim() || (complaint?.user?.phoneNo ?? ''),
      address: [
        complaint?.addressId?.house_no ?? complaint?.address?.house_no,
        complaint?.addressId?.society_name ?? complaint?.address?.society_name,
        complaint?.addressId?.city ?? complaint?.address?.city,
        complaint?.addressId?.pin_code ?? complaint?.address?.pin_code,
      ].filter(Boolean).join(', ') || '—',
      phoneNo: complaint?.user?.phoneNo ?? '',
    });
  }, [openNewJobPopup]);

  useEffect(() => {
    const userId = user?.id || user?._id;
    if (!userId) return;

    // Init FCM token registration
    NotificationService.init(userId);

    // Socket: global listeners — work from any screen (connection is app-level in App.tsx)
    const unsub1 = SocketService.on('complaint:created', (data: any) => {
      console.log("🔔 New complaint event received:", data);
      openNewJobPopupFromPayload(data);
    });

    // Also listen for provider_assigned event
    const unsub2 = SocketService.on('complaint:provider_assigned', (data: any) => {
      console.log("🔔 Provider assigned event received:", data);
      openNewJobPopupFromPayload(data);
    });

    // Complaint assigned with accept/reject (30s) — primary source for new job popup
    const unsub3 = SocketService.on('complaint:assigned', (data: any) => {
      console.log("🔔 Complaint assigned (accept/reject) received:", data);
      openNewJobPopupFromPayload(data);
    });

    return () => {
      unsub1();
      unsub2();
      unsub3();
    };
  }, [user, openNewJobPopupFromPayload]);

  const handleAccept = async () => {
    const complaintId = newJobComplaint?.complaintId;
    if (!complaintId) {
      setNewJobComplaint(null);
      return;
    }
    // try {
    //   await ComplaintService.acceptComplaintAssignment(complaintId);
    // } catch (e) {
    //   console.warn('Accept complaint failed:', e);
    // }
    setNewJobComplaint(null);
  };

  const handleReject = async () => {
    const complaintId = newJobComplaint?.complaintId;
    if (!complaintId) {
      setNewJobComplaint(null);
      return;
    }
    // try {
    //   await ComplaintService.rejectComplaintAssignment(complaintId);
    // } catch (e) {
    //   console.warn('Reject complaint failed:', e);
    // }
    setNewJobComplaint(null);
  };

  return (
    <NavigationContainer>
      <UpdateVersionProvider>
        <RunVersionCheck />
        <AppScreens />
        <UpdatePopupGate />
      </UpdateVersionProvider>
      {/* Global New Job popup — renders on top of everything */}
      {newJobComplaint && (
        <NewJobPopup
          complaint={newJobComplaint}
          onAccept={handleAccept}
          onReject={handleReject}
        />
      )}
    </NavigationContainer>
  );
}

function RunVersionCheck() {
  const { checkVersion } = useUpdateVersion();
  useEffect(() => {
    checkVersion();
  }, []);
  return null;
}

function UpdatePopupGate() {
  const { updateInfo, showUpdatePopup, dismissUpdatePopup } = useUpdateVersion();
  return (
    <UpdatePopup
      visible={showUpdatePopup}
      info={updateInfo}
      onDismiss={dismissUpdatePopup}
    />
  );
}
