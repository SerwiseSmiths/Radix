import { StackScreenProps } from "@react-navigation/stack";
import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  FlatList,
} from "react-native";
import { ApplienceStackParamList } from "../../navigator/type";
import api from "../../config/api.config";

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

  const getMyDevices = async () => {
    const res = await api.get("/me/devices");
    return res.data?.data?.devices || [];
  };

  useEffect(() => {
    console.log("params : ",route.params);
    console.log("Complaint ID:", complaintId);
    fetchDevices();
  }, []);

  const fetchDevices = async () => {
    try {
      console.log("params : ",route.params);
    console.log("Complaint ID:", complaintId);
      setLoading(true);
      const data = await getMyDevices();
      setDevices(data);
    } catch (err) {
      console.log("Fetch device error", err);
    } finally {
      setLoading(false);
    }
  };

  const renderItem = ({ item }: any) => (
    <TouchableOpacity
      style={styles.card}
      // onPress={() =>
      //   navigation.navigate("AddDevice", {
      //     complaintId,
      //     // deviceId: item._id,
      //   })

      // }
      onPress={() => {navigation.navigate("WorkHistory", {complaintId})}}

    >
      <Text style={styles.deviceName}>{item.name}</Text>
      <Text style={styles.deviceMeta}>
        Capacity: {item.description?.storageCapacity}L
      </Text>
      <Text style={styles.deviceMeta}>
        Location: {item.description?.location}
      </Text>
    </TouchableOpacity>
  );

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
        style={styles.continueBtn}
        onPress={() =>
          navigation.navigate("AddDevice", { complaintId })
        }
      >
        <Text style={styles.continueText}>Continue</Text>
      </TouchableOpacity>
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
    borderRadius: 10,
    padding: 15,
    marginBottom: 12,
  },
  deviceName: {
    fontSize: 16,
    fontWeight: "600",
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
  continueText: {
    color: "#fff",
    textAlign: "center",
    fontSize: 16,
  },
});