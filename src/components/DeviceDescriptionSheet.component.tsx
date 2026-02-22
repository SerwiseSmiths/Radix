import React, { useEffect, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  ScrollView,
  Animated,
} from "react-native";

const { height } = Dimensions.get("window");

interface DeviceDescriptionSheetProps {
  device: any;
  onClose: () => void;
}

// Format basic filters object for display (e.g. sediment, spun, RO -> "Sediment, Spun, RO")
function formatBasicFilters(basic: Record<string, unknown> | null | undefined): string {
  if (!basic || typeof basic !== "object") return "N/A";
  const names: Record<string, string> = {
    sediment: "Sediment",
    spun: "Spun",
    pre: "Pre Carbon",
    post: "Post",
    UV: "UV",
    UF: "UF",
    RO: "RO",
    TDS: "TDS",
    Alkaline: "Alkaline",
  };
  const list = Object.keys(basic)
    .filter((k) => basic[k])
    .map((k) => names[k] || k)
    .join(", ");
  return list || "N/A";
}

// Format additional filters for display
function formatAdditional(extra: Record<string, unknown> | null | undefined): string {
  if (!extra || typeof extra !== "object") return "-";
  const hasAny = Object.keys(extra).some((k) => extra[k]);
  if (!hasAny) return "-";
  const parts = Object.keys(extra)
    .filter((k) => extra[k])
    .map((k) => `${k}: ${extra[k]}`);
  return parts.length ? parts.join(", ") : "Yes";
}

const DeviceDescriptionSheet: React.FC<DeviceDescriptionSheetProps> = ({
  device,
  onClose,
}) => {
  const translateY = useRef(new Animated.Value(height)).current;

  useEffect(() => {
    Animated.timing(translateY, {
      toValue: 0,
      duration: 350,
      useNativeDriver: true,
    }).start();
  }, []);

  const closeSheet = () => {
    Animated.timing(translateY, {
      toValue: height,
      duration: 350,
      useNativeDriver: true,
    }).start(() => onClose());
  };

  const animStyle = { transform: [{ translateY }] };

  const basic = device?.description?.basic;
  const extra = device?.description?.additional;
  const deviceType = device?.deviceType || device?.type;
  const deviceTypeName = typeof deviceType === "string" ? deviceType : deviceType?.name;

  const lastServiceDate = device?.lastServiceDate;
  const age = device?.description?.age;
  const storageCapacity = device?.description?.storageCapacity;
  const location = device?.description?.location;

  return (
    <Animated.View style={[styles.sheet, animStyle]}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.line} />

        {/* Illustration - match Serwise ApplienceProfile; add empty.png to assets to enable */}
        {/* <Image
          source={require("../assets/empty.png")}
          style={styles.image}
        /> */}

        {/* SERVICE DATE CARD - match Serwise */}
        <View style={styles.serviceCard}>
          <View>
            <Text style={styles.serviceText}>
              {lastServiceDate
                ? `1st ${deviceTypeName || "Device"} Service is Done On`
                : `${deviceTypeName || "Device"} Service Information`}
            </Text>
            {lastServiceDate ? (
              <View style={styles.dateRow}>
                <Text style={styles.bigDate}>
                  {new Date(lastServiceDate).getDate()}
                </Text>
                <View>
                  <Text style={styles.month}>
                    {new Date(lastServiceDate).toLocaleString("default", {
                      month: "long",
                    })}
                  </Text>
                  <Text style={styles.year}>
                    {new Date(lastServiceDate).getFullYear()}
                  </Text>
                </View>
              </View>
            ) : (
              <Text style={styles.noDateText}>No service date recorded</Text>
            )}
          </View>
        </View>

        {/* BRAND STRIP - match Serwise */}
        <Text style={styles.brandStrip}>
          {device?.name || deviceTypeName || "Device"}
        </Text>

        {/* DETAILS SECTION - match Serwise */}
        <Text style={styles.sectionTitle}>DETAILS</Text>

        <View style={styles.detailBox}>
          <View style={styles.col}>
            <Text style={styles.label}>BASIC</Text>
            <Text style={styles.value}>
              {formatBasicFilters(basic)}
            </Text>
          </View>
          <View style={styles.col}>
            <Text style={styles.label}>ADDITIONAL</Text>
            <Text style={styles.value}>
              {formatAdditional(extra)}
            </Text>
          </View>
        </View>

        {/* AGE, STORAGE CAP, LOCATION - always show three columns like Serwise */}
        <View style={styles.row2}>
          <View style={styles.row2Col}>
            <Text style={styles.label}>AGE</Text>
            <Text style={styles.bigValue}>
              {age != null ? `${age} year${Number(age) > 1 ? "s" : ""}` : "-"}
            </Text>
          </View>
          <View style={styles.row2Col}>
            <Text style={styles.label}>STORAGE CAP</Text>
            <Text style={styles.bigValue}>
              {storageCapacity != null ? `${storageCapacity} ltr` : "-"}
            </Text>
          </View>
          <View style={styles.row2Col}>
            <Text style={styles.label}>LOCATION</Text>
            <Text style={styles.bigValue}>
              {location || "-"}
            </Text>
          </View>
        </View>

        {/* Close - match Serwise close button */}
        <TouchableOpacity onPress={closeSheet} style={styles.closeWrap}>
          <Text style={styles.closeText}>Close</Text>
        </TouchableOpacity>
      </ScrollView>
    </Animated.View>
  );
};

export default DeviceDescriptionSheet;

const styles = StyleSheet.create({
  sheet: {
    position: "absolute",
    bottom: 0,
    width: "100%",
    height: "88%",
    padding: 20,
    backgroundColor: "#FFF",
    borderTopLeftRadius: 26,
    borderTopRightRadius: 26,
    elevation: 15,
  },
  line: {
    width: 50,
    height: 5,
    backgroundColor: "#DDD",
    alignSelf: "center",
    borderRadius: 20,
    marginBottom: 12,
  },
  image: {
    width: 160,
    height: 160,
    alignSelf: "center",
  },
  serviceCard: {
    backgroundColor: "#E5FCE4",
    padding: 16,
    borderRadius: 14,
    marginVertical: 12,
  },
  serviceText: {
    color: "#1C7D3A",
    fontWeight: "600",
    marginBottom: 6,
    fontSize: 13,
  },
  noDateText: {
    color: "#666",
    fontSize: 13,
  },
  dateRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  bigDate: {
    fontSize: 42,
    fontWeight: "800",
    color: "#000",
  },
  month: {
    fontSize: 16,
    color: "#444",
  },
  year: {
    fontSize: 14,
    color: "#777",
  },
  brandStrip: {
    backgroundColor: "#1460F2",
    color: "#FFF",
    padding: 12,
    textAlign: "center",
    fontWeight: "700",
    borderRadius: 6,
    marginBottom: 25,
    fontSize: 16,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: "#1460F2",
    marginBottom: 10,
  },
  detailBox: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderColor: "#EEE",
  },
  col: {
    width: "48%",
  },
  label: {
    fontSize: 12,
    color: "#999",
  },
  value: {
    marginTop: 4,
    fontSize: 13,
    fontWeight: "600",
    color: "#444",
  },
  row2: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 15,
    marginBottom: 10,
  },
  row2Col: {
    flex: 1,
  },
  bigValue: {
    fontSize: 16,
    fontWeight: "700",
    marginTop: 3,
    color: "#444",
  },
  closeWrap: {
    marginTop: 20,
    padding: 15,
    alignItems: "center",
  },
  closeText: {
    textAlign: "center",
    fontSize: 15,
    color: "red",
    marginTop: 8,
    fontWeight: "600",
  },
});
