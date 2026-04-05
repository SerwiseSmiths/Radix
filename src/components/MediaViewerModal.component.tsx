import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  FlatList,
  Image,
  Dimensions,
  ActivityIndicator,
  Linking,
} from "react-native";
import Icon from "react-native-vector-icons/Ionicons";
// Note: Install react-native-video for video playback: npm install react-native-video
// For now, videos will show as images with play icon

const { width } = Dimensions.get("window");
const CARD_WIDTH = width * 0.85;
const CARD_HEIGHT = CARD_WIDTH * 0.75;

interface MediaItem {
  publicUrl: string;
  type: string;
  _id?: string;
}

interface MediaViewerModalProps {
  visible: boolean;
  media: MediaItem[];
  onClose: () => void;
  complaintId?: string;
}

const MediaViewerModal: React.FC<MediaViewerModalProps> = ({
  visible,
  media,
  onClose,
  complaintId,
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [videoLoading, setVideoLoading] = useState<{ [key: number]: boolean }>({});

  const handleVideoLoad = (index: number) => {
    setVideoLoading((prev) => ({ ...prev, [index]: false }));
  };

  const handleVideoLoadStart = (index: number) => {
    setVideoLoading((prev) => ({ ...prev, [index]: true }));
  };

  const renderMediaItem = ({ item, index }: { item: MediaItem; index: number }) => {
    const isVideo = item.type?.toLowerCase().includes("video") || 
                    item.publicUrl?.toLowerCase().includes(".mp4") ||
                    item.publicUrl?.toLowerCase().includes(".mov");

    return (
      <View style={styles.mediaCard}>
        {isVideo ? (
          <View style={styles.videoContainer}>
            <Image
              source={{ uri: item.publicUrl }}
              style={styles.videoThumbnail}
              resizeMode="cover"
            />
            <TouchableOpacity
              style={styles.playIconContainer}
              onPress={() => {
                // Open video in external player or use react-native-video if installed
                Linking.openURL(item.publicUrl).catch((err) =>
                  console.error("Failed to open video:", err)
                );
              }}
            >
              <Icon name="play-circle" size={80} color="rgba(255,255,255,0.9)" />
            </TouchableOpacity>
            <View style={styles.videoLabel}>
              <Icon name="videocam" size={20} color="#fff" />
              <Text style={styles.videoLabelText}>Video</Text>
            </View>
          </View>
        ) : (
          <Image
            source={{ uri: item.publicUrl }}
            style={styles.image}
            resizeMode="cover"
          />
        )}
      </View>
    );
  };

  if (!media || media.length === 0) {
    return (
      <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <View style={styles.header}>
              <Text style={styles.headerTitle}>Video & Image Files</Text>
              {complaintId && (
                <Text style={styles.complaintId}>#{complaintId.slice(-6)}</Text>
              )}
               <TouchableOpacity onPress={onClose} style={styles.closeButton}>
                <Text style={styles.closeText}>X</Text>
              </TouchableOpacity>
            </View>
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>No media files available</Text>
            </View>
          </View>
        </View>
      </Modal>
    );
  }

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.modalOverlay}>
        <View style={styles.modalContainer}>
          <View style={styles.header}>
            <Text style={styles.headerTitle}>Video & Image Files</Text>
            {complaintId && (
              <Text style={styles.complaintId}>#{complaintId.slice(-6)}</Text>
            )}
             <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <Text style={styles.closeText}>X</Text>
            </TouchableOpacity>
          </View>

          <FlatList
            data={media}
            renderItem={renderMediaItem}
            keyExtractor={(item, index) => item._id || item.publicUrl || `media-${index}`}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            onMomentumScrollEnd={(event) => {
              const index = Math.round(event.nativeEvent.contentOffset.x / width);
              setCurrentIndex(index);
            }}
            contentContainerStyle={styles.listContainer}
          />
        </View>
      </View>
    </Modal>
  );
};

export default MediaViewerModal;

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.9)",
  },
  modalContainer: {
    flex: 1,
    paddingTop: 50,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingBottom: 15,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#fff",
  },
  complaintId: {
    fontSize: 14,
    fontWeight: "600",
    color: "#999",
  },
  closeButton: {
    padding: 5,
  },
  closeText: {
    fontSize: 20,
    fontWeight: '700',
    color: '#fff',
  },
  listContainer: {
    paddingHorizontal: (width - CARD_WIDTH) / 2,
  },
  mediaCard: {
    width: CARD_WIDTH,
    height: CARD_HEIGHT,
    marginHorizontal: (width - CARD_WIDTH) / 2,
    backgroundColor: "#000",
    borderRadius: 12,
    overflow: "hidden",
  },
  image: {
    width: "100%",
    height: "100%",
  },
  videoContainer: {
    width: "100%",
    height: "100%",
    position: "relative",
    justifyContent: "center",
    alignItems: "center",
  },
  videoThumbnail: {
    width: "100%",
    height: "100%",
    opacity: 0.7,
  },
  playIconContainer: {
    position: "absolute",
    justifyContent: "center",
    alignItems: "center",
    width: "100%",
    height: "100%",
  },
  videoLabel: {
    position: "absolute",
    top: 10,
    right: 10,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.6)",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  videoLabelText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "600",
    marginLeft: 4,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  emptyText: {
    color: "#fff",
    fontSize: 16,
  },
});

