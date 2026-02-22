import { useNavigation, useRoute, CommonActions } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";
import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Image,
  ActivityIndicator,
  Alert,
} from "react-native";
import { RootStackParamList } from "../../navigator/type";
import ComplaintService from "../../services/Complaint.service";
// import { Image } from "react-native/types_generated/index";

export default function ApplianceWorkHistoryScreen() {
  const route = useRoute<any>();
  const { complaintId } = route.params || {};
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    console.log(complaintId);
  }, [complaintId]);

  type RootNav = StackNavigationProp<RootStackParamList>;
  const nav = useNavigation<RootNav>();

  const handleContinue = async () => {
    if (!complaintId) {
      Alert.alert("Error", "Invalid complaint ID");
      return;
    }

    try {
      setLoading(true);
      // Update stage to ESTIMATION
      await ComplaintService.updateComplaintStage(complaintId, "ESTIMATION");
      // Reset stack to Main → Complaints. Back press goes to Home only.
      nav.dispatch(
        CommonActions.reset({
          index: 0,
          routes: [
            {
              name: "Main",
              state: {
                routes: [{ name: "Complaints", params: { complaintId } }],
              },
            },
          ],
        })
      );
    } catch (error: any) {
      console.error("Failed to update stage:", error);
      Alert.alert("Error", error.message || "Failed to update complaint stage");
    } finally {
      setLoading(false);
    }
  };

  const history = [
    {
      icon: require("../../assets/parshase.png"),
      title: "Appliance Purchased",
      date: "21 January 2025",
    },
    {
      icon: require("../../assets/added.png"),
      title: "Appliance Added",
      date: "21 January 2025",
    },
    {
      icon: require("../../assets/repair.png"),
      title: "Repair Done",
      date: "21 January 2025",
    },
  ];

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Appliance Work History</Text>

      <View style={{ marginTop: 25 }}>
        {history.map((item, i) => (
          <View key={i} style={styles.row}>
            {/* Left Side: Icon + Line */}
            <View style={styles.leftCol}>
              <View style={styles.iconBox}>
                <Image source={item.icon} style={styles.iconImg} />
                {/* <Text style={styles.icon}>{item.icon}</Text> */}
              </View>

              {i !== history.length - 1 && <View style={styles.line} />}
            </View>

            {/* Right Side */}
            <View style={styles.rightCol}>
              <Text style={styles.titleText}>{item.title}</Text>
              <Text style={styles.dateText}>On {item.date}</Text>
            </View>
          </View>
        ))}
      </View>

      {/* Bottom Button */}

      <TouchableOpacity
        style={[styles.button, loading && styles.buttonDisabled]}
        onPress={handleContinue}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="#fff" size="small" />
        ) : (
          <Text style={styles.buttonText}>Continue</Text>
        )}
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 22,
    paddingTop: 50,
    backgroundColor: "#fff",
  },

  title: {
    fontSize: 22,
    fontWeight: "700",
    marginTop: 10,
  },

  row: {
    flexDirection: "row",
    marginBottom: 28,
  },

  leftCol: {
    width: 45,
    alignItems: "center",
  },

  iconBox: {
    width: 32,
    height: 32,
    borderRadius: 6,
    // backgroundColor: "#000",
    justifyContent: "center",
    alignItems: "center",
  },

  iconImg: {
    width: 50,
    height: 50,
    resizeMode: "contain",
  },

  line: {
    width: 2,
    backgroundColor: "#000",
    flex: 1,
    marginTop: 2,
    paddingTop: 25
  },

  rightCol: {
    paddingLeft: 10,
    flex: 1,
  },

  titleText: {
    fontSize: 16,
    fontWeight: "600",
  },

  dateText: {
    fontSize: 14,
    color: "#777",
    marginTop: 2,
  },

  button: {
    backgroundColor: "#000",
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: "center",
    position: "absolute",
    bottom: 20,
    left: 22,
    right: 22,
  },

  buttonDisabled: {
    opacity: 0.6,
  },

  buttonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
});
