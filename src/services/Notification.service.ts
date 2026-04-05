import messaging, { FirebaseMessagingTypes } from '@react-native-firebase/messaging';
import { PermissionsAndroid, Platform } from 'react-native';
import api from '../config/api.config';

type NewJobHandler = (data: {
    complaintId: string;
    title: string;
    deviceType: string;
    customerName: string;
    address: string;
    phoneNo: string;
}) => void;

class NotificationService {
    private newJobHandler: NewJobHandler | null = null;

    /**
     * Call once on login — requests permission and registers FCM token.
     */
    async init(userId: string): Promise<void> {
        try {
            let enabled = false;

            if (Platform.OS === 'android') {
                if (Platform.Version >= 33) {
                    const granted = await PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS);
                    enabled = granted === PermissionsAndroid.RESULTS.GRANTED;
                } else {
                    enabled = true; // No explicit permission needed < 33
                }
            } else {
                const authStatus = await messaging().requestPermission();
                enabled =
                    authStatus === messaging.AuthorizationStatus.AUTHORIZED ||
                    authStatus === messaging.AuthorizationStatus.PROVISIONAL;
            }

            if (!enabled) {
                console.warn('FCM permission not granted');
                return;
            }

            const token = await messaging().getToken();
            console.log('FCM Token:', token);

            // Register token with backend
            try {
                await api.post('/notification/device/register', {
                    token,
                    deviceType: 'android',
                });
            } catch (e) {
                console.warn('Failed to register FCM token with backend:', e);
            }

            // Listen for token refresh
            messaging().onTokenRefresh(async (newToken) => {
                try {
                    await api.post('/notification/device/register', {
                        token: newToken,
                        deviceType: 'android',
                    });
                } catch (_) { }
            });

            // Foreground message handler — socket handles it, so we do nothing
            messaging().onMessage(async (_remoteMessage) => {
                // Intentionally empty — socket handles foreground events
            });

            // Background / quit tap → opened notification
            this.setupOpenedNotificationHandler();
        } catch (e) {
            console.error('NotificationService.init error:', e);
        }
    }

    /**
     * Register callback to open the New Job popup.
     * Root.navigator registers this so it can set state.
     */
    setNewJobHandler(handler: NewJobHandler) {
        this.newJobHandler = handler;
    }

    /**
     * Handles notification tap when app was in background or killed.
     * Call this once from the root component on mount.
     */
    setupOpenedNotificationHandler() {
        // App opened FROM a notification (background state)
        messaging().onNotificationOpenedApp((remoteMessage) => {
            this.handleComplaintNotification(remoteMessage);
        });

        // App was KILLED and launched by tapping a notification
        messaging()
            .getInitialNotification()
            .then((remoteMessage) => {
                if (remoteMessage) {
                    this.handleComplaintNotification(remoteMessage);
                }
            });
    }

    private handleComplaintNotification(
        remoteMessage: FirebaseMessagingTypes.RemoteMessage
    ) {
        const data = remoteMessage.data;
        if (!data || data.event !== 'complaint:created') return;

        try {
            const complaint =
                typeof data.complaint === 'string'
                    ? JSON.parse(data.complaint)
                    : data.complaint;

            if (!complaint) return;

            const payload = {
                complaintId: complaint._id || data.complaintId || '',
                title: complaint.title || 'New Service Request',
                deviceType: complaint.device?.name || complaint.device?.deviceType || '',
                customerName: `${complaint.user?.firstName || ''} ${complaint.user?.lastName || ''}`.trim(),
                address: [
                    complaint.address?.house_no,
                    complaint.address?.society_name,
                    complaint.address?.city,
                    complaint.address?.pin_code,
                ]
                    .filter(Boolean)
                    .join(', '),
                phoneNo: complaint.user?.phoneNo || '',
            };

            this.newJobHandler?.(payload);
        } catch (e) {
            console.error('Error parsing complaint notification data:', e);
        }
    }

    /**
     * Manually trigger a New Job popup (useful for testing).
     */
    triggerTestPopup() {
        this.newJobHandler?.({
            complaintId: '1742034344abc',
            title: 'Cooling Issue',
            deviceType: 'Air Conditioner',
            customerName: 'Monil Shah',
            address: 'C/201 Navkar Darshan Apartments, Vasant Vihar Township, Udhna - Magdalla Road, Althan, Surat',
            phoneNo: '+919876543210',
        });
    }
}

export default new NotificationService();
