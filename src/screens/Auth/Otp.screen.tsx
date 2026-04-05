import React, { useRef, useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  ActivityIndicator,
} from "react-native";
import api from "../../config/api.config";
import { useAuth } from "../../context/Auth.context";

interface Props {
  route: any;
  navigation: any;
}

const OtpScreen: React.FC<Props> = ({ route, navigation }) => {
  const { login } = useAuth();
  const { phone } = route.params;

  const inputs = useRef<Array<TextInput | null>>([]);
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [timer, setTimer] = useState(30);
  const [verifying, setVerifying] = useState(false);
  const [resending, setResending] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    const t = setInterval(() => {
      setTimer((sec) => (sec > 0 ? sec - 1 : 0));
    }, 1000);

    return () => clearInterval(t);
  }, []);

  const handleChange = (text: string, index: number) => {
    const digitsOnly = text.replace(/\D/g, "");
    if (digitsOnly.length === 0) {
      // Backspace or clear this box only
      const updated = [...otp];
      updated[index] = "";
      setOtp(updated);
      if (index > 0) inputs.current[index - 1]?.focus();
      return;
    }
    if (digitsOnly.length > 1) {
      // Paste or auto-fill: fill from this index, don't erase other boxes
      const chars = digitsOnly.slice(0, 6).split("");
      const updated = [...otp];
      chars.forEach((char, i) => {
        const pos = index + i;
        if (pos < 6) updated[pos] = char;
      });
      setOtp(updated);
      const nextIndex = Math.min(index + chars.length, 5);
      inputs.current[nextIndex]?.focus();
      return;
    }
    // Single digit
    const updated = [...otp];
    updated[index] = digitsOnly;
    setOtp(updated);
    if (index < 5) inputs.current[index + 1]?.focus();
  };

  const handleBackspace = (text: string, index: number) => {
    if (text === "") {
      const updated = [...otp];
      updated[index] = "";
      setOtp(updated);
      if (index > 0) inputs.current[index - 1]?.focus();
    }
  };

  const resendOtp = async () => {
    if (timer > 0 || resending) return;

    try {
      setResending(true);
      setErrorMsg("");

      const res = await api.post("/auth/otp/generate", {
        phoneNo: phone,
      });

      if (res.status === 200) {
        setTimer(30);
        setOtp(["", "", "", "", "", ""]);
      } else {
        setErrorMsg("Failed to resend OTP. Please try again");
      }
    } catch (e: any) {
      console.error("OTP resend error:", e?.response?.data || e?.message);
      setErrorMsg("Failed to resend OTP. Please try again");
    } finally {
      setResending(false);
    }
  };

  const verifyOtp = async () => {
    const code = otp.join("");

    if (code.length !== 6) {
      setErrorMsg("Please enter complete OTP");
      return;
    }

    try {
      setVerifying(true);
      setErrorMsg("");

      const res = await api.post("/auth/otp/verify", {
        phoneNo: phone,
        otp: code,
        userType: "provider",
        flow: "login",
      });

      console.log(res.status);

      if (res.status === 200) {
        const { tokens, user } = res.data.data;
        if (tokens?.accessToken && tokens?.refreshToken) {
          await login(
            { accessToken: tokens.accessToken, refreshToken: tokens.refreshToken },
            user
          );

          console.log("[OTP Screen : 132] user: ", user);

          if (user?.profileImage) {
            navigation.reset({ index: 0, routes: [{ name: "Main" }] });
          } else {
            navigation.reset({ index: 0, routes: [{ name: "ProfileSetup" }] });
          }
          return;
        }
      }

      setErrorMsg("Verification failed. Please try again");
    } catch (e: any) {
      console.log(e?.response);
      console.error("OTP verification error:", e?.response?.data || e?.message);

      if (e?.response?.status === 400) {
        setErrorMsg(e?.response?.data?.message ?? "Invalid or expired OTP");
      } else if (
        e?.response?.status === 403
      ) {
        // User not found or creation not allowed, treat as new user flow (Invite Only)
        navigation.navigate("RefCode");
      } else {
        setErrorMsg("Verification failed. Please try again");
      }
    } finally {
      setVerifying(false);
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

      {/* OTP BOXES - first box has oneTimeCode/sms-otp for SMS auto-fill */}
      <View style={styles.otpContainer}>
        {otp.map((digit, index) => (
          <TextInput
            key={index}
            ref={(ref) => {
              inputs.current[index] = ref;
            }}
            style={styles.inputBox}
            keyboardType="number-pad"
            maxLength={6}
            value={digit}
            onChangeText={(t) => handleChange(t, index)}
            onKeyPress={({ nativeEvent }) => {
              if (nativeEvent.key === "Backspace") {
                handleBackspace(digit, index);
              }
            }}
            textContentType={index === 0 ? "oneTimeCode" : "none"}
            autoComplete={index === 0 ? "sms-otp" : "off"}
          />
        ))}
      </View>

      {/* TIMER / RESEND */}
      <TouchableOpacity
        disabled={timer > 0 || resending}
        onPress={resendOtp}
        style={{ marginBottom: 10 }}
      >
        <Text style={[styles.timerText, (timer === 0 && !resending) && { fontWeight: '700' }]}>
          {resending
            ? "Sending..."
            : timer > 0
              ? `Get new code (${timer} seconds)`
              : "Get new code"}
        </Text>
      </TouchableOpacity>

      {/* ERROR MESSAGE */}
      {errorMsg ? (
        <Text style={styles.errorText}>{errorMsg}</Text>
      ) : null}

      {/* BUTTON */}
      <TouchableOpacity
        style={[styles.button, verifying && styles.buttonDisabled]}
        onPress={verifyOtp}
        disabled={verifying}
      >
        {verifying ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.buttonText}>Continue</Text>
        )}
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
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    textAlign: "center",
    color: "white",
    fontSize: 17,
    fontWeight: "700",
  },
  errorText: {
    color: "#EF4444",
    fontSize: 14,
    marginBottom: 20,
    textAlign: "left",
  },
});
