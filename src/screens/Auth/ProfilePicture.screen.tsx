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
  Alert,
} from "react-native";
import { Camera, CameraApi, CameraType } from "react-native-camera-kit";
import { AuthStackParamList } from "../../navigator/type";
import BtnBlack from "../../components/BtnBlack.component";
import { useNavigation } from "@react-navigation/native";
import api from "../../config/api.config";
import { useIsFocused } from "@react-navigation/native";
import { useAuth } from "../../context/Auth.context";
import { AuthStorage } from "../../utils/AuthStorage.util";


const { width } = Dimensions.get("window");
const CIRCLE_SIZE = width * 0.75;
const OVERLAY_COLOR = "rgba(0, 0, 0, 0.6)";

type ScreenProps = StackScreenProps<AuthStackParamList, "ProfilePicture">;

const ProfilePictureScreen: React.FC<ScreenProps> = () => {
  const cameraRef = useRef<CameraApi | null>(null);
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const [isCapturing, setIsCapturing] = useState(false);
  const isFocused = useIsFocused();

  const { login, user } = useAuth();
  const nav = useNavigation<any>();

  // 🔐 Camera permission (Android)
  useEffect(() => {
    const requestPermission = async () => {
      if (Platform.OS === "android") {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.CAMERA
        );
        setHasPermission(granted === PermissionsAndroid.RESULTS.GRANTED);
      } else {
        setHasPermission(true);
      }
    };
    requestPermission();
  }, []);

  // 📸 Take photo & upload
  const takePhoto = async () => {
    if (!cameraRef.current || isCapturing) return;

    try {
      setIsCapturing(true);

      const photo = await cameraRef.current.capture();
      console.log("PHOTO URI:", photo.uri);

      // Upload to backend
      const formData = new FormData();
      formData.append("file", {
        uri: photo.uri,
        type: "image/jpeg",
        name: "profile.jpg",
      } as any);

      const uploadRes = await api.post("/upload/profile", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      const profileImage = uploadRes.data?.data?.url ?? uploadRes.data?.url;
      console.log("Profile image URL:", profileImage);

      if (profileImage && user) {
        // Update user's profileImage in database
        console.log("Updating profile image in database...");
        await api.patch("/me/profile-image", { profileImageUrl: profileImage });

        // ✅ Re-fetch /me so we have the latest token + user with profileImage set
        console.log("Fetching updated user data...");
        const meRes = await api.get("/auth/me");
        const apiUser = meRes.data?.data?.user ?? meRes.data?.user;
        console.log("API user response:", apiUser);
        
        // Ensure user object has both _id and id fields
        const freshUser = {
          _id: apiUser?.id || apiUser?._id || user._id,
          id: apiUser?.id || apiUser?._id || user.id,
          firstName: apiUser?.firstName || user.firstName,
          lastName: apiUser?.lastName || user.lastName,
          phoneNo: apiUser?.phoneNo || user.phoneNo,
          profileImage: apiUser?.profileImage || profileImage,
          userType: apiUser?.userType || user.userType,
        };
        console.log("Fresh user object:", freshUser);
        
        const newAt = meRes.headers["x-new-access-token"] || await AuthStorage.getAccessToken();
        const rt = await AuthStorage.getRefreshToken();
        
        // Update auth context — Root.navigator re-renders and routes to Main
        console.log("Updating auth context...");
        await login({ accessToken: newAt!, refreshToken: rt! }, freshUser);
        console.log("Auth context updated, navigation should happen automatically");
        
        // Fallback: manually navigate if automatic navigation doesn't work
        // Give it a moment for the context to update
        setTimeout(() => {
          try {
            nav.navigate("Main" as any);
          } catch (navErr) {
            console.log("Manual navigation not needed or failed:", navErr);
          }
        }, 100);
      } else {
        console.error("Missing profileImage or user:", { profileImage, user });
      }
    } catch (err: any) {
      console.error("Capture/upload failed:", err);
      console.error("Error details:", err.response?.data || err.message);
      // Show error to user
      Alert.alert("Error", `Failed to upload profile picture: ${err.response?.data?.message || err.message || "Unknown error"}`);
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

      <View style={{ width: "90%", flex: 1, marginBottom: "10%", justifyContent: "flex-end", }}>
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