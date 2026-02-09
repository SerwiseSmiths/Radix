import React, { useRef, useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
} from "react-native";

interface Props {
  route: any;
  navigation: any;
}

const OtpScreen: React.FC<Props> = ({ route, navigation }) => {
  const { confirmation, phone } = route.params;

  const inputs = useRef<Array<TextInput | null>>([]);
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [timer, setTimer] = useState(30);

  useEffect(() => {
    const t = setInterval(() => {
      setTimer((sec) => (sec > 0 ? sec - 1 : 0));
    }, 1000);

    return () => clearInterval(t);
  }, []);

  const handleChange = (text: string, index: number) => {
    if (/^[0-9]$/.test(text)) {
      const updated = [...otp];
      updated[index] = text;
      setOtp(updated);

      // Move to next box
      if (index < 5) inputs.current[index + 1]?.focus();
    }
  };

  const handleBackspace = (text: string, index: number) => {
    if (text === "") {
      if (index > 0) inputs.current[index - 1]?.focus();
    }
  };

  const verifyOtp = async () => {
    const code = otp.join("");

    if (code.length !== 6) return;

    try {
      const result = await confirmation.confirm(code);
      console.log("Success:", result.user);
      // navigation.replace("Home");
    } catch (e) {
      console.log("Invalid code", e);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <Text style={styles.title}>OTP</Text>

      <Text style={styles.subTitle}>Enter OTP to Proceed</Text>

      <Text style={styles.message}>
        We’ve sent a One-Time Password (OTP) to{" "}
        <Text style={{ fontWeight: "bold" }}>+91 {phone}</Text>.
      </Text>

      {/* OTP BOXES */}
      <View style={styles.otpContainer}>
        {otp.map((digit, index) => (
          <TextInput
            key={index}
            ref={(ref) => {
  inputs.current[index] = ref;
}}
            style={styles.inputBox}
            keyboardType="numeric"
            maxLength={1}
            value={digit}
            onChangeText={(t) => handleChange(t, index)}
            onKeyPress={({ nativeEvent }) => {
              if (nativeEvent.key === "Backspace") {
                handleBackspace(digit, index);
              }
            }}
          />
        ))}
      </View>

      {/* TIMER */}
      <TouchableOpacity disabled={timer > 0}>
        <Text style={styles.timerText}>
          {timer > 0
            ? `Get new code (${timer} seconds)`
            : "Get new code"}
        </Text>
      </TouchableOpacity>

      {/* BUTTON */}
      <TouchableOpacity style={styles.button} onPress={verifyOtp}>
        <Text style={styles.buttonText}>Continue</Text>
      </TouchableOpacity>
    </KeyboardAvoidingView>
  );
};

export default OtpScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
    backgroundColor: "#fff",
  },

  title: {
    fontSize: 32,
    fontWeight: "800",
    marginTop: 20,
  },

  subTitle: {
    marginTop: 20,
    fontSize: 20,
    fontWeight: "700",
  },

  message: {
    marginTop: 6,
    fontSize: 15,
    color: "#444",
    width: "85%",
  },

  otpContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 30,
    marginBottom: 20,
  },

  inputBox: {
    width: 48,
    height: 55,
    borderWidth: 1,
    borderRadius: 10,
    borderColor: "#ddd",
    textAlign: "center",
    fontSize: 22,
    fontWeight: "700",
    backgroundColor: "#f6f6f6",
  },

  timerText: {
    color: "#3B82F6",
    fontSize: 15,
    marginBottom: 30,
  },

  button: {
    backgroundColor: "black",
    paddingVertical: 16,
    borderRadius: 8,
    marginTop: 10,
  },

  buttonText: {
    textAlign: "center",
    color: "white",
    fontSize: 17,
    fontWeight: "700",
  },
});
