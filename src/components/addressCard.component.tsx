import React, { useEffect } from "react";
import { View, Text, TouchableOpacity, Image, StyleSheet } from "react-native";

export default function AddressCard({ item, onPress }:{item:any, onPress:any}) {
useEffect(() => {console.log(item)});

  return (
    <TouchableOpacity style={styles.card} onPress={onPress}>
      <View style={{ flex: 1 }}>
        <Text style={styles.type}>{item.title}</Text>
        <Text style={styles.address}>{item.house_no},{item.society_name},{}</Text>
        <Text style={styles.phone}>+91 {item.user.phoneNo}</Text>
      </View>

      <Image
        source={{ uri: item.mapImage }}
        style={styles.mapImage}
      />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#FFF",
    padding: 12,
    borderRadius: 12,
    flexDirection: "row",
    marginVertical: 8,
    elevation: 2,
  },
  type: { fontWeight: "600", fontSize: 15, color:"#000" },
  address: { color: "#666", marginTop: 3 },
  phone: { marginTop: 3 },
  mapImage: { width: 60, height: 60, borderRadius: 10, marginLeft: 10 },
});
