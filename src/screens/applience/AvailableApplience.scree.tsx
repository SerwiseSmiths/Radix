import { StackScreenProps } from "@react-navigation/stack";
import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  Alert,
  ActivityIndicator,
} from "react-native";
import { ApplienceStackParamList } from "../../navigator/type";
import api from "../../config/api.config";
import ComplaintService from "../../services/Complaint.service";
import Icon from "react-native-vector-icons/Ionicons";
import DeviceDescriptionSheet from "../../components/DeviceDescriptionSheet.component";

type ApplenceNav = StackScreenProps<
  ApplienceStackParamList,
  "AvailableApplience"
>;

const AvailableAppliance: React.FC<ApplenceNav> = ({
  navigation,
  route,
}) => {
  const { complaintId } = route.params || {};
  const [devices, setDevices] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedDeviceId, setSelectedDeviceId] = useState<string | null>(null);
  const [selectedDeviceProfile, setSelectedDeviceProfile] = useState<any>(null);
  const [sheetOpen, setSheetOpen] = useState(false);

  const getCustomerDevices = async (userId: string) => {
    const res = await api.get(`/device/user/${userId}`);
    return res.data?.data?.devices || [];
  };

  useEffect(() => {
    console.log("params : ", route.params);
    console.log("Complaint ID:", complaintId);
    fetchDevices();
  }, []);

  const fetchDevices = async () => {
    try {
      console.log("params : ", route.params);
      console.log("Complaint ID:", complaintId);
      setLoading(true);

      // Fetch complaint details to get the user ID (customer)
      const complaintRes = await api.get(`/complaint/${complaintId}`);
      const complaint = complaintRes.data?.data?.complaint;

      if (!complaint?.user) {
        Alert.alert("Error", "Could not find customer information");
        return;
      }

      // Extract user ID (handle both populated and non-populated)
      const userId = typeof complaint.user === 'object'
        ? complaint.user._id
        : complaint.user;

      // Fetch customer's devices
      const data = await getCustomerDevices(userId);
      setDevices(data);
    } catch (err) {
      console.log("Fetch device error", err);
      Alert.alert("Error", "Failed to fetch customer's devices");
    } finally {
      setLoading(false);
    }
  };

  const handleDeviceSelect = (device: any) => {
    // Toggle selection - if clicking same device, deselect it
    if (selectedDeviceId === device._id) {
      setSelectedDeviceId(null);
    } else {
      setSelectedDeviceId(device._id);
    }
  };

  const handleContinue = async () => {
    if (!selectedDeviceId) {
      Alert.alert("Error", "Please select a device to continue");
      return;
    }

    if (!complaintId) {
      Alert.alert("Error", "Invalid complaint ID");
      return;
    }

    try {
      setLoading(true);
      
      // Step 1: Associate device with complaint
      // This calls: PATCH /complaint/:id/device with { deviceId }
      // Backend updates complaint.deviceId field and emits socket event
      const addDeviceResponse = await ComplaintService.addDevice(complaintId, selectedDeviceId);
      console.log("Device added to complaint:", addDeviceResponse);
      
      // Step 2: Advance stage to ESTIMATION
      // This calls: PATCH /complaint/:id/stage with { stage: "ESTIMATION" }
      // Backend updates complaint.stage and emits stage change event
      await ComplaintService.updateComplaintStage(complaintId, "ESTIMATION");
      console.log("Complaint stage updated to ESTIMATION");
      
      // Step 3: Show success and navigate
      Alert.alert("Success", "Device added successfully!", [
        {
          text: "OK",
          onPress: () => {
            // Navigate to work history screen
            navigation.navigate("WorkHistory", { complaintId });
          },
        },
      ]);
    } catch (error: any) {
      console.error("Failed to add device:", error);
      const errorMessage =
        error?.response?.data?.message ||
        error?.message ||
        "Failed to add device to complaint";
      Alert.alert("Error", errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const renderItem = ({ item }: any) => {
    const isSelected = selectedDeviceId === item._id;

    return (
      <TouchableOpacity
        style={[styles.card, isSelected && styles.selectedCard]}
        onPress={() => handleDeviceSelect(item)}
      >
        <View style={styles.cardContent}>
          <View style={styles.deviceInfo}>
            <Text style={styles.deviceName}>{item.name}</Text>
            <Text style={styles.deviceMeta}>
              Capacity: {item.description?.storageCapacity}L
            </Text>
            <Text style={styles.deviceMeta}>
              Location: {item.description?.location}
            </Text>
          </View>
          
          <TouchableOpacity 
            style={styles.infoBtn}
            onPress={() => {
              setSelectedDeviceProfile(item);
              setSheetOpen(true);
            }}
          >
            <Icon name="information-circle-outline" size={24} color="#555" />
          </TouchableOpacity>

          {isSelected && (
            <Icon name="checkmark-circle" size={28} color="#007AFF" style={{marginLeft: 10}} />
          )}
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Available Appliance</Text>

      <FlatList
        data={devices}
        keyExtractor={(item) => item._id}
        renderItem={renderItem}
        refreshing={loading}
        onRefresh={fetchDevices}
        contentContainerStyle={{ paddingVertical: 20 }}
        ListEmptyComponent={
          !loading ? <Text>No devices found</Text> : null
        }
      />

      <TouchableOpacity
        style={styles.addButton}
        onPress={() =>
          navigation.navigate("AddDevice", { complaintId })
        }
      >
        <Text style={styles.addText}>+ Add another Device</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[
          styles.continueBtn,
          (!selectedDeviceId || loading) && styles.continueBtnDisabled,
        ]}
        onPress={handleContinue}
        disabled={!selectedDeviceId || loading}
      >
        {loading ? (
          <ActivityIndicator color="#fff" size="small" />
        ) : (
          <Text style={styles.continueText}>Continue</Text>
        )}
      </TouchableOpacity>

      {sheetOpen && selectedDeviceProfile && (
        <DeviceDescriptionSheet
          device={selectedDeviceProfile}
          onClose={() => {
            setSheetOpen(false);
            setSelectedDeviceProfile(null);
          }}
        />
      )}
    </View>
  );
};

export default AvailableAppliance;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: "#fff",
    // marginTop: 50,
  },
  title: {
    fontSize: 22,
    fontWeight: "600",
  },
  card: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 10,
    padding: 15,
    marginBottom: 12,
    backgroundColor: "#fff",
  },
  selectedCard: {
    borderColor: "#007AFF",
    borderWidth: 2,
    backgroundColor: "#F0F8FF",
  },
  cardContent: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  deviceInfo: {
    flex: 1,
  },
  deviceName: {
    fontSize: 16,
    fontWeight: "600",
  },
  infoBtn: {
    padding: 5,
  },
  deviceMeta: {
    fontSize: 13,
    color: "#555",
    marginTop: 4,
  },
  addButton: {
    marginVertical: 10,
    padding: 15,
    borderWidth: 1,
    borderRadius: 10,
    alignItems: "center",
  },
  addText: {
    fontSize: 16,
  },
  continueBtn: {
    backgroundColor: "#000",
    padding: 16,
    borderRadius: 10,
  },
  continueBtnDisabled: {
    backgroundColor: "#ccc",
    opacity: 0.5,
  },
  continueText: {
    color: "#fff",
    textAlign: "center",
    fontSize: 16,
  },
});