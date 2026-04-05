import React from "react";
import { View, Text, Image, StyleSheet } from "react-native";
import { getLogoSource } from "../../config/env.config";

export default function InvitesOnlyScreen() {
  return (
    <View style={styles.container}>
      {/* Logo */}
      <Image
        source={getLogoSource()}
        style={styles.logo}
        resizeMode="contain"
      />

      {/* Title */}
      <Text style={styles.title}>Sorry! Invites Only.</Text>

      {/* Subtitle */}
      <Text style={styles.subtitle}>You are not Registered{"\n"}with us.</Text>

      {/* Contact Info */}
      <View style={styles.contactBox}>
        <Text style={styles.contactLabel}>Please Contact on</Text>
        <Text style={styles.contactNumber}>+91 98241 57811</Text>
      </View>
    </View>
  );
}

// ----------------------- Styles ---------------------------

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 20,
  },
  logo: {
    width: 110,
    height: 110,
    marginBottom: 40,
  },
  title: {
    fontSize: 35,
    fontWeight: "800",
    color: "#333",
    marginBottom: 6,
    fontFamily: "DMSans-Medium",
    letterSpacing: -0.75,  
  },
  subtitle: {
    fontSize: 28,
    color: "#B0B0B0",
    textAlign: "center",
    lineHeight: 22,
    marginBottom: 30,
    fontFamily: "DMSans-SemiBold",
    letterSpacing: -0.35,
    fontWeight: 700  
  },
  contactBox: {
    alignItems: "center",
    marginTop: 10,
  },
  contactLabel: {
    fontSize: 21,
    color: "#333",
    marginBottom: 3,
    fontFamily: "DMSans-Medium",
    letterSpacing: -0.75,
    fontWeight: 700  
  },
  contactNumber: {
    fontSize: 21,
    color: "#000",
    fontFamily: "DMSans-Medium",
    letterSpacing: -0.75, 
    fontWeight: 700  

  },
});
