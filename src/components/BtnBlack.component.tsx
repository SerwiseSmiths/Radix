import React from "react";
import { TouchableOpacity, Text, StyleSheet } from "react-native";

interface BtnBlackProps {
  text: string;
  onPress: () => void;
  disabled?: boolean;
}

const BtnBlack: React.FC<BtnBlackProps> = ({ text, onPress, disabled }) => {
  return (
    <TouchableOpacity
      style={[styles.button, { opacity: disabled ? 0.5 : 1 }]}
      onPress={onPress}
      disabled={disabled}
    >
      <Text style={styles.text}>{text}</Text>
    </TouchableOpacity>
  );
};

export default BtnBlack;

const styles = StyleSheet.create({
  button: {
    backgroundColor: "#000",
    paddingVertical: 15,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 10,
  },
  text: {
    color: "#fff",
    fontFamily: "DMSans-Medium",
    fontSize: 25,
    fontWeight: "700",
    letterSpacing: -0.75,        // -3% of 25px = -0.75
    textAlign: "center",
  },
});
