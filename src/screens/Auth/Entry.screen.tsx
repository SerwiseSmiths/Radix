import React from "react";
import { View, Text, Image, TouchableOpacity, StyleSheet, ScrollView, NativeModules } from "react-native";
import { StackScreenProps } from "@react-navigation/stack";

//SVGS
import { AuthStackParamList } from "../../navigator/type";
import BtnYellow from "../../components/BtnYellow.component";
import api from "../../config/api.config";
import { useAuth } from "../../context/Auth.context";

type EntryScreenProps = StackScreenProps<AuthStackParamList, "Entry">;

const EntryScreen: React.FC<EntryScreenProps> = ({ navigation }) => {
  const { login } = useAuth();

  const handleTruecallerLogin = async () => {
    const { TruecallerAuthModule } = NativeModules as any;

    // If native module is not available, fall back to OTP flow
    if (!TruecallerAuthModule) {
      navigation.navigate("MobNo");
      return;
    }

    try {
      const result = await TruecallerAuthModule.authenticate();

      // If user cancelled or error from native side, fall back to OTP
      if (!result || result.error) {
        navigation.navigate("MobNo");
        return;
      }

      const { payload, signature, requestNonce } = result;

      if (!payload || !signature || !requestNonce) {
        navigation.navigate("MobNo");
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
            routes: [{ name: user?.profileImage ? "Main" : "ProfileSetup" }],
          });
          return;
        }
      }

      // Any unexpected failure -> fallback to OTP
      navigation.navigate("MobNo");
    } catch (e) {
      console.error("Truecaller login failed:", e);
      navigation.navigate("MobNo");
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      
      {/* Building Graphic */}
      {/* <Image
        source={require("../assets/building.png")}  // <-- Replace with your image filename
        style={styles.building}
        resizeMode="contain"
      /> */}

      {/* Purple Welcome Badge */}
      {/* <Image
        source={require("../assets/welcome_badge.png")} // <-- Replace with your badge image
        style={styles.welcomeBadge}
        resizeMode="contain"
      /> */}

      {/* Yellow Title */}
      {/* <Text style={styles.title}>serwise</Text> */}

      {/* <ENTRY_MAIN /> */}
      <Image
        source={require("../../assets/Entry_main.png")} // <-- Replace with your badge image
        style={styles.heroImage}
        resizeMode="contain"
      />

      {/* Login with Truecaller (primary) */}
      <BtnYellow onPress={handleTruecallerLogin} text={"Continue with Truecaller"} />

      {/* Create Account */}
      <BtnYellow onPress={() => navigation.navigate("RefCode")} text={"Create New Account"} />
      
      {/* Already Have Account */}
      <TouchableOpacity
        style={styles.loginBtn}
        onPress={() => navigation.navigate("MobNo")}
      >
        <Text style={styles.loginBtnText}>Already have an account?</Text>
      </TouchableOpacity>

      {/* Footer text */}
      <Text style={styles.footerText}>
        By continuing, you agree to our{" "}
        <Text style={styles.link}>Terms and Conditions</Text> and{" "}
        <Text style={styles.link}>Privacy Policy</Text>.
      </Text>
    </ScrollView>
  );
};

export default EntryScreen;

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    alignItems: "center",
    paddingVertical: 40,
    paddingHorizontal: 20,
    backgroundColor: "#ffffff",
  },
  heroImage:{
    marginTop:155,
  },

  building: {
    width: "80%",
    height: 220,
    marginTop: 20,
  },

  welcomeBadge: {
    width: "90%",
    height: 140,
    marginTop: -20,
  },

  title: {
    fontSize: 38,
    fontWeight: "700",
    color: "#F8C200", // Yellow
    marginTop: -10,
  },

  createBtn: {
    backgroundColor: "#F1B800",
    width: "100%",
    paddingVertical: 16,
    borderRadius: 12,
    marginTop: 40,
    alignItems: "center",
  },

  createBtnText: {
    color: "#000",
    fontSize: 16,
    fontWeight: "600",
  },

  loginBtn: {
    borderWidth: 1,
    borderColor: "#D5D5D5",
    width: "100%",
    paddingVertical: 16,
    borderRadius: 12,
    marginTop: 15,
    alignItems: "center",
  },

  loginBtnText: {
    color: "#333",
    fontSize: 16,
    fontWeight: "500",
  },

  footerText: {
    marginTop: 20,
    textAlign: "center",
    fontSize: 12,
    color: "#666",
  },

  link: {
    color: "#000",
    fontWeight: "600",
  },
});

