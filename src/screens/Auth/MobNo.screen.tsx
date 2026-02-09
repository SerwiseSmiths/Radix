import React, { useState, useRef, useEffect } from "react";
import {
  View,
  TextInput,
  Image,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  Keyboard,
} from "react-native";
import BtnBlack from "../../components/BtnBlack.component";
import { StackScreenProps } from "@react-navigation/stack";
import { AuthStackParamList } from "../../navigator/type";
import api from "../../config/api.config";
import { AuthStorage } from "../../utils/AuthStorage.util";
import { useFocusEffect } from "@react-navigation/native";

type MobileNoScreenProps = StackScreenProps<AuthStackParamList, "MobNo">;

const MobileNoScreen: React.FC<MobileNoScreenProps> = ({ navigation }) => {
  const [phone, setPhone] = useState("");
  const inputRef = useRef<TextInput>(null);
  const [isKeyboardVisible, setKeyboardVisible] = useState(false);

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
      const res = await api.post("/auth/login", { phoneNo: phone });

      if (res.status === 200) {
        if (
          res.data.data.tokens.accessToken &&
          res.data.data.tokens.refreshToken
        ) {
          AuthStorage.setTokens(
            res.data.data.tokens.accessToken,
            res.data.data.tokens.refreshToken
          );

          navigation.navigate("ProfilePicture");
        }
      }
    } catch (e) {
      navigation.navigate("RefCode");
      console.log("OTP Send Error", e);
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

      <View style={[styles.btnWrap,  { marginBottom: isKeyboardVisible ? "10%" : "10%" }]}>
        <BtnBlack
          text="Join As Professional"
          onPress={sendOtp}
          disabled={phone.length !== 10}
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
});
