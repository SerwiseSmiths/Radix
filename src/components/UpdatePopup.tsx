import React, { useState } from "react";
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  StyleSheet,
  Linking,
  Platform,
  Alert,
} from "react-native";
import RNBlobUtil from "react-native-blob-util";
import { unzip } from "react-native-zip-archive";

export type UpdatePopupInfo = {
  forceUpdate: boolean;
  optionalUpdate: boolean;
  latestVersion: string;
  apkUrl: string | null;
  storeUrl: string;
};

type Props = {
  visible: boolean;
  info: UpdatePopupInfo | null;
  onDismiss: () => void;
};

export default function UpdatePopup({ visible, info, onDismiss }: Props) {
  const [downloading, setDownloading] = useState(false);
  const [extracting, setExtracting] = useState(false);
  const [progress, setProgress] = useState(0);

  if (!info) return null;

  const isForce = info.forceUpdate;
  const title = isForce ? "Update required" : "Update available";
  const message = isForce
    ? `Please update to version ${info.latestVersion} to continue using the app.`
    : `A new version (${info.latestVersion}) is available. Update now for the best experience.`;

  const handleUpdate = async () => {
    if (info.apkUrl && Platform.OS === "android") {
      try {
        const isZip = info.apkUrl.endsWith(".zip");
        const cacheDir = RNBlobUtil.fs.dirs.CacheDir;
        const downloadPath = `${cacheDir}/update_${info.latestVersion}.${isZip ? "zip" : "apk"}`;

        setDownloading(true);
        setProgress(0);

        await RNBlobUtil.config({ fileCache: true, path: downloadPath })
          .fetch("GET", info.apkUrl)
          .progress((received, total) => {
            setProgress(Math.round((Number(received) / Number(total)) * 100));
          });

        setDownloading(false);

        let apkPath = downloadPath;
        if (isZip) {
          setExtracting(true);
          const extractDir = `${cacheDir}/update_${info.latestVersion}`;
          await unzip(downloadPath, extractDir);
          apkPath = `${extractDir}/update.apk`;
          setExtracting(false);
        }

        await RNBlobUtil.android.actionViewIntent(
          apkPath,
          "application/vnd.android.package-archive"
        );
      } catch {
        setDownloading(false);
        setExtracting(false);
        Alert.alert("Download failed", "Could not download the update. Please try again.");
      }
    } else {
      Linking.openURL(info.storeUrl).catch(() => {});
    }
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

          {(downloading || extracting) && (
            <View style={styles.progressContainer}>
              {downloading && (
                <View style={styles.progressTrack}>
                  <View style={[styles.progressFill, { width: `${progress}%` }]} />
                </View>
              )}
              <Text style={styles.progressText}>
                {extracting ? "Extracting..." : `${progress}%`}
              </Text>
            </View>
          )}

          <View style={styles.actions}>
            {!isForce && !downloading && !extracting && (
              <TouchableOpacity style={styles.laterBtn} onPress={onDismiss}>
                <Text style={styles.laterText}>Later</Text>
              </TouchableOpacity>
            )}
            <TouchableOpacity
              style={[styles.updateBtn, (isForce || downloading || extracting) && styles.updateBtnFull]}
              onPress={downloading || extracting ? undefined : handleUpdate}
              disabled={downloading || extracting}
            >
              <Text style={styles.updateText}>
                {extracting ? "Extracting..." : downloading ? "Downloading..." : "Update"}
              </Text>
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
  progressContainer: {
    marginBottom: 20,
  },
  progressTrack: {
    height: 6,
    backgroundColor: "#e0e0e0",
    borderRadius: 3,
    overflow: "hidden",
    marginBottom: 6,
  },
  progressFill: {
    height: "100%",
    backgroundColor: "#000",
    borderRadius: 3,
  },
  progressText: {
    fontSize: 13,
    color: "#666",
    textAlign: "right",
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
