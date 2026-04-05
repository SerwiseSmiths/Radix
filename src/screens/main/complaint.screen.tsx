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
import { useRoute, useFocusEffect } from "@react-navigation/native";
import { useCallback } from "react";
import ComplaintService from "../../services/Complaint.service";
import SocketService from "../../services/Socket.service";
import CMSService from "../../services/CMS.service";
import { horizontalScale as hs, verticalScale as vs } from "../../utils/matrix.utils";

const filters = ["All", "Re-Open", "Open"];
/** Set to true to show Planned Map View button (temporarily hidden) */
const SHOW_PLAIN_MAP_BUTTON = false;

const ComplaintsScreen = () => {
  const [activeFilter, setActiveFilter] = useState("All");
  const [selectedComplaint, setSelectedComplaint] = useState(null);
  const [showPopup, setShowPopup] = useState(false);
  const [complaints, setComplaints] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  /** Strapi device type id -> type name (e.g. "1" -> "RO") */
  const [deviceTypeMap, setDeviceTypeMap] = useState<Record<string, string>>({});
  const deviceTypeMapRef = React.useRef<Record<string, string>>({});

  const route = useRoute<any>();

  // Silent background refresh — no loading spinner, just updates the list
  const silentRefresh = useCallback(async () => {
    try {
      const response = await ComplaintService.getProviderComplaints();
      const apiComplaints = response.data.complaints || [];
      setComplaints(apiComplaints.map((c: any) => mapComplaintToUI(c, deviceTypeMapRef.current)));
    } catch (err) {
      console.warn("Silent refresh failed:", err);
    }
  }, []);

  // Setup socket listeners
  useEffect(() => {
    const unsub1 = SocketService.on('complaint:stage_changed', () => silentRefresh());
    const unsub2 = SocketService.on('complaint:updated', () => silentRefresh());
    const unsub3 = SocketService.on('complaint:completed', () => silentRefresh());
    const unsub4 = SocketService.on('complaint:rejected', () => silentRefresh());
    const unsub5 = SocketService.on('complaint:quote_added', () => silentRefresh());
    const unsub6 = SocketService.on('complaint:payment_done', (data) => {
      Alert.alert("Payment Received", "Payment has been completed for a complaint!");
      silentRefresh();
    });
    const unsub7 = SocketService.on('complaint:created', () => silentRefresh());
    const unsub8 = SocketService.on('complaint:assigned', () => silentRefresh());
    const unsub9 = SocketService.on('complaint:provider_assigned', () => silentRefresh());

    return () => {
      unsub1();
      unsub2();
      unsub3();
      unsub4();
      unsub5();
      unsub6();
      unsub7();
      unsub8();
      unsub9();
    };
  }, [silentRefresh]);

  const mapComplaintToUI = (c: any, typeMap?: Record<string, string>) => {
    const dtMap = typeMap ?? deviceTypeMapRef.current;
    
    // Attempt to extract device type ID properly
    const typeIdToUse = String(c.deviceTypeId ?? c.deviceId?.deviceType ?? c.device?.deviceType);
    
    // We do NOT want to fallback to Device Name here. If the dtMap mapping is not yet ready, 
    // it will return undefined, so we fallback to a generic term instead of the distinct user-given name.
    const deviceTypeName = dtMap[typeIdToUse] ?? "Unknown Type";
    
    console.log("deviceType debug:", { 
      typeIdToUse, 
      deviceTypeName, 
      c_deviceTypeId: c.deviceTypeId, 
      c_deviceId_deviceType: c.deviceId?.deviceType,
      dtMap_keys: Object.keys(dtMap)
    });
    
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
        address: c.addressId
          ? `${c.addressId.house_no || ''}, ${c.addressId.society_name || ''}, ${c.addressId.city || ''} - ${c.addressId.pin_code || ''}`.replace(/^,\s*|,\s*$/g, '').replace(/,\s*,/g, ',')
          : 'Address not available',
      },

      devices: c.deviceId ? [c.deviceId.name] : [],

      device: c.deviceId
        ? { ...c.deviceId, type: deviceTypeName }
        : null,

      deviceType: c.deviceId || c.deviceTypeId
        ? [
            {
              name: deviceTypeName,
              color: "#0D67CE",
              border: "#91BAFF",
            },
          ]
        : [],

      stage: c.stage,
      status: getStatusFromStage(c.stage),
      parentId: c.parentId ?? null,

      raw: c, // keep full object if needed later
    };
  };


  const openComplaint = (item: any) => {
    setSelectedComplaint(item);
    setShowPopup(true);
  };

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        setLoading(true);
        setError(null);
        const [list, response] = await Promise.all([
          CMSService.getDeviceTypes().catch(() => []),
          ComplaintService.getProviderComplaints(),
        ]);
        if (cancelled) return;
        const map: Record<string, string> = {};
        list.forEach(({ id, documentId, type }: { id: number; documentId: string; type: string }) => {
          map[documentId || String(id)] = type;
        });
        setDeviceTypeMap(map);
        deviceTypeMapRef.current = map;
        
        const apiComplaints = response.data?.complaints ?? [];
        setComplaints(apiComplaints.map((c: any) => mapComplaintToUI(c, map)));
      } catch (err: any) {
        if (!cancelled) {
          setError(err?.message ?? "Failed to load complaints");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
  }, []);

  useFocusEffect(
    useCallback(() => {
      fetchComplaints();
    }, [])
  );

  useEffect(() => {
    if (route.params?.complaintId) {
      console.log("Navigated with complaintId:", route.params.complaintId);
      // Re-fetch so we get the latest stage from the backend, then reopen popup
      ComplaintService.getProviderComplaints().then((response) => {
        const apiComplaints = response.data?.complaints || [];
        console.log("apiComplaints", apiComplaints);
        const mapped = apiComplaints.map((c: any) => mapComplaintToUI(c));
        setComplaints(mapped);
        const found = mapped.find(
          (c: any) => c.complaintId === route.params.complaintId
        );
        if (found && found.stage !== "COMPLETED" && found.stage !== "REJECTED") {
          openComplaint(found);
        }
      }).catch((e) => {
        console.error("Failed to refresh complaints:", e);
      });
    }
  }, [route.params]);

  const fetchComplaints = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await ComplaintService.getProviderComplaints();
      const apiComplaints = response.data.complaints || [];
      setComplaints(apiComplaints.map((c: any) => mapComplaintToUI(c, deviceTypeMapRef.current)));
    } catch (err: any) {
      console.error("Failed to fetch complaints:", err);
      setError(err.message || "Failed to load complaints");
    } finally {
      setLoading(false);
    }
  };

  const getStatusFromStage = (stage: string) => {
    // Backend uses UPPERCASE stage names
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
      case "REJECTED":
        return 6;
      default:
        return -1;
    }
  };


  const filteredComplaints = complaints.filter((c) => {
    const isClosed = c.stage === "COMPLETED" || c.stage === "REJECTED";
    if (isClosed) return false; // Filter out closed and rejected complaints

    const hasParentComplaint = !!c.parentId;
    if (activeFilter === "All") return true;
    if (activeFilter === "Re-Open") return hasParentComplaint;
    if (activeFilter === "Open") return !hasParentComplaint;
    return true;
  });

  const mapComplaintToPopup = (c: any) => {
    const dtMap = deviceTypeMapRef.current;
    const typeIdToUse = String(c.deviceTypeId ?? c.deviceId?.deviceType ?? c.device?.deviceType);
    const deviceTypeName = dtMap[typeIdToUse] ?? "Unknown Type";
    
    return {
      id: c._id,
      phoneNo: c.user?.phoneNo,

      openTime: new Date(c.createdAt).toLocaleTimeString("en-IN", {
        hour: "2-digit",
        minute: "2-digit",
      }),

      customer: {
        name: `${c.user?.firstName} ${c.user?.lastName}`,
        address: c.addressId
          ? `${c.addressId.house_no || ''}, ${c.addressId.society_name || ''}, ${c.addressId.city || ''} - ${c.addressId.pin_code || ''}`.replace(/^,\s*|,\s*$/g, '').replace(/,\s*,/g, ',')
          : 'Address not available',
      },

      issues: [
        c.title, // you can replace with real issues later
      ],

      status: getStatusFromStage(c.stage),

      device: c.deviceId
        ? {
            ...c.deviceId,
            type: deviceTypeName,
          }
        : null,

      raw: c, // keep original object if needed later
    };
  };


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

      {/* Planned Map — temporarily hidden (set SHOW_PLAIN_MAP_BUTTON true to show), do not remove */}
      {SHOW_PLAIN_MAP_BUTTON && (
        <TouchableOpacity style={styles.mapBtn}>
          <Text style={styles.mapBtnText}>Planned Map View</Text>
        </TouchableOpacity>
      )}

      <ScrollView style={{ marginTop: 10 }}>
        {/* Date Section */}
        <Text style={styles.dateTitle}>Today</Text>

        {filteredComplaints.map((item) => (
          <TouchableOpacity
            key={item.complaintId ?? item.id}
            onPress={() => openComplaint(mapComplaintToPopup(item.raw ?? item))}
          >
            <View style={[
              styles.card, 
              item.stage === "COMPLETED" && { borderColor: "#41A450", borderLeftWidth: hs(6) },
              item.stage === "REJECTED" && { borderColor: "#FF0000", borderLeftWidth: hs(6) }
            ]}>
              <View style={styles.left}>
                <View style={{ flexDirection: "row", justifyContent: "flex-start" }}>
                  <Text style={[styles.complaintId, item.stage === "COMPLETED" && { color: "#41A450" }, item.stage === "REJECTED" && { color: "#FF0000" }]}>
                    #{item.id.slice(-6)}
                  </Text>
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
                <TouchableOpacity 
                  style={styles.iconBtn}
                  onPress={() => {
                    const address = item.customer?.address || 
                      (item.raw?.addressId ? 
                        `${item.raw.addressId.house_no || ''}, ${item.raw.addressId.society_name || ''}, ${item.raw.addressId.city || ''} - ${item.raw.addressId.pin_code || ''}`.replace(/^,\s*|,\s*$/g, '').replace(/,\s*,/g, ',') :
                        '');
                    if (address && address !== 'Address not available') {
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
