import React, { useEffect, useState } from "react";
import { View, Text, TextInput, TouchableOpacity, StyleSheet } from "react-native";
import MapView, { Marker } from "react-native-maps";
import api from "../../config/api.config";
import { cachedApiGet } from "../../lib/apiCache";
import { StackScreenProps } from "@react-navigation/stack";
import { AddressStackParamList } from "../../navigator/type";
import BtnBlue from "../../components/BtnBlue.component";

type EditAddressScreenScreenProps = StackScreenProps<AddressStackParamList, "EditAddress">


const EditAddressScreen: React.FC<EditAddressScreenScreenProps> = ({navigation, route}) => {
  const { id } = route.params;

  const [type, setType] = useState("Home");
  const [coords, setCoords] = useState<{ latitude: number; longitude: number } | null>(null);
  const [form, setForm] = useState({
    house: "",
    street: "",
    city: "",
    pincode: "",
  });

  const fetchAddress = async () => {
    const res = await cachedApiGet<any>(`/address/${id}`);
    const data = res.data;

    setType(data.type);
    setCoords({
      latitude: data.latitude,
      longitude: data.longitude,
    });
    setForm({
      house: data.house,
      street: data.street,
      city: data.city,
      pincode: data.pincode,
    });
  };

  useEffect(() => {
    fetchAddress();
  }, []);

  if (!coords) return null;

  const handleUpdate = async () => {
    await api.put(`/address/${id}`, {
      ...form,
      type,
      latitude: coords.latitude,
      longitude: coords.longitude,
    });

    navigation.goBack();
  };

  const handleDelete = async () => {
    await api.delete(`/address/${id}`);
    navigation.goBack();
  };

  return (
    <View style={{ flex: 1 }}>
      <Text style={styles.title}>Edit Address</Text>

      {/* Address type tabs */}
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
          placeholder="House"
          style={styles.input}
          value={form.house}
          onChangeText={(t) => setForm({ ...form, house: t })}
        />
        <TextInput
          placeholder="Street"
          style={styles.input}
          value={form.street}
          onChangeText={(t) => setForm({ ...form, street: t })}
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
          value={form.pincode}
          onChangeText={(t) => setForm({ ...form, pincode: t })}
        />
      </View>

<View style={{marginRight:10, marginLeft:10}}>
  <BtnBlue onPress={handleUpdate} text="Save Address"/>
      <TouchableOpacity style={styles.deleteBtn} onPress={handleDelete}>
        <Text style={styles.deleteBtnText}>Delete Address</Text>
      </TouchableOpacity>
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
  deleteBtn: {
    backgroundColor: "#FF3B30",
    paddingVertical: 15,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 10,
  },
  blueBtnText: { color: "#fff", fontWeight: "700" },
  deleteBtnText: { color: "#fff",
    fontSize: 25,
    fontWeight: "600", },
});

export default EditAddressScreen;