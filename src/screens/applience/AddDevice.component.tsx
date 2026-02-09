import React, { useEffect, useState } from "react";
import { View, Text, TextInput, TouchableOpacity, StyleSheet } from "react-native";
import { useAppliance } from "../../context/Applience.context";
import { useRoute } from "@react-navigation/native";

export default function AddDevice({ navigation }: any) {
  const { updateAppliance } = useAppliance();

  const [company, setCompany] = useState("");
  const [capacity, setCapacity] = useState(0);
  const route = useRoute<any>();
    const {complaintId} = route.params || {};

      useEffect(() => {console.log(complaintId);}, [complaintId]);
    

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Add Appliance</Text>

      {/* Company */}
      <Text style={styles.label}>Company</Text>
      <TextInput
        placeholder="Select Company"
        style={styles.input}
        value={company}
        onChangeText={setCompany}
      />

      {/* Tank Capacity */}
      <Text style={styles.label}>Water Tank Capacity</Text>

      <View style={styles.counterRow}>
        <TouchableOpacity
          onPress={() => setCapacity(Math.max(0, capacity - 1))}
          style={styles.counterBtn}
        >
          <Text style={styles.counterBtnText}>-</Text>
        </TouchableOpacity>

        <Text style={styles.counterValue}>{capacity}</Text>

        <TouchableOpacity
          onPress={() => setCapacity(capacity + 1)}
          style={styles.counterBtn}
        >
          <Text style={styles.counterBtnText}>+</Text>
        </TouchableOpacity>
      </View>

      {/* Continue */}
      <TouchableOpacity
        style={styles.mainBtn}
        onPress={() => {
          updateAppliance({ company, tankCapacity: capacity });
          navigation.navigate("AddBasicTech", {complaintId});
        }}
      >
        <Text style={styles.mainBtnText}>Continue</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff", padding: 20, marginTop: 50 },
  title: { fontSize: 22, fontWeight: "600", marginBottom: 20 },
  label: { fontSize: 15, marginBottom: 8, marginTop: 16 },
  input: {
    backgroundColor: "#F4F4F4",
    borderRadius: 12,
    padding: 15,
    borderWidth: 1,
    borderColor: "#E6E6E6",
    fontSize: 16,
  },

  counterRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 10,
    backgroundColor: "#F4F4F4",
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#E6E6E6",
  },
  counterBtn: {
    width: 32,
    height: 32,
    backgroundColor: "#fff",
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#E6E6E6",
    justifyContent: "center",
    alignItems: "center",
  },
  counterBtnText: { fontSize: 18, fontWeight: "600" },
  counterValue: { flex: 1, textAlign: "center", fontSize: 16, fontWeight: "600" },

  mainBtn: {
    backgroundColor: "#000",
    padding: 16,
    borderRadius: 12,
    marginTop: "auto",
  },
  mainBtnText: { textAlign: "center", color: "#fff", fontSize: 16, fontWeight: "600" },
});
