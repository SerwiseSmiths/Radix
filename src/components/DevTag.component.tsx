import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { IS_DEV } from "../config/env.config";

export function DevTag() {
  if (!IS_DEV) return null;

  return (
    <View style={styles.container} pointerEvents="none">
      <Text style={styles.text}>DEV</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    bottom: 12,
    right: 12,
    backgroundColor: "rgba(0,0,0,0.65)",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    zIndex: 9999,
  },
  text: {
    color: "#fff",
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 0.5,
  },
});
