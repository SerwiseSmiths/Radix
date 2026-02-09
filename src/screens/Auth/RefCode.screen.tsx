import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Modal,
} from "react-native";
import api from "../../config/api.config";
import { StackScreenProps } from "@react-navigation/stack";
import { AuthStackParamList } from "../../navigator/type";
import BtnYellow from "../../components/BtnYellow.component";
import LottieView from "lottie-react-native";

type RefCodeScreenProps = StackScreenProps<AuthStackParamList, "RefCode">;

const RefCodeScreen: React.FC<RefCodeScreenProps> = ({ navigation }) => {
  const [refCode, setRefCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showSuccess, setShowSuccess] = useState(false);

  const handleChange = (text: string) => {
    const filtered = text.replace(/[^a-zA-Z0-9]/g, "");
    setRefCode(filtered);
  };

  const handleSubmit = async () => {
    if (refCode.length !== 6) {
      setError("Reference code must be 6 characters.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const res = await api.get(`/user/refCode/${refCode.trim()}/verify`);
      console.log("Backend response:", res.data);

      // Show Success Popup
      setShowSuccess(true);

      // After animation → Navigate
      setTimeout(() => {
        setShowSuccess(false);
        navigation.navigate("MobNo");
      }, 1500);
    } catch (err: any) {
      console.log(err?.response?.data || err.message);
      setError(err?.response?.data?.message || "Invalid reference code");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={styles.container}
      >
        <View style={styles.inner}>
          <TextInput
            style={styles.input}
            placeholder="Reference Code"
            placeholderTextColor="#888"
            value={refCode}
            onChangeText={handleChange}
            autoCapitalize="characters"
            maxLength={6}
          />

          {error ? <Text style={styles.error}>{error}</Text> : null}

          <BtnYellow
            onPress={handleSubmit}
            text={loading ? "Please wait..." : "Continue"}
          />
        </View>
      </KeyboardAvoidingView>

      {/* Success Popup */}
      <Modal visible={showSuccess} transparent animationType="fade">
        <View style={styles.modalBackground}>
          <View style={styles.popupBox}>
            <LottieView
              source={require("../../assets/refCode_SucessAnimation.json")}
              autoPlay
              loop={false}
              style={{ width: 100, height: 100 }}
            />
            <Text style={styles.successText}>Reference Code Verified!</Text>
            <Text style={styles.successSmall}>Welcome 🎉</Text>
          </View>
        </View>
      </Modal>
    </>
  );
};

export default RefCodeScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
  inner: {
    flex: 1,
    justifyContent: "center",
    paddingHorizontal: 24,
  },
  input: {
    width: "100%",
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 10,
    paddingVertical: 14,
    paddingHorizontal: 15,
    fontSize: 16,
  },
  error: {
    color: "red",
    marginTop: 8,
    fontSize: 14,
  },

  // Success Popup
  modalBackground: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "center",
    alignItems: "center",
  },
  popupBox: {
    width: 250,
    backgroundColor: "#e6ffe6",
    paddingVertical: 25,
    borderRadius: 16,
    alignItems: "center",
    elevation: 10,
  },
  successText: {
    fontSize: 18,
    fontWeight: "700",
    color: "#1B7A1B",
    marginTop: 10,
  },
  successSmall: {
    fontSize: 14,
    color: "#2a8e2a",
    marginTop: 4,
  },
});
