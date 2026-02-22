import { useNavigation } from "@react-navigation/native";
import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
} from "react-native";
import Icon from "react-native-vector-icons/Ionicons";
import { RootStackParamList } from "../navigator/type";
import { StackNavigationProp } from "@react-navigation/stack";
import StepHeader from "./stepHeader.component";
import { Linking } from "react-native";
import ComplaintService from "../services/Complaint.service";
import api from "../config/api.config";
import MediaViewerModal from "./MediaViewerModal.component";
import DeviceDescriptionSheet from "./DeviceDescriptionSheet.component";

const ComplaintDetailsPopup = ({ complaint, onClose }: { complaint: any, onClose: () => {} }) => {
  console.log("complaint", complaint);
  if (!complaint) return null;
  type RootNav = StackNavigationProp<RootStackParamList>;
  const nav = useNavigation<RootNav>();
  const [currentComplaint, setCurrentComplaint] = useState(complaint);
  const [showMediaModal, setShowMediaModal] = useState(false);
  const [showDeviceSheet, setShowDeviceSheet] = useState(false);
  const [selectedDevice, setSelectedDevice] = useState<any>(null);

  useEffect(() => {
    // Refresh complaint data to get latest stage
    const refreshComplaint = async () => {
      try {
        const response = await api.get(`/complaint/${complaint.id}`);
        const updatedComplaint = response.data?.data?.complaint;
        if (updatedComplaint) {
          console.log("Refreshed complaint device:", updatedComplaint.device);
          // Map the updated complaint to the same format
          const mapped = {
            ...complaint,
            raw: updatedComplaint,
            status: getStatusFromStage(updatedComplaint.stage),
            device: updatedComplaint.deviceId ?? updatedComplaint.device ?? complaint.device,
          };
          setCurrentComplaint(mapped);
        }
      } catch (error) {
        console.error("Failed to refresh complaint:", error);
        // Keep original complaint if refresh fails
        setCurrentComplaint(complaint);
      }
    };

    refreshComplaint();
  }, [complaint.id]);

  const getStatusFromStage = (stage: string) => {
    switch (stage) {
      case "ENTRANCE":
        return -1;
      case "QR_VALIDATED":
        return -2;
      case "INSPECTION":
        return 0;
      case "ESTIMATION":
        return 1;
      case "APPROVAL":
        return 2;
      case "PAYMENT":
        return 4;
      case "COMPLETED":
        return 5;
      default:
        return -1;
    }
  };

  const handlePrimaryAction = async () => {
    // Use current complaint (refreshed data) or fallback to original
    const activeComplaint = currentComplaint || complaint;
    
    // Get the actual stage from raw complaint data (more reliable)
    const actualStage = activeComplaint.raw?.stage || activeComplaint.stage;
    const status = activeComplaint.status;
    
    // STATUS 2 (APPROVAL) → View Approved Quote (check this FIRST before other conditions)
    if (status === 2 || actualStage === "APPROVAL") {
      nav.navigate("Quote", {
        screen: "ApprovedQuote",
        params: { complaintId: activeComplaint.id },
      });
      return;
    }

    // STATUS 4 (PAYMENT) → Handle payment
    if (status === 4 || actualStage === "PAYMENT") {
      nav.navigate("Quote", {
        screen: "Payment",
        params: { complaintId: activeComplaint.id },
      });
      return;
    }

    // STATUS 1 (ESTIMATION) → Go to Part selection (Quote / AddQuote), not appliance selection
    if (status === 1 || actualStage === "ESTIMATION") {
      nav.navigate("Quote", {
        screen: "AddQuote",
        params: { complaintId: activeComplaint.id },
      });
      return;
    }

    // Check if QR is already validated by checking stage
    // If stage is QR_VALIDATED or INSPECTION (not ESTIMATION), go to appliance selection
    if (actualStage === "QR_VALIDATED" || 
        actualStage === "INSPECTION" || 
        actualStage === "PAYMENT" || 
        actualStage === "COMPLETED" ||
        status === -2) {
      // QR already validated or in inspection - go to appliance selection
      nav.navigate("Aplience", {
        screen: "AvailableApplience",
        params: { complaintId: activeComplaint.id },
      });
      return;
    }

    // STATUS -1 (Entrance stage) → Scan Entry QR
    if (status === -1 || actualStage === "ENTRANCE") {
      nav.navigate("Aplience", {
        screen: "QRScan",
        params: { complaintId: activeComplaint.id },
      });
      return;
    }

    // STATUS 0 (INSPECTION) → update to ESTIMATION and go to Quote
    if (complaint.status === 0) {
      try {
        await ComplaintService.updateComplaintStage(complaint.id, "ESTIMATION");
        nav.navigate("Quote", {
          screen: "AddQuote",
          params: { complaintId: complaint.id },
        });
      } catch (error) {
        console.error("Failed to update stage:", error);
        Alert.alert("Error", "Failed to update complaint stage");
      }
      return;
    }

  };


  return (
    <View style={styles.overlay}>
      <View style={styles.popup}>
        {/* Close Button */}
        <TouchableOpacity style={styles.closeBtn} onPress={onClose}>
          {/* <Icon name="close" size={24} color="#000" /> */}
          <Text style={{ fontSize: 18, fontWeight: "700", marginRight: 10 }}>X</Text>
        </TouchableOpacity>

        <ScrollView showsVerticalScrollIndicator={false}>
          {/* Complaint ID */}
          <Text style={styles.compId}>#{(currentComplaint || complaint).id.slice(-6)}</Text>
          <Text style={styles.timeText}>
            Opened at – {(currentComplaint || complaint).openTime}
          </Text>

          {/* Customer Details */}
          <Text style={styles.sectionTitle}>Customer Details</Text>
          <View style={styles.card}>
            <View style={{ marginBottom: 10, width: '75%' }}>
              <Text style={styles.customerName}>{(currentComplaint || complaint).customer.name}</Text>
              {(() => {
                const activeComplaint = currentComplaint || complaint;
                const rawData = activeComplaint.raw || complaint.raw || {};
                const address = activeComplaint.customer?.address || 
                  (rawData.address ? 
                    `${rawData.address.house_no || ''}, ${rawData.address.society_name || ''}, ${rawData.address.city || ''} - ${rawData.address.pin_code || ''}`.replace(/^,\s*|,\s*$/g, '').replace(/,\s*,/g, ',') :
                    'Address not available');
                return <Text style={styles.address}>{address}</Text>;
              })()}
            </View>

            <View style={[styles.rowBetween, { width: '25%' }]}>
              <TouchableOpacity style={[styles.actionBtn, { backgroundColor: "#00C853", marginBottom: 5, borderWidth: 1, borderColor: "#000" }]} onPress={() => Linking.openURL(`tel:${(currentComplaint || complaint).phoneNo}`)}>
                <Text style={[styles.actionText, { color: "#fff", }]}>Call Now</Text>
              </TouchableOpacity>

              <TouchableOpacity 
                style={[styles.actionBtn, { backgroundColor: "#D50000", marginBottom: 5, borderWidth: 1, borderColor: "#000" }]}
                onPress={() => {
                  const activeComplaint = currentComplaint || complaint;
                  const rawData = activeComplaint.raw || complaint.raw || {};
                  const address = activeComplaint.customer?.address || 
                    (rawData.address ? 
                      `${rawData.address.house_no || ''}, ${rawData.address.society_name || ''}, ${rawData.address.city || ''} - ${rawData.address.pin_code || ''}`.replace(/^,\s*|,\s*$/g, '').replace(/,\s*,/g, ',') :
                      '');
                  if (address) {
                    const encodedAddress = encodeURIComponent(address);
                    const googleMapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodedAddress}`;
                    Linking.openURL(googleMapsUrl).catch(err => {
                      console.error('Failed to open maps:', err);
                      Alert.alert('Error', 'Could not open maps application');
                    });
                  } else {
                    Alert.alert('Error', 'Address not available');
                  }
                }}
              >
                <Text style={[styles.actionText, { color: "#fff", }]}>Location</Text>
              </TouchableOpacity>

              <TouchableOpacity style={[styles.actionBtn, { backgroundColor: "#FFFFFF", borderWidth: 1, borderColor: "#000" }]}>
                <Text style={styles.actionText}>Message</Text>
              </TouchableOpacity>
            </View>
          </View>

          <Text style={styles.sectionTitle}>Issue Noticed</Text>
          <View style={styles.issueWrap}>
            {/* {complaint.issues.map((item: any, idx: any) => (
              <View key={idx} style={styles.issueTag}>
                <Text style={styles.issueText}>{item}</Text>
              </View>
            ))} */}
            <View style={styles.issueTag}>
              <Text style={styles.issueText}>{(currentComplaint || complaint).raw?.title || complaint.raw?.title}</Text>
            </View>
          </View>

          <StepHeader activeStep={(currentComplaint || complaint).status} />

          {/* QR Code */}
          <TouchableOpacity style={styles.qrBtn} onPress={handlePrimaryAction}>
            {/* <Icon name="qr-code" size={26} color="#000" /> */}
            <Text style={styles.qrText}>
              {(currentComplaint || complaint).status === -1
                ? "Scan Entry QR"
                : (currentComplaint || complaint).status === -2
                ? "Select Appliance"
                : (currentComplaint || complaint).status === 0
                ? "Estimate"
                : (currentComplaint || complaint).status === 1
                ? "Estimate"
                : (currentComplaint || complaint).status === 2
                ? "View Approved Items"
                : (currentComplaint || complaint).status === 4
                ? "Pay"
                : "Continue"}
            </Text>
          </TouchableOpacity>

          {/* Device Details */}
          <Text style={styles.sectionTitle}>Device Details</Text>

          {(() => {
            const activeComplaint = currentComplaint || complaint;
            const rawData = activeComplaint.raw || complaint.raw || {};
            
            // Check for device (singular - from populated deviceId field)
            // The backend populates deviceId as 'device' in the response
            let device: any = null;
            
            // Try multiple paths to find the device (API returns deviceId as populated object)
            if (rawData.deviceId && typeof rawData.deviceId === 'object') {
              device = rawData.deviceId;
            } else if (rawData.device && typeof rawData.device === 'object') {
              device = rawData.device;
            } else if (rawData.devices && Array.isArray(rawData.devices) && rawData.devices.length > 0) {
              device = rawData.devices[0];
            } else if (activeComplaint.device && typeof activeComplaint.device === 'object') {
              device = activeComplaint.device;
            } else if (complaint.device && typeof complaint.device === 'object') {
              device = complaint.device;
            }
            
            // Debug logging
            console.log("Device data check:", {
              hasRawDevice: !!rawData.device,
              rawDeviceType: typeof rawData.device,
              rawDeviceId: rawData.deviceId,
              hasComplaintDevice: !!activeComplaint.device,
              deviceFound: !!device,
              deviceName: device?.name
            });
            
            if (!device) {
              return (
                <Text style={styles.noDevicesText}>No devices Found.</Text>
              );
            }

            // Extract device information (device.type = Strapi type name when set from complaint screen)
            const deviceName = device?.name || "Unknown Device";
            const deviceTypeName = device?.type ||
                                  device?.deviceType?.name ||
                                  device?.type?.name ||
                                  device?.deviceType ||
                                  "Device Type";
            
            return (
              <TouchableOpacity
                key={device?._id || device?.id || 'device-1'}
                style={styles.deviceItem}
                onPress={() => {
                  setSelectedDevice(device);
                  setShowDeviceSheet(true);
                }}
              >
                <View style={styles.deviceInfo}>
                  <Text style={styles.deviceName}>{deviceName}</Text>
                  <Text style={styles.deviceType}>{deviceTypeName}</Text>
                </View>
                <Icon name="chevron-down" size={18} color="#444" />
              </TouchableOpacity>
            );
          })()}

          {/* Notes */}
          <View style={styles.notesHeader}>
            <View style={styles.notesTitleContainer}>
              <Text style={styles.sectionTitle}>Notes</Text>
              {(() => {
                const activeComplaint = currentComplaint || complaint;
                const notes = activeComplaint.raw?.notes;
                return notes && notes.trim() ? (
                  <Text style={styles.writtenLabel}>Written</Text>
                ) : null;
              })()}
            </View>
            {(() => {
              const activeComplaint = currentComplaint || complaint;
              const media = activeComplaint.raw?.media || [];
              if (media.length > 0) {
                return (
                  <TouchableOpacity
                    style={styles.viewFilesBtn}
                    onPress={() => setShowMediaModal(true)}
                  >
                    <Text style={styles.viewFilesText}>View Video / Audio Files</Text>
                  </TouchableOpacity>
                );
              }
              return null;
            })()}
          </View>
          
          {(() => {
            const activeComplaint = currentComplaint || complaint;
            const notes = activeComplaint.raw?.notes;
            return notes && notes.trim() ? (
              <View style={styles.notesContent}>
                <Text style={styles.notesTextContent}>{notes}</Text>
              </View>
            ) : null;
          })()}

        </ScrollView>
      </View>

      {/* Media Viewer Modal */}
      <MediaViewerModal
        visible={showMediaModal}
        media={(currentComplaint || complaint).raw?.media || []}
        onClose={() => setShowMediaModal(false)}
        complaintId={(currentComplaint || complaint).id}
      />

      {/* Device Description Sheet */}
      {showDeviceSheet && selectedDevice && (
        <DeviceDescriptionSheet
          device={selectedDevice}
          onClose={() => {
            setShowDeviceSheet(false);
            setSelectedDevice(null);
          }}
        />
      )}
    </View>
  );
};

export default ComplaintDetailsPopup;

const styles = StyleSheet.create({
  overlay: {
    position: "absolute",
    top: 0, left: 0, right: 0, bottom: 0,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "flex-end",
  },

  popup: {
    backgroundColor: "#fff",
    padding: 20,
    paddingTop: 35,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: "88%",
  },

  closeBtn: {
    position: "absolute",
    top: 10,
    right: 10,
    padding: 5,
  },

  compId: {
    fontSize: 22,
    fontWeight: "700",
    textAlign: "center",
    marginBottom: 4,
  },

  timeText: {
    textAlign: "center",
    fontSize: 12,
    color: "#555",
    marginBottom: 15,
  },

  sectionTitle: {
    fontSize: 16,
    fontWeight: "700",
    marginTop: 12,
    marginBottom: 6,
    color: "#555"
  },

  card: {
    padding: 12,
    borderRadius: 10,
    backgroundColor: "#F5F5F5",
    flexDirection: "row",
  },

  customerName: {
    fontSize: 15,
    fontWeight: "700",
  },

  address: {
    color: "#555",
    marginBottom: 10,
  },

  rowBetween: {
    flexDirection: "column",
    justifyContent: "space-between",
  },

  actionBtn: {
    flex: 1,
    paddingVertical: 8,
    marginRight: 6,
    borderRadius: 6,
    alignItems: "center",
  },
  actionText: {
    fontWeight: "700",
  },

  issueWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
  },

  issueTag: {
    backgroundColor: "#E0E0E0",
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 20,
    marginRight: 5,
    marginBottom: 8,
    borderWidth: 1, borderColor: "#000"
  },

  issueText: {
    fontWeight: "600",
    fontSize: 12,
  },

  qrBtn: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#000",
    padding: 14,
    borderRadius: 10,
    marginVertical: 15,
    justifyContent: "center",
  },

  qrText: {
    marginLeft: 10,
    fontWeight: "700",
    color: "#fff"
  },

  deviceItem: {
    padding: 12,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#F5F5F5",
    marginBottom: 10,
    borderRadius: 10,
  },

  deviceInfo: {
    flex: 1,
  },

  deviceName: {
    fontWeight: "600",
    fontSize: 15,
    marginBottom: 4,
  },

  deviceType: {
    fontSize: 13,
    color: "#666",
  },

  noDevicesText: {
    fontSize: 16,
    color: "#000",
    marginBottom: 10,
    fontWeight: "600",
    textAlign: "center",
  },

  notesHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 12,
    marginBottom: 6,
  },

  notesTitleContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },

  writtenLabel: {
    fontSize: 12,
    color: "#22C55E",
    fontWeight: "600",
    backgroundColor: "#E5FCE4",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },

  viewFilesBtn: {
    borderWidth: 1,
    borderColor: "#000",
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    backgroundColor: "#fff",
  },

  viewFilesText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#000",
  },

  notesContent: {
    backgroundColor: "#F5F5F5",
    padding: 12,
    borderRadius: 10,
    marginTop: 8,
  },

  notesTextContent: {
    fontSize: 14,
    color: "#333",
    lineHeight: 20,
  },
});
