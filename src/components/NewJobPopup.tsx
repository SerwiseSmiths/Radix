import React, { useEffect } from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
    Linking,
    Dimensions,
} from 'react-native';
// @ts-ignore
import InCallManager from 'react-native-incall-manager';

const { width } = Dimensions.get('window');

export interface NewJobComplaint {
    complaintId: string;
    title: string;          // e.g. "Cooling Issue"
    deviceType: string;     // e.g. "Air Conditioner"
    customerName: string;
    address: string;
    phoneNo: string;
}

interface Props {
    complaint: NewJobComplaint;
    onAccept: () => void;
    onReject: () => void;
}

const NewJobPopup: React.FC<Props> = ({ complaint, onAccept, onReject }) => {
    useEffect(() => {
        // Start ringtone bypassing silent mode
        try {
            // Provide default values to satisfy TypeScript definitions 
            // (vibrate_pattern: [0, 500, 1000], ios_category: 'ios_category', seconds: -1 for loop)
            InCallManager.startRingtone('_BUNDLE_', [0, 500, 1000], 'ios_category', -1);
        } catch (e) {
            console.warn('InCallManager startRingtone error:', e);
        }

        return () => {
            try {
                InCallManager.stopRingtone();
            } catch (e) {
                console.warn('InCallManager stopRingtone error:', e);
            }
        };
    }, []);

    const handleAccept = () => {
        try { InCallManager.stopRingtone(); } catch (_) { }
        onAccept();
    };

    const handleReject = () => {
        try { InCallManager.stopRingtone(); } catch (_) { }
        onReject();
    };

    // Show last 10 chars of ID
    const shortId = `#${complaint.complaintId.slice(-10)}`;

    return (
        <View style={styles.overlay}>
            <View style={styles.card}>
                {/* Title */}
                <Text style={styles.title}>New Job</Text>

                {/* Issue + Device Tag */}
                <View style={styles.issueRow}>
                    <Text style={styles.issueTitle}>{complaint.title}</Text>
                    <View style={styles.deviceTag}>
                        <Text style={styles.deviceTagText}>{complaint.deviceType}</Text>
                    </View>
                </View>

                {/* Customer */}
                <Text style={styles.customerName}>{complaint.customerName}</Text>
                <Text style={styles.address}>{complaint.address}</Text>

                {/* Action Buttons Row */}
                <View style={styles.actionRow}>
                    <TouchableOpacity
                        style={[styles.actionBtn, styles.callBtn]}
                        onPress={() => Linking.openURL(`tel:${complaint.phoneNo}`)}
                    >
                        <Text style={styles.actionBtnText}>Call Now</Text>
                    </TouchableOpacity>

                    <TouchableOpacity style={[styles.actionBtn, styles.locationBtn]}>
                        <Text style={styles.actionBtnText}>Location</Text>
                    </TouchableOpacity>

                    {/* Complaint ID aligned to right */}
                    <Text style={styles.complaintId}>{shortId}</Text>
                </View>

                {/* Divider */}
                <View style={styles.divider} />

                {/* Bottom: Accept + Reject */}
                <View style={styles.bottomRow}>
                    <TouchableOpacity style={styles.acceptBtn} onPress={handleAccept}>
                        <Text style={styles.acceptText}>Accept</Text>
                    </TouchableOpacity>

                    {/* <TouchableOpacity style={styles.rejectBtn} onPress={handleReject}>
                        <Text style={styles.rejectText}>X</Text>
                    </TouchableOpacity> */}
                </View>
            </View>
        </View>
    );
};

export default NewJobPopup;

const styles = StyleSheet.create({
    overlay: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0,0,0,0.55)',
        justifyContent: 'flex-start',
        alignItems: 'center',
        paddingTop: 24,
        zIndex: 9999,
    },
    card: {
        width: width - 40,
        backgroundColor: '#fff',
        borderRadius: 18,
        padding: 20,
        shadowColor: '#000',
        shadowOpacity: 0.25,
        shadowOffset: { width: 0, height: 4 },
        shadowRadius: 12,
        elevation: 12,
    },
    title: {
        fontSize: 26,
        fontWeight: '800',
        color: '#000',
        marginBottom: 8,
    },
    issueRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 12,
        flexWrap: 'wrap',
        gap: 8,
    },
    issueTitle: {
        fontSize: 16,
        fontWeight: '700',
        color: '#000',
    },
    deviceTag: {
        backgroundColor: '#B3D4FF',
        paddingHorizontal: 10,
        paddingVertical: 3,
        borderRadius: 20,
    },
    deviceTagText: {
        color: '#0055BB',
        fontWeight: '600',
        fontSize: 12,
    },
    customerName: {
        fontSize: 15,
        fontWeight: '700',
        color: '#000',
        marginBottom: 4,
    },
    address: {
        fontSize: 13,
        color: '#555',
        lineHeight: 19,
        marginBottom: 16,
    },
    actionRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        marginBottom: 14,
    },
    actionBtn: {
        paddingVertical: 8,
        paddingHorizontal: 14,
        borderRadius: 8,
    },
    callBtn: {
        backgroundColor: '#2FAD63',
    },
    locationBtn: {
        backgroundColor: '#0D67CE',
    },
    actionBtnText: {
        color: '#fff',
        fontWeight: '700',
        fontSize: 13,
    },
    complaintId: {
        marginLeft: 'auto',
        fontSize: 12,
        color: '#888',
        fontWeight: '600',
    },
    divider: {
        height: 1,
        backgroundColor: '#E5E5E5',
        marginBottom: 14,
    },
    bottomRow: {
        flexDirection: 'row',
        gap: 10,
        alignItems: 'center',
    },
    acceptBtn: {
        flex: 1,
        backgroundColor: '#2FAD63',
        paddingVertical: 14,
        borderRadius: 30,
        alignItems: 'center',
    },
    acceptText: {
        color: '#fff',
        fontWeight: '800',
        fontSize: 16,
    },
    rejectBtn: {
        width: 52,
        height: 52,
        backgroundColor: '#E53935',
        borderRadius: 30,
        justifyContent: 'center',
        alignItems: 'center',
    },
    rejectText: {
        color: '#fff',
        fontSize: 20,
        fontWeight: '800',
    },
});
