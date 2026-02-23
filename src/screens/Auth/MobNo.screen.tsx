import React, { useState, useRef, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  Image,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  Keyboard,
  NativeModules,
} from "react-native";
import BtnBlack from "../../components/BtnBlack.component";
import { StackScreenProps } from "@react-navigation/stack";
import { AuthStackParamList } from "../../navigator/type";
import { useFocusEffect } from "@react-navigation/native";
import api from "../../config/api.config";
import { useAuth } from "../../context/Auth.context";

type MobileNoScreenProps = StackScreenProps<AuthStackParamList, "MobNo">;

const MobileNoScreen: React.FC<MobileNoScreenProps> = ({ navigation }) => {
  const { login } = useAuth();
  const [phone, setPhone] = useState("");
  const inputRef = useRef<TextInput>(null);
  const [isKeyboardVisible, setKeyboardVisible] = useState(false);
  const [sending, setSending] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    const keyboardDidShowListener = Keyboard.addListener(
      "keyboardDidShow",
      () => setKeyboardVisible(true)
    );
    const keyboardDidHideListener = Keyboard.addListener(
      "keyboardDidHide",
      () => setKeyboardVisible(false)
    );

    return () => {
      keyboardDidHideListener.remove();
      keyboardDidShowListener.remove();
    };
  }, []);

  // 🔥 Focus input when screen is opened
  useFocusEffect(
    React.useCallback(() => {
      const timeout = setTimeout(() => {
        inputRef.current?.focus();
      }, 300); // small delay helps on Android

      return () => clearTimeout(timeout);
    }, [])
  );

  const sendOtp = async () => {
    try {
      setSending(true);
      setErrorMsg("");

      const res = await api.post("/auth/otp/generate", {
        phoneNo: phone,
      });

      if (res.status === 200) {
        navigation.navigate("Otp", {
          phone,
        });
      } else {
        setErrorMsg("Failed to send OTP. Please try again");
      }
    } catch (e: any) {
      console.error("Backend OTP send error:", e?.response?.data || e?.message);
      setErrorMsg("Failed to send OTP. Please try again");
    } finally {
      setSending(false);
    }
  };

  const handleTruecallerLogin = async () => {
    const { TruecallerAuthModule } = NativeModules as any;

    if (!TruecallerAuthModule) {
      setErrorMsg("Truecaller not available. Please use OTP instead.");
      return;
    }

    try {
      setErrorMsg("");
      const result = await TruecallerAuthModule.authenticate();

      if (!result || result.error) {
        setErrorMsg("Truecaller login cancelled or failed. Please use OTP instead.");
        return;
      }

      const { payload, signature, requestNonce } = result;

      if (!payload || !signature || !requestNonce) {
        setErrorMsg("Invalid Truecaller response. Please use OTP instead.");
        return;
      }

      const res = await api.post("/auth/truecaller/verify", {
        payload,
        signature,
        requestNonce,
        userType: "provider",
      });

      if (res.status === 200) {
        const { tokens, user } = res.data.data;
        if (tokens?.accessToken && tokens?.refreshToken) {
          await login(
            { accessToken: tokens.accessToken, refreshToken: tokens.refreshToken },
            user
          );

          navigation.reset({
            index: 0,
            routes: [{ name: "Main" as never }],
          });
          return;
        }
      }

      setErrorMsg("Truecaller login failed. Please use OTP instead.");
    } catch (e) {
      console.error("Truecaller login failed:", e);
      setErrorMsg("Truecaller login failed. Please use OTP instead.");
    }
  };

  const handleChange = (text: string) => {
    const cleaned = text.replace(/[^0-9]/g, "");
    if (cleaned.length <= 10) {
      setPhone(cleaned);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : "height"} // Changed to 'height' for better Android behavior
    >
      <View
        style={[
          styles.logoContainer,
          { marginBottom: isKeyboardVisible ? "10%" : "50%" }// 3. Dynamic Margin
        ]}
      >
        <Image
          source={require("../../assets/radix_logo.png")}
          style={styles.logo}
        />
      </View>

      <View style={[styles.inputContainer]}>
        <TextInput
          ref={inputRef}
          style={[styles.input, phone.length > 0 && { color: "#000" }]}
          placeholder="+1 (0123) 051 4565"
          placeholderTextColor="#7a7a7a"
          keyboardType="number-pad"
          value={phone}
          onChangeText={handleChange}
          maxLength={10}
        />
      </View>

      {/* ERROR MESSAGE */}
      {errorMsg ? (
        <Text style={styles.errorText}>{errorMsg}</Text>
      ) : null}

      <View style={[styles.btnWrap, { marginBottom: isKeyboardVisible ? "10%" : "10%" }]}>
        <BtnBlack
          text={sending ? "Sending..." : "Join As Professional"}
          onPress={sendOtp}
          disabled={phone.length !== 10 || sending}
        />
      </View>

      <View style={styles.btnWrap}>
        <BtnBlack
          text="Continue with Truecaller"
          onPress={handleTruecallerLogin}
          disabled={sending}
        />
      </View>
    </KeyboardAvoidingView>
  );
};

export default MobileNoScreen;


const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 20,
  },

  logoContainer: {
    marginTop: "50%"
  },

  logo: {
    width: 120,
    height: 120,
    resizeMode: "contain",
  },

  inputContainer: {
    width: "90%",
    marginBottom: "20%",
  },

  input: {
    width: "100%",
    borderWidth: 2,
    borderColor: "#000000",
    paddingVertical: 12,
    paddingHorizontal: 15,
    fontSize: 22,
    borderRadius: 10,
    textAlign: "center",
    backgroundColor: "#EFEFEF",
    fontFamily: "DMSans-Medium",
    fontWeight: "700",
    letterSpacing: -0.75,
    color: "#00000050"
  },

  btnWrap: {
    width: "90%",
  },
  errorText: {
    color: "#EF4444",
    fontSize: 14,
    marginBottom: 15,
    textAlign: "center",
    width: "90%",
  },
});
