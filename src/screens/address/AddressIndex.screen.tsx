import React, { useEffect, useState } from "react";
import { View, Text, TouchableOpacity, StyleSheet, ScrollView, Image } from "react-native";
import api from "../../config/api.config";
import { cachedApiGet } from "../../lib/apiCache";
import AddressCard from "../../components/addressCard.component";
import { StackNavigationProp, StackScreenProps } from "@react-navigation/stack";
import { AddressStackParamList, RootStackParamList } from "../../navigator/type";
import { Address } from "react-native-maps";
import BtnBlue from "../../components/BtnBlue.component";
import BtnBlack from "../../components/BtnBlack.component";
import { useNavigation } from "@react-navigation/native";

type AddressIndexScreenProps = StackScreenProps<AddressStackParamList, "AddressIndex">

const  AddressIndexScreen : React.FC<AddressIndexScreenProps> = ({navigation}) =>{
  const [addresses, setAddresses] = useState([]);
  type RootNav = StackNavigationProp<RootStackParamList>;
          const nav = useNavigation<RootNav>()

  const fetchAddresses = async () => {
    try {
      const res = await cachedApiGet<any>("/address");
      console.log(res.data);
      setAddresses(res.data.addresses || []);
    } catch (e) {
      console.log("Fetch address error", e);
    }
  };

  useEffect(() => {
    fetchAddresses();
  }, []);

  // -----------------------------------------
  // CASE 1: No Address Found
  // -----------------------------------------
  if (addresses.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.title}>Address</Text>

        <Image
          source={require("../../assets/no-address.png")}
          style={{ width: 200, height: 200 }}
        />

        <Text style={styles.noAddressText}>No Address found</Text>

        <TouchableOpacity
          style={styles.blueBtn}
          onPress={() => navigation.navigate("AddAddress")}
        >
          <Text style={styles.blueBtnText}>Add Address</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.blackBtn} onPress={() => {nav.navigate("Main", { screen: "Home"})}}>
          <Text style={styles.blackBtnText}>Continue</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // -----------------------------------------
  // CASE 2: Show Saved Addresses
  // -----------------------------------------
  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Address</Text>

      {addresses.map((item:any) => (
        <AddressCard
          key={item._id}
          item={item}
          onPress={() => navigation.navigate("EditAddress", { id: item._id })}
        />
      ))}

      <BtnBlue 
      text="Add Address"
      onPress={() => navigation.navigate("AddAddress")}
      />

      <BtnBlack 
      text="Continue"
      onPress={() => {nav.navigate("Main", { screen: "Home"})}}
      />

    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16 },
  emptyContainer: {
    flex: 1,
    padding: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  title: { fontSize: 38, fontWeight: "700", marginBottom: 50, marginTop:50 },
  noAddressText: { marginTop: 10, color: "#777" },

  blueBtn: {
    backgroundColor: "#4C8CFF",
    padding: 14,
    borderRadius: 8,
    width: "100%",
    marginTop: 20,
    alignItems: "center",
  },
  blueBtnText: { color: "#fff", fontSize: 16, fontWeight: "600" },

  blackBtn: {
    backgroundColor: "#000",
    padding: 14,
    borderRadius: 8,
    width: "100%",
    marginTop: 10,
    alignItems: "center",
  },
  blackBtnText: { color: "#fff", fontSize: 16, fontWeight: "600" },
});

export default  AddressIndexScreen
