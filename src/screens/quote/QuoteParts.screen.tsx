import React, { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
} from "react-native";
import QuoteSummary from "./QuoteSummary.screen";
import { useNavigation } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";
import { RootStackParamList } from "../../navigator/type";

type ItemType = { name: string; qty: number, price: number };
type CategoryType = { title: string; items: ItemType[] };

export default function QuotePartsScreen({navigation, route}: any) {
  const [activeTab, setActiveTab] = useState<"Parts"  | "Repair" | "Service">("Parts");
  const [openCategory, setOpenCategory] = useState<string | null>("Basic Filters");
  const [popupVisible, setPopupVisible] = useState(false);
const [selectedItems, setSelectedItems] = useState<any[]>([]);
const complaintId = route.params?.complaintId;  
console.log("QuoteParts Screen Complaint ID:", complaintId);
type RootNav = StackNavigationProp<RootStackParamList>;
                      const nav = useNavigation<RootNav>()


  // Data divided according to tabs
  const TAB_DATA: Record<string, CategoryType[]> = {
    Parts: [
      {
        title: "Basic Filters",
        items: [
          { name: "Spun Filter", qty: 0, price: 10 },
          { name: "Pre Filter Bowl", qty: 0, price: 10 },
          { name: "Sediment Filter", qty: 0, price: 10 },
          { name: "Pre Carbon Filter", qty: 0, price: 10 },
          { name: "Post Carbon Filter", qty: 0, price: 10 },
          { name: "Inline Filter Set", qty: 0, price: 10 },
          { name: "UF Big Filter", qty: 0, price: 10 },
          { name: "UF Small Filter", qty: 0, price: 10 },
          { name: "RO Membrane", qty: 0, price: 10 },
          { name: "Alkaline Filter", qty: 0, price: 10 },
        ],
      },
      {
        title: "Additional Filters",
        items: [
          { name: "Copper Filter", qty: 0, price: 10 },
          { name: "Magnesium Filter", qty: 0, price: 10 },
          { name: "Zinc Filter", qty: 0, price: 10 },
          { name: "Calcium Filter", qty: 0, price: 10 },
        ],
      },
      {
        title: "Electrical Components",
        items: [
          { name: "Booster Pump", qty: 0, price: 10 },
          { name: "UV Lamp", qty: 0, price: 10 },
          { name: "TDS Controller", qty: 0, price: 10 },
          { name: "Power Supply Unit (SMPS)", qty: 0, price: 10 },
          { name: "Float Switch", qty: 0, price: 10 },
          { name: "Solenoid Valve (SV)", qty: 0, price: 10 },
        ],
      },
      {
        title: "Other Items",
        items: [
          { name: "Pump Head", qty: 0, price: 10 },
          { name: "Electrical Wire Changes", qty: 0, price: 10 },
        ],
      },
    ],

    Repair: [
      {
        title: "Pipe & Fittings",
        items: [
          { name: "Booster Pump Repair", qty: 0, price: 10 },
          { name: "Pump Head Repair", qty: 0, price: 10 },
          { name: "Electrical Wire Repair", qty: 0, price: 10 },
        ],
      },
    ],

    Service: [
      {
        title: "Core",
        items: [
          { name: "Installation", qty: 0, price: 10 },
          { name: "Uninstallation", qty: 0, price: 10 },
          { name: "Basic Check-up", qty: 0, price: 10 },
        ],
      },
    ],
  };

  const [categories, setCategories] = useState(TAB_DATA);

  const handleConfirm = () => {
  const list: any[] = [];

  Object.keys(categories).forEach((tab) => {
    categories[tab].forEach((cat) => {
      cat.items.forEach((item) => {
        if (item.qty > 0) {
          list.push({
            name: item.name,
            qty: item.qty,
            price: item.price,
            category: cat.title,
          });
        }
      });
    });
  });

  setSelectedItems(list);
  setPopupVisible(true);  // OPEN POPUP
};


  const updateQty = (tab: string, catIndex: number, itemIndex: number, change: number) => {
    setCategories((prev) => {
      const updated = { ...prev };
      let qty = updated[tab][catIndex].items[itemIndex].qty + change;

      if (qty < 0) qty = 0;
      updated[tab][catIndex].items[itemIndex].qty = qty;

      return updated;
    });
  };

  // const handleConfirm = () => {
  //   const selectedItems: any[] = [];

  //   Object.keys(categories).forEach((tab) => {
  //     categories[tab].forEach((cat) => {
  //       cat.items.forEach((item) => {
  //         if (item.qty > 0) {
  //           selectedItems.push({
  //             name: item.name,
  //             qty: item.qty,
  //             category: cat.title,
  //             price: item.price,
  //           });
  //         }
  //       });
  //     });
  //   });

  //   navigation.navigate("QuoteSummary", { items: selectedItems });
  // };

  return (
    <View style={styles.container}>
      <Text style={styles.pageTitle}>Quote Creation</Text>

      {/* TOP TABS */}
      <View style={styles.tabsRow}>
        {["Parts" ,"Repair" ,"Service"].map((tab) => (
          <TouchableOpacity
            key={tab}
            onPress={() => setActiveTab(tab as any)}
            style={[
              styles.tabBtn,
              activeTab === tab && styles.tabActive,
            ]}
          >
            <Text
              style={[
                styles.tabText,
                activeTab === tab && styles.tabTextActive,
              ]}
            >
              {tab}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* TAB CONTENT */}
      <ScrollView style={{ marginTop: 14 }}>
        {categories[activeTab].map((cat, catIndex) => (
          <View key={cat.title} style={styles.categoryCard}>
            {/* Accordion Header */}
            <TouchableOpacity
              style={styles.categoryHeader}
              onPress={() =>
                setOpenCategory(openCategory === cat.title ? null : cat.title)
              }
            >
              <Text style={styles.categoryTitle}>{cat.title}</Text>
              <Text style={styles.arrow}>
                {openCategory === cat.title ? "▲" : "▼"}
              </Text>
            </TouchableOpacity>

            {/* Items */}
            {openCategory === cat.title && (
              <View style={{ marginTop: 10 }}>
                {cat.items.map((item, itemIndex) => (
                  <View key={item.name} style={styles.itemRow}>
                    <Text style={styles.itemName}>{item.name}</Text>

                    <View style={styles.counterBox}>
                      <TouchableOpacity
                        style={styles.counterBtn}
                        onPress={() => updateQty(activeTab, catIndex, itemIndex, -1)}
                      >
                        <Text style={styles.counterText}>-</Text>
                      </TouchableOpacity>

                      <Text style={styles.qtyText}>{item.qty}</Text>

                      <TouchableOpacity
                        style={styles.counterBtn}
                        onPress={() => updateQty(activeTab, catIndex, itemIndex, 1)}
                      >
                        <Text style={styles.counterText}>+</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                ))}
              </View>
            )}
          </View>
        ))}
      </ScrollView>

      {/* Button */}
      <TouchableOpacity style={styles.btn} onPress={handleConfirm}>
        <Text style={styles.btnText}>Confirm Quote</Text>
      </TouchableOpacity>

      <QuoteSummary
      items={selectedItems}
      onQtyChange={(updated) => console.log("Updated Qty →", updated)}
      onDelete={(updated) => console.log("After Delete →", updated)}
      onComplete={(finalList) => console.log("Completed Payment →", finalList)}
      visible={popupVisible}
      onClose={() => {nav.navigate("Main", { screen: "Complaints", params: {complaintId} }); setPopupVisible(false);}
      }
    />

    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingTop: 40, paddingHorizontal: 8, backgroundColor: "#F7F7F7" },
  pageTitle: { fontSize: 20, fontWeight: "600", color: "#222" },

  /* TABS */
  tabsRow: {
    flexDirection: "row",
    gap: 10,
    marginTop: 14,
  },
  tabBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: "#E8E8E8",
    alignItems: "center",
  },
  tabActive: {
    backgroundColor: "#000",
  },
  tabText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#555",
  },
  tabTextActive: {
    color: "#fff",
  },

  categoryCard: {
    backgroundColor: "#fff",
    padding: 14,
    borderRadius: 12,
    marginBottom: 14,
    elevation: 2,
  },

  categoryHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  categoryTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#111",
  },

  arrow: {
    fontSize: 16,
    color: "#555",
  },

  itemRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderColor: "#eee",
  },

  itemName: {
    width: "65%",
    fontSize: 15,
    color: "#333",
  },

  counterBox: {
    flexDirection: "row",
    backgroundColor: "#f1f1f1",
    paddingHorizontal: 10,
    borderRadius: 8,
    alignItems: "center",
  },

  counterBtn: {
    paddingHorizontal: 10,
    paddingVertical: 4,
  },

  counterText: {
    fontSize: 20,
    fontWeight: "bold",
  },

  qtyText: {
    fontSize: 16,
    fontWeight: "600",
    marginHorizontal: 10,
  },

  btn: {
    backgroundColor: "#000",
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 8,
  },

  btnText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
});
