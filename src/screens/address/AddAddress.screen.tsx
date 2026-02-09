import React, { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, StyleSheet } from "react-native";
import MapView, { Marker } from "react-native-maps";
import api from "../../config/api.config";
import { StackScreenProps } from "@react-navigation/stack";
import { AddressStackParamList } from "../../navigator/type";
import BtnBlue from "../../components/BtnBlue.component";

type AddAddressScreenProps = StackScreenProps<AddressStackParamList, "AddAddress">


const AddAddressScreen  : React.FC<AddAddressScreenProps>= ({navigation}) => {

  const [type, setType] = useState("Home");
  const [coords, setCoords] = useState({
    latitude: 19.076,
    longitude: 72.8777,
  });

  const [form, setForm] = useState({
    house_no: "",
    society_name: "",
    city: "",
    pin_code: "",
  });

  const handleSave = async () => {
    let res
    try {
      res = await api.post("/address", {
        ...form,
        title: type,
        latitude: coords.latitude.toString(),
        longitude: coords.longitude.toString(),
      });

      console.log(res)

      navigation.goBack();
    } catch (e) {
      console.log(res)
      console.log("Save error", e);
    }
  };

  return (
    <View style={{ flex: 1 }}>
      <Text style={styles.title}>Add Address</Text>

      {/* Tabs */}
      <View style={styles.tabs}>
        {["Home", "Office", "Other"].map((v) => (
          <TouchableOpacity
            key={v}
            style={[styles.tab, type === v && styles.activeTab]}
            onPress={() => setType(v)}
          >
            <Text style={styles.tabText}>{v}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Map */}
      {/* <MapView
        style={{ flex: 1 }}
        region={{
          latitude: coords.latitude,
          longitude: coords.longitude,
          latitudeDelta: 0.01,
          longitudeDelta: 0.01,
        }}
        onPress={(e) => setCoords(e.nativeEvent.coordinate)}
      >
        <Marker coordinate={coords} />
      </MapView> */}

      {/* Form */}
      <View style={styles.form}>
        <TextInput
          placeholder="House No / Flat No"
          style={styles.input}
          value={form.house_no}
          onChangeText={(t) => setForm({ ...form, house_no: t })}
        />
        <TextInput
          placeholder="Street / Locality"
          style={styles.input}
          value={form.society_name}
          onChangeText={(t) => setForm({ ...form, society_name: t })}
        />
        <TextInput
          placeholder="City"
          style={styles.input}
          value={form.city}
          onChangeText={(t) => setForm({ ...form, city: t })}
        />
        <TextInput
          placeholder="Pincode"
          style={styles.input}
          keyboardType="number-pad"
          value={form.pin_code}
          onChangeText={(t) => setForm({ ...form, pin_code: t })}
        />
      </View>


        <View style={{marginRight:10, marginLeft:10}}>
      <BtnBlue onPress={handleSave} text="Save Address" />
      </View>


    </View>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 38, fontWeight: "700", padding: 16, marginBottom: 5, marginTop:50 },
  tabs: { flexDirection: "row", paddingHorizontal: 16, marginBottom: 10 },
  tab: {
    paddingVertical: 6,
    paddingHorizontal: 16,
    borderRadius: 20,
    backgroundColor: "#EDEDED",
    marginRight: 10,
  },
  activeTab: { backgroundColor: "#4C8CFF" },
  tabText: { color: "#000" },

  form: { padding: 16 },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    padding: 12,
    borderRadius: 8,
    marginTop: 10,
  },

  blueBtn: {
    backgroundColor: "#4C8CFF",
    padding: 16,
    alignItems: "center",
  },
  blueBtnText: { color: "#fff", fontWeight: "700" },
});

export default AddAddressScreen