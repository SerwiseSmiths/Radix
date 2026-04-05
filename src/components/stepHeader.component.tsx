import React from "react";
import { View, Text, StyleSheet } from "react-native";

type Props = {
  activeStep: number; // 0 = Entrance, 1 = Estimation, 2 = Approval, 3 = Payment
  isRejected?: boolean;
};

const steps = ["Entrance", "Estimation", "Approval", "Payment"];

export default function StepHeader({ activeStep, isRejected }: Props) {
  return (
    <View style={styles.container}>
      {steps.map((label, index) => {
        const active = index <= activeStep;
        const color = isRejected ? "#FF0000" : active ? "#33A852" : "#D3D3D3";
        const textColor = isRejected ? "#FF0000" : active ? "#33A852" : "#BEBEBE";

        return (
          <View key={label} style={styles.stepContainer}>
            {/* Line */}
            <View
              style={[
                styles.line,
                { backgroundColor: color },
              ]}
            />

            {/* Label */}
            <Text
              style={[
                styles.label,
                { color: textColor },
              ]}
            >
              {label}
            </Text>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 10,
    marginTop: 10,
  },

  stepContainer: {
    alignItems: "center",
    flex: 1,
  },

  line: {
    height: 6,
    width: "80%",
    borderRadius: 4,
  },

  label: {
    marginTop: 5,
    fontSize: 12,
    fontWeight: "500",
  },
});
