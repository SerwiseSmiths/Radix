import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from "react-native";
import CounterInput from "../../components/conuterInput.component";
import { useAppliance } from "../../context/Applience.context";
import { useNavigation, useRoute } from "@react-navigation/native";
import { RootStackParamList } from "../../navigator/type";
import { StackNavigationProp } from "@react-navigation/stack";
import api from "../../config/api.config";
import ComplaintService from "../../services/Complaint.service";

const ADD_TECH = ["Copper", "Magnesium", "Zinc", "Calcium", "Other"];

// Mapping from UI labels to API field names
const TECH_MAPPING: { [key: string]: string } = {
  "Spun Filter": "spun",
  "Sediment Filter": "sediment",
  "Pre Carbon Filter": "pre",
  "Post Carbon Filter": "post",
  "UV": "UV",
  "UF": "UF",
  "RO": "RO",
  "TDS Controller": "TDS",
  "Alkaline Filter": "Alkaline",
  "Copper": "CU",
  "Magnesium": "MG",
  "Zinc": "zn",
  "Calcium": "ca",
  "Other": "other",
};

export default function AddAdditionalTech({ navigation }: any) {
  const { appliance, updateAppliance, resetAppliance } = useAppliance();
  const route = useRoute<any>();
  const { complaintId } = route.params || {};
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    console.log(complaintId);
  }, [complaintId]);

  type RootNav = StackNavigationProp<RootStackParamList>;
  const nav = useNavigation<RootNav>();

  const submit = async () => {
    if (!complaintId) {
      Alert.alert("Error", "Invalid complaint ID");
      return;
    }

    try {
      setLoading(true);

      // Fetch complaint details to get user, address, and deviceType info
      const complaintResponse = await api.get(`/complaint/${complaintId}`);
      // The API returns { complaint: { ...data } }, so we need to access complaint.complaint
      const complaintData = complaintResponse.data.data.complaint || complaintResponse.data.data;

      console.log("Complaint data:", JSON.stringify(complaintData, null, 2));

      // Map basic tech from UI labels to API fields
      const basicTech: any = {};
      Object.keys(appliance.basicTech || {}).forEach((key) => {
        const apiKey = TECH_MAPPING[key] || key;
        basicTech[apiKey] = appliance.basicTech[key] || 0;
      });

      // Map additional tech from UI labels to API fields
      const additionalTech: any = {};
      Object.keys(appliance.additionalTech || {}).forEach((key) => {
        const apiKey = TECH_MAPPING[key] || key;
        additionalTech[apiKey] = appliance.additionalTech[key] || 0;
      });

      // Extract user ID - handle both object and string formats
      let userId: string;
      if (typeof complaintData.user === "string") {
        userId = complaintData.user;
      } else if (complaintData.user && complaintData.user._id) {
        userId = complaintData.user._id;
      } else {
        throw new Error("User ID not found in complaint data");
      }

      // Extract address ID - handle both object and string formats
      let addressId: string;
      if (complaintData.addressId) {
        // addressId could be object or string
        if (typeof complaintData.addressId === "string") {
          addressId = complaintData.addressId;
        } else if (complaintData.addressId._id) {
          addressId = complaintData.addressId._id;
        } else {
          throw new Error("Address ID format not recognized");
        }
      } else if (complaintData.address) {
        if (typeof complaintData.address === "string") {
          addressId = complaintData.address;
        } else if (complaintData.address._id) {
          addressId = complaintData.address._id;
        } else {
          throw new Error("Address ID not found in complaint data");
        }
      } else {
        throw new Error("Address not found in complaint data");
      }

      // Extract device type ID
      const deviceTypeId = complaintData.deviceTypeId || complaintData.deviceType;
      if (!deviceTypeId) {
        throw new Error("Device type not found in complaint data");
      }

      // Prepare device creation payload
      const devicePayload = {
        name: appliance.company || "New Device",
        deviceType: deviceTypeId,
        user: userId,
        address: addressId,
        description: {
          basic: basicTech,
          additional: additionalTech,
          age: 0, // Can be added to form later if needed
          storageCapacity: appliance.tankCapacity || 0,
          location: "Home", // Can be added to form later if needed
        },
      };

      console.log("Creating device with payload:", JSON.stringify(devicePayload, null, 2));

      // Create the device
      const deviceResponse = await api.post("/device", devicePayload);
      const newDevice = deviceResponse.data.data.device;

      console.log("Device created:", newDevice);

      // Add device to complaint
      await ComplaintService.addDevice(complaintId, newDevice._id);
      console.log("Device added to complaint");

      // Advance stage to ESTIMATION (important for flow consistency)
      await ComplaintService.updateComplaintStage(complaintId, "ESTIMATION");
      console.log("Complaint stage updated to ESTIMATION");

      // Reset appliance context
      resetAppliance();

      Alert.alert("Success", "Appliance added successfully!");

      // Navigate to WorkHistory
      navigation.navigate("WorkHistory", { complaintId });
    } catch (error: any) {
      console.error("Failed to create device:", error);
      console.error("Error response:", error.response?.data);
      Alert.alert(
        "Error",
        error.response?.data?.message || error.message || "Failed to create appliance"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Add Additional Technology</Text>

      {ADD_TECH.map((item) => (
        <CounterInput
          key={item}
          label={item}
          value={appliance.additionalTech[item] || 0}
          onChange={(v: any) =>
            updateAppliance({
              additionalTech: {
                ...appliance.additionalTech,
                [item]: Math.max(0, v),
              },
            })
          }
        />
      ))}

      <TouchableOpacity
        style={[styles.mainBtn, loading && styles.mainBtnDisabled]}
        onPress={submit}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="#fff" size="small" />
        ) : (
          <Text style={styles.mainBtnText}>Continue</Text>
        )}
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff", padding: 20, marginTop: 50 },
  title: { fontSize: 22, fontWeight: "600", marginBottom: 20 },

  mainBtn: {
    backgroundColor: "#000",
    padding: 16,
    borderRadius: 12,
    marginTop: 20,
    marginBottom: 40,
  },
  mainBtnDisabled: {
    opacity: 0.6,
  },
  mainBtnText: {
    color: "#fff",
    textAlign: "center",
    fontSize: 16,
    fontWeight: "600",
  },
});
