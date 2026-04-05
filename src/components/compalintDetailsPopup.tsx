import { useNavigation, useIsFocused } from "@react-navigation/native";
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
import { horizontalScale as hs, verticalScale as vs } from "../utils/matrix.utils";
import { Linking } from "react-native";
import ComplaintService from "../services/Complaint.service";
import api from "../config/api.config";
import CMSService from "../services/CMS.service";
import MediaViewerModal from "./MediaViewerModal.component";
import DeviceDescriptionSheet from "./DeviceDescriptionSheet.component";
import DownArrow from "../assets/svg";

const ComplaintDetailsPopup = ({ complaint, onClose }: { complaint: any, onClose: () => {} }) => {
  console.log("=== COMPLAINT DETAILS DATA ===", JSON.stringify(complaint, null, 2));
  if (!complaint) return null;
  type RootNav = StackNavigationProp<RootStackParamList>;
  const nav = useNavigation<RootNav>();
  const isFocused = useIsFocused();
  const [currentComplaint, setCurrentComplaint] = useState(complaint);
  const [showMediaModal, setShowMediaModal] = useState(false);
  const [showDeviceSheet, setShowDeviceSheet] = useState(false);
  const [selectedDevice, setSelectedDevice] = useState<any>(null);
  const [dynamicAddress, setDynamicAddress] = useState<string>("Loading...");
  const [deviceTypeName, setDeviceTypeName] = useState<string>("Loading...");

  const formatTime = (dateStr: string) => {
    if (!dateStr) return "N/A";

    // Check if it's already "Invalid Date" string to prevent passing it to new Date()
    if (dateStr === "Invalid Date") return "N/A";

    const date = new Date(dateStr);
    if (isNaN(date.getTime())) return dateStr; // fallback if already formatted e.g '9:45 AM'

    const options: Intl.DateTimeFormatOptions = {
      day: 'numeric',
      month: 'short',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    };
    return date.toLocaleString('en-US', options).toUpperCase();
  };

  const getComplaintStartTime = (comp: any) => {
    if (comp?.raw?.createdAt) return comp.raw.createdAt;
    if (comp?.raw?.createAt) return comp.raw.createAt;
    if (comp?.createdAt) return comp.createdAt;
    if (comp?.createAt) return comp.createAt;

    // Fallback to extraction from MongoDB ObjectId
    const id = comp?.raw?._id || comp?.id;
    if (id && typeof id === 'string' && id.length === 24) {
      const timestamp = parseInt(id.substring(0, 8), 16) * 1000;
      if (!isNaN(timestamp)) {
        return new Date(timestamp).toISOString();
      }
    }

    // Final fallback to openTime if it's valid
    if (comp?.openTime && comp.openTime !== "Invalid Date") return comp.openTime;

    return null; // Let formatTime handle null gracefully
  };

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
  }, [complaint.id, isFocused]);

  useEffect(() => {
    const fetchAddressFromId = async () => {
      try {
        const activeComplaint = currentComplaint || complaint;
        const rawData = activeComplaint.raw || complaint.raw || {};
        const addrData = rawData.addressId || rawData.address;

        let finalAddr = "Address not available";
        if (typeof addrData === 'string') {
          // fetch from backend
          console.log("Fetching address for ID:", addrData)
          const response = await api.get(`/address/${addrData}`);
          console.log("Address API Response:", response.data);

          const data = response.data?.data?.address || response.data?.data || response.data?.address || response.data;

          if (data && (data.house_no || data.city || data.society_name)) {
            finalAddr = `${data.house_no || ''}, ${data.society_name || ''}, ${data.city || ''} - ${data.pin_code || ''}`.replace(/^,\s*|,\s*$/g, '').replace(/,\s*,/g, ',');
          }
        } else if (typeof addrData === 'object' && addrData !== null) {
          finalAddr = `${addrData.house_no || ''}, ${addrData.society_name || ''}, ${addrData.city || ''} - ${addrData.pin_code || ''}`.replace(/^,\s*|,\s*$/g, '').replace(/,\s*,/g, ',');
        } else if (activeComplaint.customer?.address) {
          finalAddr = activeComplaint.customer.address;
        }

        // Remove duplicate commas that might result from empty fields
        setDynamicAddress(finalAddr.replace(/,\s*,/g, ','));
      } catch (err) {
        console.error("Failed to fetch address details:", err);
        setDynamicAddress("Address not available");
      }
    };
    fetchAddressFromId();
  }, [currentComplaint, complaint]);

  useEffect(() => {
    const fetchDeviceType = async () => {
      try {
        const activeComplaint = currentComplaint || complaint;
        const rawData = activeComplaint.raw || complaint.raw || {};
        let device: any = null;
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

        const typeId = String(device?.deviceType || device?.type?.id || device?.type || activeComplaint?.deviceTypeId || complaint?.deviceTypeId || "");
        
        console.log("Popup deviceType debug:", {
          typeId,
          device_deviceType: device?.deviceType,
          device_type: device?.type,
          c_deviceTypeId: activeComplaint?.deviceTypeId,
        });

        if (!typeId || typeId === "undefined" || typeId === "[object Object]") {
           setDeviceTypeName(device?.type?.name || device?.deviceType?.name || device?.type || "Unknown Type");
           return;
        }

        // Fetch from Strapi via CMSService
        const deviceTypes = await CMSService.getDeviceTypes();
        console.log("Strapi deviceTypes:", deviceTypes);
        const found = deviceTypes.find((t: any) => (t.documentId || String(t.id)) === typeId);
        if (found) {
          setDeviceTypeName(found.type);
        } else {
          setDeviceTypeName(device?.type?.name || device?.deviceType?.name || device?.type || "Unknown Type");
        }
      } catch (err) {
        console.error("Failed to fetch device type from CMS:", err);
      }
    };
    fetchDeviceType();
  }, [currentComplaint, complaint]);

  const getActiveStepFromStatus = (status: number) => {
    if (status <= 0) return -1;  // ENTRANCE / QR_VALIDATED / INSPECTION → nothing green
    if (status === 1) return 0;  // ESTIMATION → Entrance green
    if (status === 2) return 1;  // APPROVAL → Entrance + Estimation green
    if (status === 4) return 2;  // PAYMENT → Entrance + Estimation + Approval green
    return 3;                    // COMPLETED → all green
  };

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

    const realId = activeComplaint.complaintId || activeComplaint.id;

    // STATUS 2 (APPROVAL) → View Approved Quote (check this FIRST before other conditions)
    if (status === 2 || actualStage === "APPROVAL") {
      nav.navigate("Quote", {
        screen: "ApprovedQuote",
        params: { complaintId: realId },
      });
      return;
    }

    // STATUS 4 (PAYMENT) → Handle payment
    if (status === 4 || actualStage === "PAYMENT") {
      nav.navigate("Quote", {
        screen: "Payment",
        params: { complaintId: realId },
      });
      return;
    }

    // STATUS 1 (ESTIMATION) → Go to Part selection (Quote / AddQuote), not appliance selection
    if (status === 1 || actualStage === "ESTIMATION") {
      nav.navigate("Quote", {
        screen: "AddQuote",
        params: { complaintId: realId },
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
        params: { complaintId: realId },
      });
      return;
    }

    // STATUS -1 (Entrance stage) → Scan Entry QR
    if (status === -1 || actualStage === "ENTRANCE") {
      try {
        await api.post(`/complaint/${realId}/qr/request-scan`);
      } catch (err) {
        console.error("Failed to request QR scan:", err);
      }
      nav.navigate("Aplience", {
        screen: "QRScan",
        params: { complaintId: realId },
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
        {/* Top Handle / Close Button */}
        {/* Close Button */}
        <TouchableOpacity style={styles.handleContainer} onPress={onClose}>
          <View style={styles.handleBar} />
        </TouchableOpacity>

        <TouchableOpacity style={styles.closeBtn} onPress={onClose}>
          {/* <Icon name="close" size={24} color="#000" /> */}
          <Text style={{ fontSize: 18, fontWeight: "700", marginRight: 10 }}>X</Text>
        </TouchableOpacity>



        <ScrollView showsVerticalScrollIndicator={false}>
          {/* Complaint ID */}
          <Text style={[styles.compId, (currentComplaint || complaint).raw?.stage === "COMPLETED" && { color: "#41A450" }, (currentComplaint || complaint).raw?.stage === "REJECTED" && { color: "#FF0000" }]}>
            #{((currentComplaint || complaint).id || "").slice(-6)}
          </Text>
          <View style={styles.timeWrap}>
            <Text style={[styles.timeText, (currentComplaint || complaint).raw?.stage === "COMPLETED" && { color: "#41A450" }, (currentComplaint || complaint).raw?.stage === "REJECTED" && { color: "#FF0000" }]}>
              Opened At - {formatTime(getComplaintStartTime(currentComplaint || complaint))}
            </Text>
            {/* If closed time exists, show it */}
            {(currentComplaint || complaint).status === 5 && (
              <Text style={[styles.timeText, { color: "#41A450" }]}>
                {"  "}Closed At - {formatTime((currentComplaint || complaint).raw?.updatedAt || (currentComplaint || complaint).updatedAt || (currentComplaint || complaint).closeTime)}
              </Text>
            )}
            {(currentComplaint || complaint).raw?.stage === "REJECTED" && (
              <Text style={[styles.timeText, { color: "#FF0000" }]}>
                {"  "}Rejected At - {formatTime((currentComplaint || complaint).raw?.rejectionMetadata?.rejectedAt || (currentComplaint || complaint).raw?.updatedAt)}
              </Text>
            )}
          </View>

          <View style={styles.divider} />

          {/* Customer Details */}
          <View style={styles.customerDetailsContainer}>
            <View style={styles.customerLeft}>
              <Text style={styles.sectionTitleTop}>Customer Details</Text>
              <Text style={styles.customerName}>{(currentComplaint || complaint).customer.name}</Text>
              <Text style={styles.address}>{dynamicAddress}</Text>
            </View>

            <View style={styles.customerRight}>
              <TouchableOpacity style={[styles.actionBtn, styles.btnGreen]} onPress={() => Linking.openURL(`tel:${(currentComplaint || complaint).phoneNo}`)}>
                <Text style={styles.btnTextWhite}>Call Now</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.actionBtn, styles.btnRed]}
                onPress={() => {
                  if (dynamicAddress && dynamicAddress !== "Address not available" && dynamicAddress !== "Loading...") {
                    const encodedAddress = encodeURIComponent(dynamicAddress);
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
                <Text style={styles.btnTextWhite}>Location</Text>
              </TouchableOpacity>

              <TouchableOpacity style={[styles.actionBtn, styles.btnGrey]}>
                <Text style={styles.btnTextBlack}>Message</Text>
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.dividerFull} />

          <Text style={styles.centerSectionTitle}>Issue Noticed</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.issueWrap}>
            {(() => {
              const activeComplaint = currentComplaint || complaint;
              const title = activeComplaint.raw?.title || complaint.raw?.title || "Issue Noticed";
              // Split by comma if it's a comma-separated string from Serwise
              const issues = typeof title === 'string' ? title.split(',').map(s => s.trim()).filter(Boolean) : [title];

              return issues.map((issueStr: string, idx: number) => (
                <View key={idx} style={styles.issueTag}>
                  <Text style={styles.issueText}>{issueStr}</Text>
                </View>
              ));
            })()}
          </ScrollView>

          <View style={styles.dividerFull} />

          {/* <StepHeader activeStep={(currentComplaint || complaint).status} /> */}

          {/* QR Code */}
          <View style={styles.qrSection}>
            {(() => {
              const activeStage = (currentComplaint || complaint).raw?.stage;
              if (activeStage === "COMPLETED" || activeStage === "REJECTED") return null;
              return (
                <TouchableOpacity style={styles.qrBtn} onPress={handlePrimaryAction}>
                  <Text style={styles.qrText}>
                    {(currentComplaint || complaint).status === -1
                      ? "Scan QR Code"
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
              );
            })()}
            <StepHeader
              activeStep={getActiveStepFromStatus((currentComplaint || complaint).status)}
              isRejected={(currentComplaint || complaint).raw?.stage === "REJECTED"}
            />
          </View>

          {/* Device Details */}
          <Text style={styles.sectionTitleTop}>Device Details</Text>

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
                  <Text style={styles.deviceType}>{deviceTypeName === "Loading..." ? "Loading..." : deviceTypeName}</Text>
                </View>
                <DownArrow height={18} width={18} color="#444" />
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
    borderTopLeftRadius: vs(25),
    borderTopRightRadius: vs(25),
    maxHeight: "88%",
  },

  closeBtn: {
    position: "absolute",
    top: 10,
    right: 10,
    padding: 5,
  },
  handleContainer: {
    alignItems: "center",
    paddingTop: vs(20),
    paddingBottom: vs(15),
    width: "100%",
    zIndex: 10,
    elevation: 2,
  },

  handleBar: {
    width: hs(40),
    height: vs(5),
    backgroundColor: "#D9D9D9",
    borderRadius: hs(5),
  },

  compId: {
    fontSize: vs(29),
    fontFamily: "System",
    fontWeight: "600",
    textAlign: "center",
    letterSpacing: -0.03 * vs(29),
    color: "#000",
    marginTop: vs(10),
  },

  timeWrap: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: vs(10),
    marginTop: vs(10),
    marginBottom: vs(10),
  },

  timeText: {
    fontFamily: "System",
    fontSize: vs(14),
    fontWeight: "500",
    letterSpacing: -0.03 * vs(14),
    color: "#000",
  },

  divider: {
    width: hs(109),
    height: 0,
    backgroundColor: "transparent",
    alignSelf: "center",
    borderBottomWidth: vs(4),
    borderColor: "#B7B7B7",
    marginBottom: vs(15),
  },

  dividerFull: {
    width: "115%",
    marginLeft: "-7.5%",
    height: vs(5),
    backgroundColor: "#F7F7F7",
    marginBottom: vs(15),
  },

  customerDetailsContainer: {
    flexDirection: "row",
    paddingHorizontal: hs(20),
    marginBottom: vs(20),
  },

  customerLeft: {
    flex: 1,
  },

  customerRight: {
    width: hs(86),
    marginLeft: hs(10),
    gap: vs(5),
  },

  sectionTitleTop: {
    paddingHorizontal: hs(20),
    fontFamily: "System",
    fontSize: vs(20),
    fontWeight: "700",
    color: "#B7B7B7",
    letterSpacing: -0.03 * vs(20),
    marginBottom: vs(4),
  },

  centerSectionTitle: {
    fontFamily: "System",
    fontSize: vs(20),
    fontWeight: "700",
    color: "#B7B7B7",
    textAlign: "center",
    letterSpacing: -0.03 * vs(20),
    marginBottom: vs(15),
  },

  customerName: {
    fontFamily: "System",
    fontSize: vs(20),
    fontWeight: "600",
    color: "#000",
    letterSpacing: -0.03 * vs(20),
    marginBottom: vs(6),
  },

  address: {
    fontFamily: "System",
    fontSize: vs(14),
    fontWeight: "500",
    color: "#000",
    letterSpacing: -0.03 * vs(14),
    lineHeight: vs(18),
  },

  actionBtn: {
    height: vs(40),
    borderRadius: vs(5),
    borderWidth: 2,
    justifyContent: "center",
    alignItems: "center",
  },

  btnGreen: {
    backgroundColor: "#41A450",
    borderColor: "#032B10",
  },

  btnRed: {
    backgroundColor: "#FF0000",
    borderColor: "#000000",
  },

  btnGrey: {
    backgroundColor: "#F7F7F7",
    borderColor: "#000000",
  },

  btnTextWhite: {
    fontFamily: "System",
    fontWeight: "600",
    fontSize: vs(14),
    color: "#FFFFFF",
    letterSpacing: -0.03 * vs(14),
  },

  btnTextBlack: {
    fontFamily: "System",
    fontWeight: "600",
    fontSize: vs(14),
    color: "#000000",
    letterSpacing: -0.03 * vs(14),
  },

  issueWrap: {
    flexDirection: "row",
    paddingHorizontal: hs(20),
    marginBottom: vs(10),
    gap: hs(10),
  },

  issueTag: {
    backgroundColor: "#F5F5F5",
    paddingVertical: vs(10),
    paddingHorizontal: hs(10),
    borderRadius: vs(10),
    borderWidth: hs(1.5),
    borderColor: "#000",
    alignItems: "center",
    justifyContent: "center",
    height: vs(38),
  },

  issueText: {
    fontFamily: "System",
    fontWeight: "500",
    fontSize: vs(14),
    color: "#000",
    letterSpacing: -0.03 * vs(14),
  },

  qrSection: {
    paddingHorizontal: hs(20),
    paddingBottom: vs(20),
    borderBottomWidth: vs(2),
    borderBottomColor: "#F7F7F7",
    marginBottom: vs(20),
  },

  qrBtn: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#000",
    height: vs(61),
    borderRadius: vs(8),
    justifyContent: "center",
    marginBottom: vs(15),
  },

  qrText: {
    marginLeft: hs(10),
    fontFamily: "System",
    fontWeight: "600",
    fontSize: vs(25),
    color: "#fff",
    letterSpacing: -0.03 * vs(25),
  },

  deviceItem: {
    paddingVertical: vs(5),
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#fff",
    marginHorizontal: hs(20),
    marginBottom: vs(10),
  },

  deviceInfo: {
    flex: 1,
    paddingLeft: hs(10),
  },

  deviceName: {
    fontFamily: "System",
    fontWeight: "600",
    fontSize: vs(20),
    color: "#000",
    letterSpacing: -0.03 * vs(20),
  },

  deviceType: {
    fontFamily: "System",
    fontSize: vs(14),
    fontWeight: "500",
    color: "#B7B7B7",
    letterSpacing: -0.03 * vs(14),
  },

  noDevicesText: {
    fontSize: vs(16),
    color: "#000",
    marginBottom: vs(20),
    fontWeight: "600",
    textAlign: "center",
  },

  notesHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: vs(15),
    paddingHorizontal: hs(20),
    marginBottom: vs(10),
  },

  sectionTitle: {
    fontFamily: "System",
    fontSize: vs(20),
    fontWeight: "700",
    color: "#B7B7B7",
    letterSpacing: -0.03 * vs(20),
  },

  notesTitleContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: hs(8),
  },

  writtenLabel: {
    fontSize: vs(12),
    color: "#22C55E",
    fontWeight: "600",
    backgroundColor: "#E5FCE4",
    paddingHorizontal: hs(8),
    paddingVertical: vs(2),
    borderRadius: vs(4),
  },

  viewFilesBtn: {
    borderWidth: 1,
    borderColor: "#000",
    paddingVertical: vs(8),
    paddingHorizontal: hs(12),
    borderRadius: vs(8),
    backgroundColor: "#fff",
  },

  viewFilesText: {
    fontSize: vs(12),
    fontWeight: "600",
    color: "#000",
  },

  notesContent: {
    backgroundColor: "#fff",
    paddingHorizontal: hs(20),
    marginTop: vs(8),
    paddingBottom: vs(40),
  },

  notesTextContent: {
    fontFamily: "System",
    fontSize: vs(15.7),
    fontWeight: "500",
    color: "#B7B7B7",
    letterSpacing: -0.03 * vs(15.7),
    lineHeight: vs(20),
  },
});
