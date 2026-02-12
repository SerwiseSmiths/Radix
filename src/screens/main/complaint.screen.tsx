import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  Alert,
} from "react-native";
import ComplaintDetailsPopup from "../../components/compalintDetailsPopup";
import { Image } from "react-native";
import { Linking } from "react-native";
import { useRoute } from "@react-navigation/native";
import ComplaintService from "../../services/Complaint.service";
import SocketService from "../../services/Socket.service";

const filters = ["All", "Re-Open", "Open", "Closed"];

const ComplaintsScreen = () => {
  const [activeFilter, setActiveFilter] = useState("All");
  const [selectedComplaint, setSelectedComplaint] = useState(null);
  const [showPopup, setShowPopup] = useState(false);
  const [complaints, setComplaints] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const route = useRoute<any>();

  // Setup socket listeners
  useEffect(() => {
    SocketService.setOnComplaintCreated((data) => {
      console.log("New complaint assigned:", data);
      Alert.alert("New Complaint", "A new complaint has been assigned to you!");
      fetchComplaints(); // Refresh list
    });

    SocketService.setOnComplaintStageChanged((data) => {
      console.log("Complaint stage changed:", data);
      fetchComplaints(); // Refresh list
    });

    SocketService.setOnComplaintUpdated((data) => {
      console.log("Complaint updated:", data);
      fetchComplaints(); // Refresh list
    });

    SocketService.setOnPaymentDone((data) => {
      console.log("Payment received:", data);
      Alert.alert("Payment Received", "Payment has been completed for a complaint!");
      fetchComplaints(); // Refresh list
    });

    SocketService.setOnComplaintCompleted((data) => {
      console.log("Complaint completed:", data);
      fetchComplaints(); // Refresh list
    });

    return () => {
      // Clean up listeners
      SocketService.setOnComplaintCreated(() => { });
      SocketService.setOnComplaintStageChanged(() => { });
      SocketService.setOnComplaintUpdated(() => { });
      SocketService.setOnPaymentDone(() => { });
      SocketService.setOnComplaintCompleted(() => { });
    };
  }, []);

  const mapComplaintToUI = (c: any) => {
    return {
      id: `#${c._id}`, // short id for UI
      complaintId: c._id,        // real id
      phoneNo: c.user?.phoneNo,
      time: new Date(c.createdAt || Date.now()).toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),

      customer: {
        name: `${c.user?.firstName} ${c.user?.lastName}`,
        address: `${c.address?.house_no}, ${c.address?.society_name}, ${c.address?.city} - ${c.address?.pin_code}`,
      },

      devices: [c.device?.name],

      deviceType: [
        {
          name: c.device?.name || "Device",
          color: "#0D67CE",
          border: "#91BAFF",
        },
      ],

      stage: c.stage,
      status:
        c.stage === "Closed"
          ? 1
          : c.stage === "Open"
            ? 0
            : -1,

      raw: c, // keep full object if needed later
    };
  };


  const openComplaint = (item: any) => {
    setSelectedComplaint(item);
    setShowPopup(true);
  };

  useEffect(() => {
    fetchComplaints();
  }, []);

  useEffect(() => {
    if (route.params?.complaintId && complaints.length > 0) {
      console.log("Navigated with complaintId:", route.params.complaintId);
      const found = complaints.find(
        (c: any) => c.complaintId === route.params.complaintId
      );

      if (found) {
        found.status += 1;
        openComplaint(found);
      }
    }
  }, [route.params, complaints]);

  const fetchComplaints = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await ComplaintService.getProviderComplaints();

      console.log("Provider complaints response:", response);

      console.log("Provider complaints response:", response.data);

      const apiComplaints = response.data.complaints || [];
      console.log("Provider complaints response:", apiComplaints);
      const mapped = apiComplaints.map
        (mapComplaintToUI);
      setComplaints(mapped);
    } catch (err: any) {
      console.error("Failed to fetch complaints:", err);
      setError(err.message || "Failed to load complaints");
    } finally {
      setLoading(false);
    }
  };

  const getStatusFromStage = (stage: string) => {
    switch (stage) {
      case "Entrance":
        return -1;
      case "Inspection":
        return 0;
      case "Quote":
        return 1;
      case "Approved":
        return 2;
      case "Payment":
        return 4;
      default:
        return -1;
    }
  };


  const filteredComplaints = complaints.filter((c) => {
    if (activeFilter === "All") return true;
    if (activeFilter === "Open") return c.status === 0;
    if (activeFilter === "Closed") return c.status === 1;
    if (activeFilter === "Re-Open") return c.status === -1;
    return true;
  });

  const mapComplaintToPopup = (c: any) => ({
    id: c._id,
    phoneNo: c.user?.phoneNo,

    openTime: new Date(c.createdAt).toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
    }),

    customer: {
      name: `${c.user?.firstName} ${c.user?.lastName}`,
      address: `${c.address?.house_no}, ${c.address?.society_name}, ${c.address?.city} - ${c.address?.pin_code}`,
    },

    issues: [
      c.title, // you can replace with real issues later
    ],

    status: getStatusFromStage(c.stage),

    device: {
      name: c.device?.name,
      type: c.device?.deviceType,
    },

    raw: c, // keep original object if needed later
  });


  if (loading) {
    return (
      <View style={[styles.container, { justifyContent: "center", alignItems: "center" }]}>
        <ActivityIndicator size="large" color="#000" />
        <Text style={{ marginTop: 10 }}>Loading complaints...</Text>
      </View>
    );
  }

  if (error && complaints.length === 0) {
    return (
      <View style={[styles.container, { justifyContent: "center", alignItems: "center" }]}>
        <Text style={{ color: "red", marginBottom: 10 }}>Error: {error}</Text>
        <TouchableOpacity onPress={fetchComplaints} style={{ padding: 10, backgroundColor: "#000", borderRadius: 8 }}>
          <Text style={{ color: "#fff" }}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>


      {/* Header */}
      <Text style={styles.heading}>Complaints</Text>

      {/* Filter Tabs */}
      <View style={styles.filterRow}>
        {filters.map((f) => (
          <TouchableOpacity
            key={f}
            onPress={() => setActiveFilter(f)}
            style={[
              styles.filterBtn,
              activeFilter === f && styles.filterActive,
            ]}
          >
            <Text
              style={[
                styles.filterText,
                activeFilter === f && styles.filterActiveText,
              ]}
            >
              {f}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Planned Map */}
      <TouchableOpacity style={styles.mapBtn}>
        <Text style={styles.mapBtnText}>Planned Map View</Text>
      </TouchableOpacity>

      <ScrollView style={{ marginTop: 10 }}>
        {/* Date Section */}
        <Text style={styles.dateTitle}>Today</Text>

        {filteredComplaints.map((item, idx) => (
          <TouchableOpacity onPress={() => openComplaint(mapComplaintToPopup(item.raw ?? item))} >
            <View key={idx} style={styles.card} >
              <View style={styles.left}>
                <View style={{ flexDirection: "row", justifyContent: "flex-start" }}>
                  <Text style={styles.complaintId}>#{item.id.slice(-6)}</Text>
                  <Text style={styles.time}>{item.time}</Text>
                </View>

                {/* Devices */}
                <View style={{ width: 250, marginTop: 10 }}>
                  {item.deviceType.map((d: any, i: any) => (
                    <View
                      key={i}
                      style={[styles.deviceBadge]}
                    >
                      <Text style={[styles.deviceText, { backgroundColor: d.color, borderColor: d.border, borderWidth: 2 }]}>{d.name}</Text>
                      <View style={[styles.deviceCount, , { backgroundColor: d.color, borderColor: d.border, borderWidth: 2 }]}>
                        <Text style={{ color: "#fff", fontWeight: "bold" }}>
                          {i + 1}
                        </Text>
                      </View>
                    </View>
                  ))}
                </View>
              </View>

              {/* Actions */}
              <View style={styles.actions}>
                <TouchableOpacity style={[styles.iconBtn, { padding: 0, marginRight: 30 }]} onPress={() => Linking.openURL(`tel:${item.phoneNo}`)}>
                  <Image source={require('../../assets/callNow.png')} />
                  {/* <Icon name="call" size={20} color="#000" /> */}
                </TouchableOpacity>
                <TouchableOpacity style={styles.iconBtn}>
                  <Image source={require('../../assets/location.png')} />
                  {/* <Icon name="location" size={20} color="#000" /> */}
                </TouchableOpacity>
              </View>

              {/* Right arrow */}
              {/* <Icon name="chevron-forward" size={25} color="#000" /> */}
            </View>
          </TouchableOpacity>
        ))}

        {/* <Text style={styles.dateTitle}>09 October 2025</Text> */}
      </ScrollView>
      {showPopup && (
        <ComplaintDetailsPopup
          complaint={selectedComplaint}
          onClose={async () => setShowPopup(false)}
        />
      )}
    </View>
  );
};

export default ComplaintsScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 18,
    backgroundColor: "#fff",
    // marginTop: 40,
  },

  heading: {
    fontSize: 22,
    fontWeight: "700",
    marginBottom: 10,
  },

  filterRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 15,
  },

  filterBtn: {
    borderWidth: 1,
    borderColor: "#ccc",
    paddingVertical: 6,
    paddingHorizontal: 15,
    borderRadius: 20,
  },

  filterActive: {
    backgroundColor: "#000",
    borderColor: "#000",
  },

  filterText: {
    color: "#333",
    fontWeight: "600",
  },
  filterActiveText: {
    color: "#fff",
  },

  mapBtn: {
    backgroundColor: "#000",
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: "center",
  },
  mapBtnText: {
    color: "#fff",
    fontSize: 15,
    fontWeight: "600",
  },

  dateTitle: {
    marginTop: 20,
    marginBottom: 10,
    fontWeight: "700",
    fontSize: 14,
    color: "#444",
  },

  card: {
    flexDirection: "row",
    alignItems: "center",
    padding: 15,
    backgroundColor: "#f6f6f6",
    borderRadius: 12,
    marginBottom: 12,
  },

  left: { flex: 1 },

  complaintId: {
    fontWeight: "700",
    marginRight: 15,
  },
  time: {
    color: "#777",
    fontSize: 12,
  },

  deviceBadge: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 5,
    paddingHorizontal: 10,
    borderRadius: 8,
    marginRight: 8,
    width: '100%'
  },

  deviceText: {
    color: "#fff",
    fontWeight: "700",
    marginRight: 6,
    padding: 10,
    borderRadius: 6,
    width: '65%'
  },

  deviceCount: {
    borderRadius: 6,
    // backgroundColor: "rgba(0,0,0,0.25)",
    justifyContent: "center",
    alignItems: "center",
    padding: 10,
  },

  actions: {
    marginRight: 10,
    alignItems: "center",
    // justifyContent: "center",
    gap: 8,
    flexDirection: "row",
    justifyContent: "space-between",
    // borderBlockColor: "red",
    // borderWidth: 1,
  },

  iconBtn: {
    width: 36,
    height: 36,
    backgroundColor: "#fff",
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#ddd",
  },
});
