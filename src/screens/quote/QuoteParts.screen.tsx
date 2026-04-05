import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
} from "react-native";
import QuoteSummary from "./QuoteSummary.screen";
import { useNavigation, CommonActions } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";
import { RootStackParamList } from "../../navigator/type";
import CMSService from "../../services/CMS.service";
import ComplaintService from "../../services/Complaint.service";
import api from "../../config/api.config";

type ItemType = { documentId: string; name: string; qty: number, price: number };
type CategoryType = { title: string; items: ItemType[] };

export default function QuotePartsScreen({ navigation, route }: any) {
  const [activeTab, setActiveTab] = useState<"Parts" | "Repair" | "Service">("Parts");
  const [openCategory, setOpenCategory] = useState<string | null>(null);
  const [popupVisible, setPopupVisible] = useState(false);
  const [selectedItems, setSelectedItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [categories, setCategories] = useState<Record<string, CategoryType[]>>({
    Parts: [],
    Repair: [],
    Service: [],
  });
  const [coveredPartIds, setCoveredPartIds] = useState<Set<string>>(new Set());

  const complaintId = route.params?.complaintId;
  console.log("QuoteParts Screen Complaint ID:", complaintId);
  type RootNav = StackNavigationProp<RootStackParamList>;
  const nav = useNavigation<RootNav>()


  // Fetch parts from Strapi on mount
  useEffect(() => {
    loadPartsData();
  }, []);

  const loadPartsData = async () => {
    try {
      setLoading(true);

      // 1. Fetch parts
      const [partsData, repairData, serviceData] = await Promise.all([
        CMSService.getPartsGroupedByType('Parts'),
        CMSService.getPartsGroupedByType('Repair'),
        CMSService.getPartsGroupedByType('Service'),
      ]);

      const localCoveredIds = new Set<string>();

      // 2. Fetch complaint -> subscription info
      if (complaintId) {
        try {
          const res = await ComplaintService.getComplaintById(complaintId);
          const complaint = res?.data?.complaint;
          if (complaint && complaint.subscriptionId) {
            // Fetch subscription from backend to get the plan snapshot
            const subId = typeof complaint.subscriptionId === 'object' ? complaint.subscriptionId._id : complaint.subscriptionId;
            const subRes = await api.get(`/subscription/${subId}`);
            const planSnapshot = subRes.data?.data?.plan_snapshot;
            
            if (planSnapshot && planSnapshot.serviceMapping) {
              // Get mapping for the CURRENT service visit
              const currentMapping = planSnapshot.serviceMapping.find((m: any) => m.usageIndex === complaint.serviceIndex);
              
              if (currentMapping && currentMapping.parts) {
                currentMapping.parts.forEach((p: any) => {
                  // The part ID could be documentId or id depending on population
                  const partId = p.documentId || p.id;
                  if (partId) localCoveredIds.add(partId.toString());
                });
              }
            }
          }
        } catch (err) {
          console.error("Failed to load subscription coverage:", err);
        }
      }
      setCoveredPartIds(localCoveredIds);

      // Transform to CategoryType format and apply subscription zero-pricing
      const transformToCategories = (data: Record<string, any[]>): CategoryType[] => {
        return Object.entries(data).map(([category, items]) => ({
          title: category,
          items: items.map(item => {
            const isCovered = localCoveredIds.has(item.documentId);
            return {
              ...item,
              price: isCovered ? 0 : item.price,
              qty: isCovered ? 1 : 0, // Auto-select covered items with qty=1
              isCovered,
            };
          })
        }));
      };

      setCategories({
        Parts: transformToCategories(partsData),
        Repair: transformToCategories(repairData),
        Service: transformToCategories(serviceData),
      });

      // Open first category if available
      if (transformToCategories(partsData).length > 0) {
        setOpenCategory(transformToCategories(partsData)[0].title);
      }
    } catch (error) {
      console.error('Failed to load parts from CMS:', error);
      // You might want to show an error message to the user here
    } finally {
      setLoading(false);
    }
  };

  const handleConfirm = () => {
    const list: any[] = [];

    Object.keys(categories).forEach((tab) => {
      categories[tab].forEach((cat) => {
        cat.items.forEach((item) => {
          if (item.qty > 0) {
            list.push({
              documentId: item.documentId, // Strapi part ID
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
      const item = updated[tab][catIndex].items[itemIndex];
      // Disallow changing qty for subscription-covered items
      if ((item as any).isCovered) return prev;
      let qty = item.qty + change;
      if (qty < 0) qty = 0;
      updated[tab][catIndex].items[itemIndex].qty = qty;
      return updated;
    });
  };



  return (
    <View style={styles.container}>
      <Text style={styles.pageTitle}>Quote Creation</Text>

      {loading ? (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <ActivityIndicator size="large" color="#000" />
          <Text style={{ marginTop: 10, color: '#666' }}>Loading parts from CMS...</Text>
        </View>
      ) : (
        <>
          {/* TOP TABS */}
          <View style={styles.tabsRow}>
            {["Parts", "Repair", "Service"].map((tab) => (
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
                    {cat.items.map((item, itemIndex) => {
                      const isCovered = (item as any).isCovered;
                      return (
                        <View key={item.name} style={[styles.itemRow, isCovered && styles.itemRowCovered]}>
                          <View style={{ flex: 1 }}>
                            <Text style={styles.itemName}>{item.name}</Text>
                            {isCovered && (
                              <View style={styles.subscriptionBadge}>
                                <Text style={styles.subscriptionBadgeText}>✓ Subscription · Free</Text>
                              </View>
                            )}
                          </View>

                          {isCovered ? (
                            <Text style={styles.coveredPriceText}>₹0</Text>
                          ) : (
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
                          )}
                        </View>
                      );
                    })}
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
            complaintId={complaintId}
            onQtyChange={(updated) => console.log("Updated Qty →", updated)}
            onDelete={(updated) => console.log("After Delete →", updated)}
            onComplete={(finalList) => console.log("Completed Payment →", finalList)}
            visible={popupVisible}
            onClose={() => {
              setPopupVisible(false);
              nav.dispatch(
                CommonActions.reset({
                  index: 0,
                  routes: [
                    {
                      name: "Main",
                      state: {
                        routes: [{ name: "Complaints", params: { complaintId } }],
                      },
                    },
                  ],
                })
              );
            }}
          />

        </>
      )}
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
    alignItems: "center",
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderColor: "#eee",
  },
  itemRowCovered: {
    backgroundColor: "#F0FDF4",
    borderRadius: 8,
    paddingHorizontal: 8,
    marginVertical: 2,
  },
  subscriptionBadge: {
    marginTop: 3,
    backgroundColor: "#DCFCE7",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 20,
    alignSelf: "flex-start",
  },
  subscriptionBadgeText: {
    fontSize: 11,
    fontWeight: "600",
    color: "#16A34A",
  },
  coveredPriceText: {
    fontSize: 15,
    fontWeight: "700",
    color: "#16A34A",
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
