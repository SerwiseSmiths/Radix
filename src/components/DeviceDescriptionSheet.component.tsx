import React, { useEffect, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  Dimensions,
  ScrollView,
  Animated,
} from "react-native";

const { height } = Dimensions.get("window");

const fallbackImage = require("../assets/Images/Applineces/ro.png");

import { horizontalScale as hs, verticalScale as vs, moderateScale as ms } from "../utils/matrix.utils";

interface DeviceDescriptionSheetProps {
  device: any;
  onClose: () => void;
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

  const animStyle = {
    transform: [{ translateY }],
  };

  // extract data
  const basic = device?.description?.basic;
  const extra = device?.description?.additional;

  // Calculate age from createdAt
  const calculateAge = (createdAt: string) => {
    if (!createdAt) return "0";
    const createdDate = new Date(createdAt);
    const currentDate = new Date();

    let years = currentDate.getFullYear() - createdDate.getFullYear();
    const m = currentDate.getMonth() - createdDate.getMonth();
    if (m < 0 || (m === 0 && currentDate.getDate() < createdDate.getDate())) {
      years--;
    }
    return Math.max(0, years).toString();
  };

  const age = calculateAge(device?.createdAt);

  const iconSource = device?.deviceType?.iconUrl ? { uri: device.deviceType.iconUrl } : fallbackImage;

  const basicTechStr = basic ? Object.keys(basic).filter(k => basic[k]).join(", ") : "Spun Filter, Basic Filtration Set, Ultra Violation, Reverse Osmosis";
  const additionalTechStr = extra ? Object.keys(extra).filter(k => extra[k]).join(", ") : "-";

  return (
    <Animated.View style={[styles.sheet, animStyle]}>
      {/* Top Handle */}
      <View style={styles.handleContainer}>
        <View style={styles.handleBar} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {/* Title */}
        <Text style={styles.mainTitle}>Appliance Profile</Text>

        {/* Illustration */}
        <Image
          source={iconSource}
          style={styles.image}
        />

        {/* BRAND STRIP */}
        <View style={styles.brandStripContainer}>
          <Text style={styles.brandStripText}>{device?.name || "KENT ULTRA WATER PURIFIER"}</Text>
        </View>

        {/* DETAILS SECTION */}
        <View style={styles.detailsSection}>
          <Text style={styles.sectionTitle}>DETAILS</Text>
          <View style={styles.detailDividerFull} />

          {/* Basic & Additional Tech Row */}
          <View style={styles.techRow}>
            <View style={styles.techColLeft}>
              <View style={styles.techHeaderRow}>
                <Text style={styles.techHeader}>BASIC</Text>
              </View>
              <Text style={styles.techValue}>{basicTechStr}</Text>
            </View>
            <View style={styles.verticalDivider} />
            <View style={styles.techColRight}>
              <View style={styles.techHeaderRow}>
                <Text style={styles.techHeader}>ADDITIONAL</Text>
              </View>
              <Text style={styles.techValue}>{additionalTechStr}</Text>
            </View>
          </View>

          {/* Stats Row */}
          <View style={styles.statsRow}>
            <View style={styles.statCol}>
              <Text style={styles.statLine1}>{age} year</Text>
              <Text style={styles.statLine2}>AGE</Text>
            </View>
            <View style={styles.verticalDividerSmall} />
            <View style={styles.statCol}>
              <Text style={styles.statLine1}>{device?.description?.storageCapacity || "12"} ltr</Text>
              <Text style={styles.statLine2}>STORAGE CAP.</Text>
            </View>
            <View style={styles.verticalDividerSmall} />
            <View style={styles.statCol}>
              <Text style={styles.statLine1}>{device?.description?.location || "Kitchen"}</Text>
              <Text style={styles.statLine2}>HOME LOCATION</Text>
            </View>
          </View>
        </View>

        <TouchableOpacity onPress={closeSheet} style={styles.closeBtnContainer}>
          <Text style={styles.closeBtnText}>X</Text>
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
    backgroundColor: "#FFFFFF",
    borderTopLeftRadius: hs(26),
    borderTopRightRadius: hs(26),
    elevation: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -5 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    zIndex: 1000
  },
  handleContainer: {
    alignItems: "center",
    paddingTop: vs(12),
    paddingBottom: vs(12),
  },
  handleBar: {
    width: hs(40),
    height: vs(5),
    backgroundColor: "#D9D9D9",
    borderRadius: 5,
    marginBottom: vs(5),
  },
  handleDotsContainer: {
    flexDirection: "row",
    gap: hs(4),
  },
  handleDotActive: {
    width: hs(16),
    height: vs(5),
    backgroundColor: "#D9D9D9",
    borderRadius: 4,
  },
  handleDot: {
    width: hs(5),
    height: vs(5),
    backgroundColor: "#D9D9D9",
    borderRadius: 4,
  },
  scrollContent: {
    paddingBottom: vs(40),
  },
  mainTitle: {
    fontFamily: "System",
    fontSize: hs(24),
    fontWeight: "700",
    color: "#000000",
    textAlign: "center",
    letterSpacing: -0.03 * 24,
    marginBottom: vs(10),
  },
  image: {
    width: hs(180),
    height: hs(180),
    alignSelf: "center",
    resizeMode: "contain",
  },

  // Horizontal Scroll for Service Dates
  serviceScrollContainer: {
    height: vs(110),
    marginBottom: vs(16),
  },
  serviceCardsContainer: {
    paddingHorizontal: hs(20),
    gap: hs(15),
    alignItems: "center",
  },
  serviceCard: {
    width: hs(270),
    height: vs(96),
    borderRadius: hs(10),
    borderWidth: 2,
    borderColor: "#000000",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: hs(16),
  },
  serviceCardGreen: {
    backgroundColor: "#57A00A",
  },
  serviceCardLight: {
    backgroundColor: "#F7F7F7",
  },

  // Green Card Text
  serviceTextContainer: {
    width: hs(150),
    justifyContent: "center",
  },
  serviceTextWhite: {
    fontFamily: "System",
    fontWeight: "600",
    fontSize: hs(17),
    color: "#FFFFFF",
    lineHeight: vs(21),
    letterSpacing: -0.03 * 18,
    textAlign: "center"
  },
  superscript: {
    fontSize: hs(11),
    lineHeight: vs(14),
  },

  // Second Card Text
  serviceTextContainerSecond: {
    width: hs(150),
    justifyContent: "center",
    alignItems: "center",
    gap: vs(4),
  },
  serviceTextBlack: {
    fontFamily: "System",
    fontWeight: "600",
    fontSize: hs(17),
    color: "#000000",
    lineHeight: vs(21),
    letterSpacing: -0.03 * 18,
    textAlign: "center"
  },
  rescheduleBtn: {
    paddingVertical: vs(2),
  },
  rescheduleText: {
    fontFamily: "System",
    fontWeight: "600",
    fontSize: hs(10),
    color: "#B7B7B7",
    letterSpacing: -0.03 * 10,
  },

  // Date Boxes
  dateBoxWhite: {
    width: hs(70),
    height: hs(70),
    backgroundColor: "#FFFFFF",
    borderRadius: hs(7.2),
    justifyContent: "center",
    alignItems: "center",
  },
  dateBoxBlack: {
    width: hs(70),
    height: hs(70),
    backgroundColor: "#000000",
    borderRadius: hs(7.2),
    justifyContent: "center",
    alignItems: "center",
  },
  dayTextGrey: {
    fontFamily: "System",
    fontWeight: "500",
    fontSize: hs(11),
    color: "#838383",
    marginTop: vs(-4),
  },
  bigDateBlack: {
    fontFamily: "System",
    fontWeight: "700",
    fontSize: hs(40),
    color: "#000000",
    lineHeight: hs(46),
    marginVertical: vs(-4),
  },
  bigDateWhite: {
    fontFamily: "System",
    fontWeight: "700",
    fontSize: hs(40),
    color: "#FFFFFF",
    lineHeight: hs(46),
    marginVertical: vs(-4),
  },
  monthYearBlack: {
    fontFamily: "System",
    fontWeight: "500",
    fontSize: hs(11),
    color: "#000000",
    marginBottom: vs(-2)
  },
  monthYearWhite: {
    fontFamily: "System",
    fontWeight: "500",
    fontSize: hs(11),
    color: "#FFFFFF",
    marginBottom: vs(-2)
  },

  // Brand Strip
  brandStripContainer: {
    width: "90%",
    alignSelf: "center",
    backgroundColor: "#1855E3",
    paddingVertical: vs(16),
    alignItems: "center",
    justifyContent: "center",
    marginBottom: vs(24),
  },
  brandStripText: {
    fontFamily: "System",
    fontWeight: "700",
    fontSize: hs(20),
    color: "#FFFFFF",
    textTransform: "uppercase",
  },

  // Details Section
  detailsSection: {
    paddingHorizontal: hs(20),
  },
  sectionTitle: {
    fontFamily: "System",
    fontWeight: "700",
    fontSize: hs(18),
    color: "#1855E3",
    textTransform: "uppercase",
    marginBottom: vs(8),
  },
  detailDividerFull: {
    height: 1,
    backgroundColor: "#000000",
    marginBottom: vs(16),
  },

  techRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: vs(20),
  },
  techColLeft: {
    flex: 1,
    paddingRight: hs(10),
  },
  techColRight: {
    flex: 1,
    paddingLeft: hs(20),
  },
  verticalDivider: {
    width: 1,
    backgroundColor: "#000000",
  },
  techHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: vs(6),
  },
  techHeader: {
    fontFamily: "System",
    fontWeight: "700",
    fontSize: hs(16),
    color: "#000000",
    textTransform: "uppercase",
  },
  techValue: {
    fontFamily: "System",
    fontWeight: "500",
    fontSize: hs(11),
    color: "#000000",
    lineHeight: vs(15),
  },

  statsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: vs(10),
    marginBottom: vs(20),
  },
  statCol: {
    flex: 1,
  },
  verticalDividerSmall: {
    width: 1,
    height: vs(34),
    backgroundColor: "#000000",
    marginHorizontal: hs(10),
  },
  statLine1: {
    fontFamily: "System",
    fontWeight: "700",
    fontSize: hs(16),
    color: "#000000",
  },
  statLine2: {
    fontFamily: "System",
    fontWeight: "500",
    fontSize: hs(10),
    color: "#000000",
    marginTop: vs(2),
  },

  closeBtnContainer: {
    marginTop: vs(15),
    paddingBottom: vs(20),
  },
   closeBtnText: {
    textAlign: "center",
    fontSize: hs(24),
    fontWeight: '700',
    color: "red",
    fontFamily: "System"
  }
});
