import React from "react";
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  StyleSheet,
  Linking,
  Platform,
} from "react-native";

export type UpdatePopupInfo = {
  forceUpdate: boolean;
  optionalUpdate: boolean;
  latestVersion: string;
  storeUrl: string;
};

type Props = {
  visible: boolean;
  info: UpdatePopupInfo | null;
  onDismiss: () => void;
};

export default function UpdatePopup({ visible, info, onDismiss }: Props) {
  if (!info) return null;

  const isForce = info.forceUpdate;
  const title = isForce ? "Update required" : "Update available";
  const message = isForce
    ? `Please update to version ${info.latestVersion} to continue using the app.`
    : `A new version (${info.latestVersion}) is available. Update now for the best experience.`;

  const openStore = () => {
    Linking.openURL(info.storeUrl).catch(() => {});
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={isForce ? undefined : onDismiss}
    >
      <View style={styles.overlay}>
        <View style={styles.card}>
          <Text style={styles.title}>{title}</Text>
          <Text style={styles.message}>{message}</Text>
          <View style={styles.actions}>
            {!isForce && (
              <TouchableOpacity style={styles.laterBtn} onPress={onDismiss}>
                <Text style={styles.laterText}>Later</Text>
              </TouchableOpacity>
            )}
            <TouchableOpacity
              style={[styles.updateBtn, isForce && styles.updateBtnFull]}
              onPress={openStore}
            >
              <Text style={styles.updateText}>Update</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 24,
    width: "100%",
    maxWidth: 340,
  },
  title: {
    fontSize: 20,
    fontWeight: "800",
    color: "#000",
    marginBottom: 12,
  },
  message: {
    fontSize: 15,
    color: "#444",
    lineHeight: 22,
    marginBottom: 24,
  },
  actions: {
    flexDirection: "row",
    gap: 12,
    justifyContent: "flex-end",
  },
  laterBtn: {
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 10,
    backgroundColor: "#f0f0f0",
  },
  laterText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#333",
  },
  updateBtn: {
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 10,
    backgroundColor: "#000",
  },
  updateBtnFull: {
    flex: 1,
    alignItems: "center",
  },
  updateText: {
    fontSize: 16,
    fontWeight: "700",
    color: "#fff",
  },
});
