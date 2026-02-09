import React, { useEffect } from "react";
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from "react-native";
import CounterInput from "../../components/conuterInput.component";
import { useAppliance } from "../../context/Applience.context";
import axios from "axios";
import { useNavigation, useRoute } from "@react-navigation/native";
import { RootStackParamList } from "../../navigator/type";
import { StackNavigationProp } from "@react-navigation/stack";

const ADD_TECH = ["Copper", "Magnesium", "Zinc", "Calcium", "Other"];

export default function AddAdditionalTech({ navigation }: any) {
  const { appliance, updateAppliance, resetAppliance } = useAppliance();
  const route = useRoute<any>();
    const {complaintId} = route.params || {};
      useEffect(() => {console.log(complaintId);}, [complaintId]);
    
  type RootNav = StackNavigationProp<RootStackParamList>;
            const nav = useNavigation<RootNav>()
  const submit = async () => {
    // try {
    //   await axios.post("https://your-api.com/add-appliance", appliance);
    //   resetAppliance();
    // //   alert("Saved");
    // } catch (e) {
    // //   alert("Error");
    // console.log(e);
    // }
    // nav.navigate("Main", { screen: "Complaints", params: {complaintId} });
    navigation.navigate("WorkHistory", {complaintId});
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Add Additional Technology</Text>

      {ADD_TECH.map(item => (
        <CounterInput
          key={item}
          label={item}
          value={appliance.additionalTech[item] || 0}
          onChange={(v:any) =>
            updateAppliance({
              additionalTech: {
                ...appliance.additionalTech,
                [item]: Math.max(0, v),
              },
            })
          }
        />
      ))}

      <TouchableOpacity style={styles.mainBtn} onPress={submit}>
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
    marginBottom: 40,
  },
  mainBtnText: { color: "#fff", textAlign: "center", fontSize: 16, fontWeight: "600" },
});
