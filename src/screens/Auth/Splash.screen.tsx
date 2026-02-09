import { StackScreenProps } from "@react-navigation/stack";
import * as React from "react";
import { useEffect, useRef } from "react";
import { View, Text, Animated, StyleSheet } from "react-native";
import { RootStackParamList } from "../../navigator/Auth.navigator";

interface SplashLoaderProps {
  progress: number;        // 0–100
  stage: string;           // "Loading assets..."
  onFinish: () => void;    // callback when fade-out completes
}

type SplashScreenProps = StackScreenProps<RootStackParamList, "Splash">

const SplashLoader: React.FC<SplashScreenProps> = ({route}) => {
  const { progress, stage, onFinish } = route.params;
  const fadeAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (progress >= 100) {
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 700,
        useNativeDriver: true,
      }).start(onFinish);
    }
  }, [progress]);

  return (
    <Animated.View style={[styles.container, { opacity: fadeAnim }]}>
      <Text style={styles.logo}>serwise</Text>

      <View style={styles.progressBackground}>
        <View style={[styles.progressFill, { width: `${progress}%` }]} />
      </View>

      <Text style={styles.progressText}>{progress}%</Text>
      <Text style={styles.stageText}>{stage}</Text>
    </Animated.View>
  );
};

export default SplashLoader;

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "#fff",
    justifyContent: "center",
    alignItems: "center",
  },
  logo: {
    fontSize: 48,
    fontWeight: "bold",
    color: "#F4B000",
    marginBottom: 25,
  },
  progressBackground: {
    width: 240,
    height: 6,
    backgroundColor: "#ddd",
    borderRadius: 10,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    backgroundColor: "#F4B000",
  },
  progressText: {
    marginTop: 10,
    fontSize: 18,
    color: "#444",
  },
  stageText: {
    marginTop: 6,
    fontSize: 15,
    color: "#888",
  },
});
