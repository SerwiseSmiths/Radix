import { useNavigation } from "@react-navigation/native";
import React, { useEffect } from "react";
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

const ComplaintDetailsPopup = ({ complaint, onClose }: { complaint: any, onClose: () => {} }) => {
  if (!complaint) return null;
  type RootNav = StackNavigationProp<RootStackParamList>;
  const nav = useNavigation<RootNav>()

  useEffect(() => {
    console.log("Complaint Details:", complaint);
    console.log("Complaint Issues:", complaint.status);
  }, [complaint]);

  const handlePrimaryAction = async () => {
    // STATUS -1 (New / Unassigned)
    if (complaint.status === -1) {
      const hasDevice =

        Array.isArray(complaint.devices) &&
        complaint.devices.length > 0 &&
        complaint.devices[0]; // ensures not undefined

      if (hasDevice) {
        // 👉 Device already present → update stage / move forward
        try {
          // Update stage to ESTIMATION before navigating
          await ComplaintService.updateComplaintStage(complaint.id, "ESTIMATION");
          nav.navigate("Quote", {
            screen: "AddQuote",
            params: { complaintId: complaint.id },
          });
        } catch (error) {
          console.error("Failed to update stage:", error);
          Alert.alert("Error", "Failed to update complaint stage");
        }
      } else {
        // 👉 No device → go to appliance selection
        nav.navigate("Aplience", {
          screen: "AvailableApplience",
          params: { complaintId: complaint.id },
        });
      }
      return;
    }

    // STATUS 0 → Estimate
    if (complaint.status === 0) {
      nav.navigate("Quote", {
        screen: "AddQuote",
        params: { complaintId: complaint.id },
      });
      return;
    }

    // STATUS 4 → Payment (example)
    if (complaint.status === 4) {
      // nav.navigate("Payment", {
      //   complaintId: complaint.complaintId,
      // });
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
          <Text style={styles.compId}>#{complaint.id.slice(-6)}</Text>
          <Text style={styles.timeText}>
            Opened at – {complaint.openTime}
          </Text>

          {/* Customer Details */}
          <Text style={styles.sectionTitle}>Customer Details</Text>
          <View style={styles.card}>
            <View style={{ marginBottom: 10, width: '75%' }}>
              <Text style={styles.customerName}>{complaint.customer.name}</Text>
              <Text style={styles.address}>{complaint.customer.address}</Text>
            </View>

            <View style={[styles.rowBetween, { width: '25%' }]}>
              <TouchableOpacity style={[styles.actionBtn, { backgroundColor: "#00C853", marginBottom: 5, borderWidth: 1, borderColor: "#000" }]} onPress={() => Linking.openURL(`tel:${complaint.phoneNo}`)}>
                <Text style={[styles.actionText, { color: "#fff", }]}>Call Now</Text>
              </TouchableOpacity>

              <TouchableOpacity style={[styles.actionBtn, { backgroundColor: "#D50000", marginBottom: 5, borderWidth: 1, borderColor: "#000" }]}>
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
              <Text style={styles.issueText}>{complaint.raw.title}</Text>
            </View>
          </View>

          <StepHeader activeStep={complaint.status} />

          {/* QR Code */}
          <TouchableOpacity style={styles.qrBtn} onPress={handlePrimaryAction}>
            {/* <Icon name="qr-code" size={26} color="#000" /> */}
            <Text style={styles.qrText}>{complaint.status === 0 ? "Estimate" : complaint.status === 1 ? "View Items" : complaint.status === 2 ? "View Approved Items" : complaint.status === 4 ? "Pay" : "Scan QR Code"}</Text>
          </TouchableOpacity>

          {/* Device Details */}
          <Text style={styles.sectionTitle}>Device Details</Text>

          {/* {complaint.devices.map((d:any, idx:any) => (
            <View key={idx} style={styles.deviceItem}>
              <Text style={styles.deviceName}>{d}</Text>  
              <Icon name="chevron-down" size={18} color="#444" />
            </View>
          ))} */}

          <Text style={{ fontSize: 25, color: "#000", marginBottom: 10, fontWeight: "700", alignContent: "center", width: "100%" }}>No devices Found.</Text>

          {/* Notes */}
          <Text style={styles.sectionTitle}>Notes</Text>
          <TouchableOpacity style={styles.notesBtn}>
            <Text style={styles.notesText}>View Notes / Audio File</Text>
          </TouchableOpacity>

        </ScrollView>
      </View>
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
    backgroundColor: "#F5F5F5",
    marginBottom: 10,
    borderRadius: 10,
  },

  deviceName: {
    fontWeight: "600",
  },

  notesBtn: {
    backgroundColor: "#000",
    padding: 12,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 10,
  },

  notesText: {
    color: "#fff",
    fontWeight: "700",
  },
});
