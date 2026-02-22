import React, { useState, useEffect, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  TextInput,
  Modal,
  Platform,
  PermissionsAndroid,
} from "react-native";
import { StackScreenProps } from "@react-navigation/stack";
import { ApplienceStackParamList } from "../../navigator/type";
import { Camera, CameraApi, CameraType } from "react-native-camera-kit";
import { useIsFocused } from "@react-navigation/native";
import ComplaintService from "../../services/Complaint.service";
import api from "../../config/api.config";
import Icon from "react-native-vector-icons/Ionicons";

type QRScanNav = StackScreenProps<ApplienceStackParamList, "QRScan">;

const QRScanScreen: React.FC<QRScanNav> = ({ navigation, route }) => {
  const { complaintId } = route.params || {};
  const [scanned, setScanned] = useState(false);
  const [manualToken, setManualToken] = useState("");
  const [showManualInput, setShowManualInput] = useState(false);
  const [loading, setLoading] = useState(false);
  const [complaintData, setComplaintData] = useState<any>(null);
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [successTime, setSuccessTime] = useState<string>("");
  const cameraRef = useRef<CameraApi | null>(null);
  const isFocused = useIsFocused();

  useEffect(() => {
    // Request camera permission
    requestCameraPermission();
    // Fetch complaint data to get token for DEV bypass
    if (complaintId) {
      fetchComplaintData();
    }
  }, [complaintId]);

  const requestCameraPermission = async () => {
    if (Platform.OS === "android") {
      try {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.CAMERA
        );
        setHasPermission(granted === PermissionsAndroid.RESULTS.GRANTED);
      } catch (err) {
        console.warn(err);
        setHasPermission(false);
      }
    } else {
      // iOS - permissions are handled automatically
      setHasPermission(true);
    }
  };

  const fetchComplaintData = async () => {
    try {
      const response = await api.get(`/complaint/${complaintId}`);
      const complaint = response.data?.data?.complaint;
      setComplaintData(complaint);
    } catch (error) {
      console.error("Failed to fetch complaint:", error);
    }
  };

  const handleQRCodeRead = async (event: any) => {
    if (scanned || loading) return;
    
    // Handle different event structures from camera-kit
    const token = event.nativeEvent?.codeStringValue || 
                  event.nativeEvent?.code || 
                  event.codeStringValue || 
                  event.code;
    
    if (token) {
      setScanned(true);
      await validateToken(token);
    }
  };

  const validateToken = async (token: string) => {
    if (!complaintId || !token) {
      Alert.alert("Error", "Missing complaint ID or token");
      return;
    }

    try {
      setLoading(true);
      await ComplaintService.validateEntryQr(complaintId, token);
      
      // Show success modal with timestamp
      const now = new Date();
      const timeString = now.toLocaleTimeString("en-US", {
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
      });
      setSuccessTime(timeString);
      setShowSuccessModal(true);
    } catch (error: any) {
      setScanned(false);
      const errorMessage =
        error?.response?.data?.message ||
        error?.message ||
        "Failed to validate QR code";
      Alert.alert("Validation Failed", errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleSuccessClose = () => {
    setShowSuccessModal(false);
    // Navigate to AvailableAppliance screen
    navigation.replace("AvailableApplience", { complaintId });
  };

  const handleManualSubmit = () => {
    if (!manualToken.trim()) {
      Alert.alert("Error", "Please enter a token");
      return;
    }
    validateToken(manualToken.trim());
  };

  const generateQRForTesting = async () => {
    try {
      const response = await api.post(`/complaint/${complaintId}/qr/generate`);
      const data = response.data?.data;
      
      if (data?.token) {
        // Refresh complaint data to get the new token
        await fetchComplaintData();
        return data.token;
      }
      throw new Error("Failed to generate QR");
    } catch (error: any) {
      console.error("Failed to generate QR:", error);
      const errorMessage =
        error?.response?.data?.message ||
        error?.message ||
        "Failed to generate QR code";
      throw new Error(errorMessage);
    }
  };

  const handleDevBypass = async () => {
    try {
      setLoading(true);
      
      // If no token exists, generate one first for testing
      if (!complaintData?.entryQrToken) {
        try {
          const token = await generateQRForTesting();
          if (token) {
            // Use the newly generated token
            await validateToken(token);
            return;
          }
        } catch (error: any) {
          Alert.alert(
            "Failed to Generate QR",
            error.message || "Could not generate QR code. Please try manual entry.",
            [
              { text: "Cancel", style: "cancel" },
              {
                text: "Use Manual Entry",
                onPress: () => {
                  setLoading(false);
                  setShowManualInput(true);
                },
              },
            ]
          );
          return;
        }
      } else {
        // Use existing token
        await validateToken(complaintData.entryQrToken);
      }
    } catch (error: any) {
      const errorMessage =
        error?.response?.data?.message ||
        error?.message ||
        "Failed to bypass QR validation";
      Alert.alert("Error", errorMessage);
    } finally {
      setLoading(false);
    }
  };

  // Permission check
  if (hasPermission === null) {
    return (
      <View style={styles.loaderContainer}>
        <ActivityIndicator size="large" color="#fff" />
        <Text style={styles.loaderText}>Requesting camera permission...</Text>
      </View>
    );
  }

  if (hasPermission === false) {
    return (
      <View style={styles.loaderContainer}>
        <Text style={styles.errorText}>
          Camera permission denied. Please enable it from settings.
        </Text>
        <TouchableOpacity
          style={styles.retryButton}
          onPress={requestCameraPermission}
        >
          <Text style={styles.retryButtonText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <Text style={styles.header}>QR CODE SCAN</Text>

      {/* Camera View */}
      {!showManualInput && (
        <View style={styles.cameraContainer}>
          {isFocused && (
            <Camera
              ref={cameraRef}
              style={StyleSheet.absoluteFill}
              cameraType={CameraType.Back}
              scanBarcode={true}
              onReadCode={handleQRCodeRead}
              showFrame={true}
              laserColor="red"
              frameColor="white"
              zoomMode="on"
              focusMode="on"
            />
          )}
          
          {/* Scanning Frame Overlay */}
          <View style={styles.frameOverlay} pointerEvents="none">
            {/* Top left corner */}
            <View style={[styles.corner, styles.topLeft]} />
            {/* Top right corner */}
            <View style={[styles.corner, styles.topRight]} />
            {/* Bottom left corner */}
            <View style={[styles.corner, styles.bottomLeft]} />
            {/* Bottom right corner */}
            <View style={[styles.corner, styles.bottomRight]} />
          </View>

          {/* Instructions at bottom */}
          <View style={styles.instructionsContainer}>
            <View style={styles.divider} />
            <Text style={styles.instructionTitle}>Scan QR code</Text>
            <Text style={styles.instructionSubtitle}>
              Keep the QR code in the frame in order to get ENTRANCE.
            </Text>
          </View>
        </View>
      )}

      {/* Manual Input Modal */}
      {showManualInput && (
        <View style={styles.manualInputContainer}>
          <Text style={styles.manualInputLabel}>Enter QR Token:</Text>
          <TextInput
            style={styles.manualInput}
            value={manualToken}
            onChangeText={setManualToken}
            placeholder="Paste token here"
            autoCapitalize="none"
            autoCorrect={false}
          />
          <TouchableOpacity
            style={styles.submitButton}
            onPress={handleManualSubmit}
            disabled={loading || !manualToken.trim()}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.submitButtonText}>Validate Token</Text>
            )}
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => setShowManualInput(false)}
          >
            <Text style={styles.backButtonText}>Back to Scanner</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Action Buttons */}
      <View style={styles.buttonContainer}>
        {!showManualInput && (
          <>
            <TouchableOpacity
              style={styles.manualButton}
              onPress={() => setShowManualInput(true)}
            >
              <Text style={styles.manualButtonText}>Enter Token Manually</Text>
            </TouchableOpacity>

            {/* DEV Bypass Button */}
            <TouchableOpacity
              style={styles.devButton}
              onPress={handleDevBypass}
            >
              <Text style={styles.devButtonText}>✓ Bypass QR (Test)</Text>
            </TouchableOpacity>
          </>
        )}
      </View>

      {loading && (
        <View style={styles.loadingOverlay}>
          <ActivityIndicator size="large" color="#fff" />
          <Text style={styles.loadingText}>Validating QR code...</Text>
        </View>
      )}

      {/* Success Modal */}
      <Modal
        visible={showSuccessModal}
        transparent
        animationType="fade"
        onRequestClose={handleSuccessClose}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.successCard}>
            {/* Green Checkmark Circle */}
            <View style={styles.checkmarkContainer}>
              <View style={styles.checkmarkCircle}>
                <Icon name="checkmark" size={60} color="#22C55E" />
              </View>
            </View>
            
            {/* Success Message */}
            <Text style={styles.successTitle}>Entrance Approved.</Text>
            <Text style={styles.successTime}>
              You got the entrance at {successTime}.
            </Text>

            {/* Close Button */}
            <TouchableOpacity
              style={styles.successButton}
              onPress={handleSuccessClose}
            >
              <Text style={styles.successButtonText}>Continue</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
};

export default QRScanScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#2C2C2C", // Dark grey background
  },
  header: {
    fontSize: 18,
    fontWeight: "600",
    color: "#fff",
    textAlign: "center",
    paddingTop: Platform.OS === "ios" ? 50 : 20,
    paddingBottom: 20,
  },
  loaderContainer: {
    flex: 1,
    backgroundColor: "#2C2C2C",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  loaderText: {
    color: "#fff",
    marginTop: 12,
    fontSize: 16,
  },
  errorText: {
    color: "#fff",
    fontSize: 16,
    textAlign: "center",
    marginBottom: 20,
  },
  retryButton: {
    backgroundColor: "#22C55E",
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
  },
  retryButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  cameraContainer: {
    flex: 1,
    backgroundColor: "#000",
    position: "relative",
  },
  frameOverlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: "center",
    alignItems: "center",
    display: "none",  
  },
  corner: {
    position: "absolute",
    width: 40,
    height: 40,
    borderColor: "#fff",
    borderWidth: 3,
  },
  topLeft: {
    top: "35%",
    left: "20%",
    borderRightWidth: 0,
    borderBottomWidth: 0,
  },
  topRight: {
    top: "35%",
    right: "20%",
    borderLeftWidth: 0,
    borderBottomWidth: 0,
  },
  bottomLeft: {
    bottom: "25%",
    left: "20%",
    borderRightWidth: 0,
    borderTopWidth: 0,
  },
  bottomRight: {
    bottom: "25%",
    right: "20%",
    borderLeftWidth: 0,
    borderTopWidth: 0,
  },
  instructionsContainer: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    padding: 20,
    backgroundColor: "transparent",
  },
  divider: {
    height: 1,
    backgroundColor: "#fff",
    marginBottom: 16,
  },
  instructionTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#fff",
    marginBottom: 8,
  },
  instructionSubtitle: {
    fontSize: 14,
    color: "#fff",
    opacity: 0.8,
  },
  manualInputContainer: {
    flex: 1,
    justifyContent: "center",
    padding: 20,
  },
  manualInputLabel: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 12,
  },
  manualInput: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    marginBottom: 20,
    backgroundColor: "#f9f9f9",
  },
  submitButton: {
    backgroundColor: "#000",
    padding: 16,
    borderRadius: 8,
    alignItems: "center",
    marginBottom: 12,
  },
  submitButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  backButton: {
    padding: 12,
    alignItems: "center",
  },
  backButtonText: {
    color: "#666",
    fontSize: 14,
  },
  buttonContainer: {
    gap: 12,
  },
  manualButton: {
    backgroundColor: "#f5f5f5",
    padding: 16,
    borderRadius: 8,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#ddd",
  },
  manualButtonText: {
    color: "#333",
    fontSize: 16,
    fontWeight: "600",
  },
  devButton: {
    backgroundColor: "#FFE082",
    padding: 12,
    borderRadius: 8,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#FFC107",
  },
  devButtonText: {
    color: "#333",
    fontSize: 14,
    fontWeight: "600",
  },
  loadingOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0, 0, 0, 0.7)",
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: "#fff",
  },
  // Success Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  successCard: {
    backgroundColor: "#fff",
    borderRadius: 20,
    padding: 32,
    alignItems: "center",
    width: "100%",
    maxWidth: 350,
  },
  checkmarkContainer: {
    marginBottom: 24,
  },
  checkmarkCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: "#22C55E",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 4,
    borderColor: "#22C55E",
  },
  successTitle: {
    fontSize: 22,
    fontWeight: "700",
    color: "#333",
    marginBottom: 12,
    textAlign: "center",
  },
  successTime: {
    fontSize: 14,
    color: "#666",
    marginBottom: 24,
    textAlign: "center",
  },
  successButton: {
    backgroundColor: "#000",
    paddingVertical: 14,
    paddingHorizontal: 40,
    borderRadius: 10,
    width: "100%",
  },
  successButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
    textAlign: "center",
  },
});

