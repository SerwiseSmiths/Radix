import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";

export default function CounterInput({ label, value, onChange }: any) {
  return (
    <View style={styles.row}>
      <Text style={styles.label}>{label}</Text>

      <View style={styles.controls}>
        <TouchableOpacity onPress={() => onChange(value - 1)} style={styles.btn}>
          <Text>-</Text>
        </TouchableOpacity>

        <Text style={styles.val}>{value}</Text>

        <TouchableOpacity onPress={() => onChange(value + 1)} style={styles.btn}>
          <Text>+</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", justifyContent: "space-between", marginVertical: 10 },
  label: { fontSize: 16 },
  controls: { flexDirection: "row", alignItems: "center", gap: 10 },
  btn: { width: 28, height: 28, borderWidth: 1, borderRadius: 5, justifyContent: "center", alignItems: "center" },
  val: { width: 24, textAlign: "center" },
});
