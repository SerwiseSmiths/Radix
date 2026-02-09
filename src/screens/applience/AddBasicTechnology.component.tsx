import React, { useEffect } from "react";
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from "react-native";
import CounterInput from "../../components/conuterInput.component";
import { useAppliance } from "../../context/Applience.context";
import { useRoute } from "@react-navigation/native";

const BASIC_TECH = [
  "Spun Filter",
  "Sediment Filter",
  "Pre Carbon Filter",
  "Post Carbon Filter",
  "UV",
  "UF",
  "RO",
  "TDS Controller",
  "Alkaline Filter",
];

export default function AddBasicTech({ navigation }: any) {
  const { appliance, updateAppliance } = useAppliance();
  const route = useRoute<any>();
    const {complaintId} = route.params || {};
      useEffect(() => {console.log(complaintId);}, [complaintId]);
    

  const onChange = (label: string, value: number) => {
    updateAppliance({
      basicTech: { ...appliance.basicTech, [label]: Math.max(0, value) },
    });
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Add Basic Technology</Text>

      {BASIC_TECH.map(item => (
        <CounterInput
          key={item}
          label={item}
          value={appliance.basicTech[item] || 0}
          onChange={(v:any) => onChange(item, v)}
        />
      ))}

      <TouchableOpacity
        style={styles.mainBtn}
        onPress={() => navigation.navigate("AddAdditionalTech", {complaintId})}
      >
        <Text style={styles.mainBtnText}>Continue</Text>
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
    marginBottom: 30,
  },
  mainBtnText: { color: "#fff", textAlign: "center", fontSize: 16, fontWeight: "600" },
});
