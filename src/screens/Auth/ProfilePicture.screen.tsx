import { StackScreenProps } from "@react-navigation/stack";
import React, { useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  ActivityIndicator,
  PermissionsAndroid,
  Platform,
} from "react-native";
import { Camera, CameraApi, CameraType } from "react-native-camera-kit";
import { AuthStackParamList } from "../../navigator/type";
import BtnBlack from "../../components/BtnBlack.component";
import { useNavigation } from "@react-navigation/native";
import api from "../../config/api.config";
import { useIsFocused } from "@react-navigation/native";


const { width } = Dimensions.get("window");
const CIRCLE_SIZE = width * 0.75;
const OVERLAY_COLOR = "rgba(0, 0, 0, 0.6)";

type ScreenProps = StackScreenProps<AuthStackParamList, "ProfilePicture">;

const ProfilePictureScreen: React.FC<ScreenProps> = () => {
  const cameraRef = useRef<CameraApi | null>(null);
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const [isCapturing, setIsCapturing] = useState(false);
  const [loadingHome, setLoadingHome] = useState(true);
  const isFocused = useIsFocused();
  const [data, setData] = useState<any>(null);

  const nav = useNavigation<any>();

  // 🔁 Check profile image first
  useEffect(() => {
    const fetchHome = async () => {
      try {
        const res = await api.get("/me/home");

        console.log("Home fetch response:", res.data);
        setData(res.data?.data);
        if (res.data?.data?.profileImage) {
          // ✅ Profile already exists → skip camera
          nav.reset({
            index: 0,
            routes: [{ name: "Main", params: { screen: "Home",
        params: res.data.data,} }],
          });
          return;
        }
      } catch (err) {
        console.error("Home fetch failed", err);
      } finally {
        setLoadingHome(false);
      }
    };

    fetchHome();

    return () => {
    cameraRef.current = null;
  };
  }, []);

  // 🔐 Camera permission (Android)
  useEffect(() => {

    if (loadingHome) return;

    const requestPermission = async () => {
      if (Platform.OS === "android") {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.CAMERA
        );
        setHasPermission(granted === PermissionsAndroid.RESULTS.GRANTED);
      } else {
        setHasPermission(true); // iOS handled internally
      }
    };

    requestPermission();
  }, [loadingHome]);

  // 📸 Take photo
  const takePhoto = async () => {
    if (!cameraRef.current || isCapturing) return;

    try {
      setIsCapturing(true);

      const photo = await cameraRef.current.capture();

      console.log("PHOTO URI:", photo.uri);

      nav.reset({
            index: 0,
            routes: [{ name: "Main", params: { screen: "Home",
        params: data,} }],
          });
      // 👉 navigate / crop / upload here
    } catch (err) {
      console.error("Capture failed:", err);
    } finally {
      setIsCapturing(false);
    }
  };

  // ⏳ Loading state
  if (hasPermission === null) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" />
        <Text style={styles.loadingText}>Requesting camera permission…</Text>
      </View>
    );
  }

  // ❌ Permission denied
  if (!hasPermission) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.errorText}>
          Camera permission denied. Please enable it from settings.
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Title */}
      <Text style={styles.title}>Profile Picture</Text>

      {/* Camera Circle */}
      <View style={styles.cameraContainer}>
        {isFocused && (
          <Camera
            ref={cameraRef}
            style={StyleSheet.absoluteFill}
            cameraType={CameraType.Front}
            zoomMode="on"
            focusMode="on"
          />
        )}

        {/* Overlay */}
        <View style={styles.overlay} pointerEvents="none">
          <View style={styles.circleCutout} />
        </View>
      </View>

      {/* Helper */}
      <Text style={styles.helper}>
        Position your face within the frame
      </Text>

      <View style={{width: "90%", flex:1, marginBottom: "10%", justifyContent: "flex-end",}}>
        <BtnBlack
          text={isCapturing ? "Capturing…" : "Take Photo"}
          onPress={takePhoto}
          disabled={false}
        />
      </View>

    </View>
  );
};


const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    alignItems: "center",
    
    // height: "100%",
  },
  title: {
    fontSize: 50,
    fontFamily: "DMSans-Bold",
    fontWeight: "700",
    letterSpacing: -0.75,  
    marginTop: "20%"
  },
  cameraContainer: {
    width: CIRCLE_SIZE,
    height: CIRCLE_SIZE,
    marginTop: 40,
    borderRadius: CIRCLE_SIZE / 2,
    overflow: "hidden",
    position: "relative",
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: OVERLAY_COLOR,
    alignItems: "center",
    justifyContent: "center",
  },
  circleCutout: {
    width: CIRCLE_SIZE - 40,
    height: CIRCLE_SIZE - 40,
    borderRadius: (CIRCLE_SIZE - 40) / 2,
    borderWidth: 2,
    borderColor: "#fff",
    backgroundColor: "transparent",
  },
  helper: {
    marginTop: 30,
    color: "#555",
    textAlign: "center",
    paddingHorizontal: 40,
    fontSize: 20,
    fontFamily: "DMSans-Bold",
    fontWeight: "500",
    letterSpacing: -0.75,  
    
  },
  button: {
    position: "absolute",
    bottom: 50,
    backgroundColor: "#000",
    paddingVertical: 16,
    paddingHorizontal: 40,
    borderRadius: 30,
  },
  buttonText: {
    color: "#fff",
    fontSize: 17,
    fontFamily: "DMSans-Medium",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: "#555",
  },
  errorText: {
    fontSize: 16,
    color: "red",
    textAlign: "center",
    paddingHorizontal: 40,
  },
});


export default ProfilePictureScreen;