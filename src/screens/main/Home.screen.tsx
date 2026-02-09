import React from "react";
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  ScrollView,
} from "react-native";
// import Icon from "react-native-vector-icons/Feather";
import { useNavigation } from "@react-navigation/native";
import { MainStackParamList } from "../../navigator/type";
import { StackScreenProps } from "@react-navigation/stack";

type HomeScreenProps = StackScreenProps<MainStackParamList, "Home">;


export const HomeScreen:React.FC<HomeScreenProps> = ({navigation, route})=> {
  // const navigation = useNavigation<MainStackParamList>();

  const data = route.params;
  console.log("Home Screen Params:", data);

const goToComplaints = () => {
  navigation.navigate("Complaints", {complaintId: undefined}); // your screen name
};

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.welcomeText}>Welcome,</Text>
          <Text style={styles.nameText}>{data.name}</Text>
        </View>

        <View style={styles.headerRight}>
          {/* Initial Badge */}
          {/* <View style={styles.badge}>
            <Text style={styles.badgeText}>M</Text>
          </View> */}

          {/* Profile Image */}
            <Image
              source={data.profileImage
      ? { uri: data.profileImage }
      : require("../../assets/default_avatar.png")} // replace with your image
              style={styles.profile}
            />
        </View>
      </View>

      {/* Earning Card */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Total Earnings</Text>
        <Text style={styles.earningsAmount}>₹{data.total}</Text>

        <View style={styles.row}>
          <View>
            <Text style={styles.smallText}>Today</Text>
            <View style={{flexDirection: "row", flex:0, alignItems: "center"}}>
              <Text style={styles.todayEarning}>₹{data.todaysEarning}</Text>
              <Image style={{height: 25,width: 25, resizeMode: "contain",marginLeft: 5}}source={require("../../assets/positiveGraph.png")}/>
            </View>
          </View>

          <View>
            <Text style={styles.smallText}>Next payout</Text>
            <View style={styles.payoutRow}>
              
              <View style={{flexDirection: "row", flex:0, alignItems: "center"}}>
              <Text style={styles.payoutText}>Thursday, Dec 21</Text>
              <Image style={{height: 25,width: 25, resizeMode: "contain",marginLeft: 5}}source={require("../../assets/cal.png")}/>
            </View>
              {/* <Icon name="alert-circle" size={16} color="red" /> */}
            </View>
          </View>
        </View>
      </View>

      {/* Task Card */}
      <TouchableOpacity style={styles.card} onPress={goToComplaints}>
        <View style={styles.rowBetween}>
          <View>
            <Text style={styles.smallText}>Task Available</Text>
            <Text style={styles.taskCount}>{data.totalTask} Task</Text>
          </View>

        <Image source={require("../../assets/arrow.png")} style={{height: 50, width:50, resizeMode:"contain"}}/>
          {/*<Icon name="arrow-right" size={28} color="black" />*/}
        </View>

        {/* Map thumbnail */}
        <Image
          source={require("../../assets/map.png")}
          style={styles.mapImage}
          resizeMode="cover"
        />
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F3F4F6",
    padding: 20,
    // marginTop:50
  },

  /* Header */
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 15,
    marginBottom: 20,
    paddingHorizontal: 18,
  },
  welcomeText: {
    color: "#999",
    fontSize: 24,
    fontFamily: "DMSans-Bold",
    fontWeight: "600",
    letterSpacing: -0.75,  
  },
  nameText: {
    fontSize: 24,
    fontFamily: "DMSans-Bold",
    fontWeight: "700",
    letterSpacing: -0.75
  },
  headerRight: {
    flexDirection: "row",
    alignItems: "center",
  },
  badge: {
    height: 42,
    width: 42,
    backgroundColor: "#FFD235",
    borderRadius: 50,
    justifyContent: "center",
    alignItems: "center",
    marginRight: -20,
  },
  badgeText: {
    fontWeight: "700",
    fontSize: 18,
  },
  profile: {
    width: 50,
    height: 50,
    resizeMode: "contain",
    borderRadius: 50,
  },

  /* Cards */
  card: {
    backgroundColor: "#fff",
    padding: 18,
    borderRadius: 16,
    marginBottom: 20,
    shadowColor: "#000",
    shadowOpacity: 0.07,
    shadowOffset: { width: 0, height: 3 },
    shadowRadius: 6,
    elevation: 3,
  },
  cardTitle: {
    fontSize: 18,
    fontFamily: "DMSans-Medium",
    fontWeight: "600",
    letterSpacing: -0.75,
    color: "#B7B7B7",
  },
  earningsAmount: {
    fontSize: 28,
    fontFamily: "DMSans-Medium",
    fontWeight: "700",
    letterSpacing: -0.75,
    marginTop: 5,
  },

  /* Text Rows */
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 15,
  },
  smallText: {
    fontSize: 18,
    fontFamily: "DMSans-Medium",
    fontWeight: "600",
    letterSpacing: -0.75,
    color: "#B7B7B7",
  },
  todayEarning: {
    fontSize: 20,
    marginTop: 3,
    color: "#2FAD63",
    fontFamily: "DMSans-Bold",
    fontWeight: "600",
    letterSpacing: -0.75,
  },
  payoutRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 3,
  },
  payoutText: {
    fontSize: 20,
    fontFamily: "DMSans-Bold",
    fontWeight: "600",
    letterSpacing: -0.75,
    marginRight: 6,
  },

  /* Task section */
  rowBetween: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  taskCount: {
    fontSize: 35,
    fontFamily: "DMSans-Bold",
    fontWeight: "700",
    letterSpacing: -0.75,
    marginTop: 2,
  },

  /* Map */
  mapImage: {
    width: "100%",
    height: 120,
    borderRadius: 12,
    marginTop: 12,
  },
});

export default HomeScreen;
