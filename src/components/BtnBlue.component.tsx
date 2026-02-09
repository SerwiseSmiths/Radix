import React from "react";
import { TouchableOpacity, Text, StyleSheet } from "react-native";

interface BtnBlackProps {
  text: string;
  onPress: () => void;
  disabled?: boolean;
}

const BtnBlue: React.FC<BtnBlackProps> = ({ text, onPress, disabled }) => {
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

export default BtnBlue;

const styles = StyleSheet.create({
  button: {
    backgroundColor: "#4C8CFF",
    paddingVertical: 15,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 30,
  },
  text: {
    color: "#fff",
    fontSize: 25,
    fontWeight: "600",
  },
});
