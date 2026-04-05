import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from "react-native";
import { useRoute, useNavigation } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";
import { RootStackParamList } from "../../navigator/type";
import ComplaintService from "../../services/Complaint.service";
import CMSService from "../../services/CMS.service";
import api from "../../config/api.config";

interface PartItem {
  id: string;
  name: string;
  price: number;
  description?: string;
  category?: string;
}

interface Quote {
  _id: string;
  items: string[]; // Strapi part IDs
  total: number;
}

interface Complaint {
  _id: string;
  stage: string;
  quote?: Quote | string;
}

type RootNav = StackNavigationProp<RootStackParamList>;

const ApprovedQuoteScreen = () => {
  const route = useRoute<any>();
  const navigation = useNavigation<RootNav>();
  const complaintId = route.params?.complaintId;
  
  const [loading, setLoading] = useState(true);
  const [quote, setQuote] = useState<Quote | null>(null);
  const [complaint, setComplaint] = useState<Complaint | null>(null);
  const [isApproved, setIsApproved] = useState(false);
  const [quoteItems, setQuoteItems] = useState<PartItem[]>([]);

  useEffect(() => {
    if (complaintId) {
      fetchQuoteData();
    }
  }, [complaintId]);

  const fetchPartDetails = async (partIds: any[]) => {
    try {
      // Fetch all parts and services
      const [partsData, repairData, serviceData, allServices] = await Promise.all([
        CMSService.getPartsGroupedByType('Parts'),
        CMSService.getPartsGroupedByType('Repair'),
        CMSService.getPartsGroupedByType('Service'),
        CMSService.getServices(),
      ]);
      
      const allParts: PartItem[] = [];
      Object.values(partsData).forEach(categoryParts => {
        allParts.push(...categoryParts);
      });
      Object.values(repairData).forEach(categoryParts => {
        allParts.push(...categoryParts);
      });
      Object.values(serviceData).forEach(categoryParts => {
        allParts.push(...categoryParts);
      });
      
      // Also add services
      if (allServices && allServices.length > 0) {
        allServices.forEach((service: any) => {
          allParts.push({
            id: service.documentId,
            name: service.name,
            price: service.face_value || 0,
            description: service.description,
          });
        });
      }
      
      // Map the IDs into full items (with fallbacks)
      const mappedParts = partIds.map((idToMatch: any) => {
          const actualId = typeof idToMatch === 'object' ? idToMatch._id || idToMatch.documentId : idToMatch;
          const found = allParts.find(part => part.id === actualId);
          if (found) return found;
          
          // Fallback if not found in CMS
          if (typeof idToMatch === 'object') {
            return {
              id: actualId,
              name: idToMatch.name || `Item ID: ${actualId}`,
              price: idToMatch.price || 0
            };
          }
          return {
            id: actualId,
            name: `Item ID: ${actualId}`,
            price: 0
          };
      });
      
      setQuoteItems(mappedParts);
    } catch (error) {
      console.error("Failed to fetch part details:", error);
      // Set empty array on error
      setQuoteItems([]);
    }
  };

  const fetchQuoteData = async () => {
    try {
      setLoading(true);
      // Use direct api.get to bypass the 5-minute stale cache
      const response = await api.get(`/complaint/${complaintId}`);
      console.log("[ApprovedQuote] raw response:", JSON.stringify(response.data, null, 2));
      const complaintData = response.data?.data?.complaint;
      
      console.log("[ApprovedQuote] complaintData:", JSON.stringify(complaintData, null, 2));
      
      if (complaintData) {
        setComplaint(complaintData);
        
        // Check if quote is populated or just an ID
        let quoteData: Quote | null = null;
        if (complaintData.quote) {
          if (typeof complaintData.quote === 'string') {
            // Quote is just an ID, fetch it directly
            console.log("[ApprovedQuote] quote is ID, fetching:", complaintData.quote);
            const quoteResponse = await api.get(`/quote/${complaintData.quote}`);
            console.log("[ApprovedQuote] quoteResponse:", JSON.stringify(quoteResponse.data, null, 2));
            quoteData = quoteResponse.data?.data?.quote;
          } else {
            // Quote is already populated
            console.log("[ApprovedQuote] quote is populated:", JSON.stringify(complaintData.quote, null, 2));
            quoteData = complaintData.quote;
          }
        } else {
          console.log("[ApprovedQuote] No quote on complaintData");
        }
        
        setQuote(quoteData);
        
        // Determine if quote is approved
        setIsApproved(complaintData.stage === "PAYMENT" || complaintData.stage === "COMPLETED");
        
        // Fetch part details from Strapi CMS if quote has items
        if (quoteData && quoteData.items && quoteData.items.length > 0) {
          console.log("[ApprovedQuote] fetching part details for items:", quoteData.items);
          await fetchPartDetails(quoteData.items);
        } else {
          console.log("[ApprovedQuote] No items in quoteData to fetch");
        }
      }
    } catch (error) {
      console.error("Failed to fetch quote data:", error);
      Alert.alert("Error", "Failed to load quote data");
    } finally {
      setLoading(false);
    }
  };

  const handleCollectPayment = async () => {
    try {
      // Navigate to payment screen
      navigation.navigate("Quote", {
        screen: "Payment",
        params: { complaintId },
      });
    } catch (error) {
      console.error("Failed to collect payment:", error);
      Alert.alert("Error", "Failed to collect payment");
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#000" />
        <Text style={styles.loadingText}>Loading quote...</Text>
      </View>
    );
  }

  if (!quote || !quote.items || quote.items.length === 0) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>Quote</Text>
        </View>
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>No quote items found</Text>
        </View>
      </View>
    );
  }

  const totalItems = quoteItems.length > 0 ? quoteItems.length : quote.items.length;

  return (
    <View style={styles.container}>
      {/* Status Bar - Placeholder (handled by system on real device) */}
      
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Quote</Text>
      </View>

      {/* Approved Item Header */}
      <View style={styles.approvedItemHeader}>
        <Text style={styles.approvedItemLabel}>Quote Item</Text>
        <Text style={styles.itemCounter}>{totalItems}/{totalItems}</Text>
      </View>

      {/* Items List */}
      <ScrollView 
        style={styles.itemsList}
        contentContainerStyle={styles.itemsListContent}
        showsVerticalScrollIndicator={false}
      >
        {quoteItems.length > 0 ? (
          quoteItems.map((item, index) => (
            <View key={item.id || index} style={styles.itemContainer}>
              <View style={styles.itemContent}>
                <View style={styles.itemHeader}>
                  <View style={styles.itemLeftSection}>
                    <View style={styles.itemImagePlaceholder} />
                    <View style={styles.itemTextContainer}>
                      <Text style={styles.itemName}>{item.name}</Text>
                      <Text style={styles.itemDescription}>
                        {item.description || "No description provided"}
                      </Text>
                    </View>
                  </View>
                </View>
                
                <View style={styles.valueFieldContainer}>
                  <View style={styles.valueField}>
                    <Text style={styles.valueText}>₹{item.price}</Text>
                  </View>
                </View>
              </View>
            </View>
          ))
        ) : (
          quote.items.map((item: any, index: number) => {
            const actualId = typeof item === 'object' ? item._id : item;
            const actualName = typeof item === 'object' ? item.name : `Item ID: ${actualId}`;
            const actualPrice = typeof item === 'object' ? item.price : 0;
            return (
            <View key={actualId || index} style={styles.itemContainer}>
              <View style={styles.itemContent}>
                <View style={styles.itemHeader}>
                  <View style={styles.itemLeftSection}>
                    <View style={styles.itemImagePlaceholder} />
                    <View style={styles.itemTextContainer}>
                      <Text style={styles.itemName}>{actualName}</Text>
                      <Text style={styles.itemDescription}>
                        No description provided
                      </Text>
                    </View>
                  </View>
                </View>
                
                <View style={styles.valueFieldContainer}>
                  <View style={styles.valueField}>
                    <Text style={styles.valueText}>₹{actualPrice}</Text>
                  </View>
                </View>
              </View>
            </View>
            );
          })
        )}
      </ScrollView>

      {/* Quote Total Summary Block */}
      <View style={[styles.totalBlock, { marginBottom: isApproved ? 120 : 30 }]}>
        <Text style={styles.totalLabel}>Total Amount:</Text>
        <Text style={styles.totalAmount}>₹{quote.total || 0}</Text>
      </View>

      {/* Collect Payment Button - Only show if approved */}
      {isApproved && (
        <TouchableOpacity 
          style={styles.collectPaymentButton}
          onPress={handleCollectPayment}
        >
          <Text style={styles.collectPaymentText}>Collect Payment</Text>
        </TouchableOpacity>
      )}
    </View>
  );
};

export default ApprovedQuoteScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: "100%",
    backgroundColor: "#FFFFFF",
  },
  
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
  },
  
  loadingText: {
    marginTop: 10,
    fontSize: 14,
    color: "#666",
  },
  
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  
  emptyText: {
    fontSize: 16,
    color: "#666",
  },
  
  header: {
    width: "100%",
    alignItems: "center",
    marginTop: 83,
    marginBottom: 11,
  },
  
  title: {
    fontFamily: "DM Sans",
    fontStyle: "normal",
    fontWeight: "700",
    fontSize: 24,
    lineHeight: 31,
    letterSpacing: -0.03,
    color: "#000000",
  },
  
  approvedItemHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 57,
    marginBottom: 7,
  },
  
  approvedItemLabel: {
    fontFamily: "DM Sans",
    fontStyle: "normal",
    fontWeight: "600",
    fontSize: 24,
    lineHeight: 31,
    letterSpacing: -0.03,
    color: "#B7B7B7",
  },
  
  itemCounter: {
    fontFamily: "DM Sans",
    fontStyle: "normal",
    fontWeight: "500",
    fontSize: 24,
    lineHeight: 31,
    letterSpacing: -0.03,
    color: "#B7B7B7",
  },
  
  itemsList: {
    flex: 1,
    paddingHorizontal: 37,
  },
  
  itemsListContent: {
    paddingTop: 10,
    paddingBottom: 20,
  },
  
  itemContainer: {
    marginBottom: 5,
  },
  
  itemContent: {
    padding: 10,
  },
  
  itemHeader: {
    marginBottom: 10,
  },
  
  itemLeftSection: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  
  itemImagePlaceholder: {
    width: 45,
    height: 45,
    backgroundColor: "#D9D9D9",
    borderRadius: 8,
  },
  
  itemTextContainer: {
    flex: 1,
  },
  
  itemName: {
    fontFamily: "DM Sans",
    fontStyle: "normal",
    fontWeight: "700",
    fontSize: 14,
    lineHeight: 18,
    letterSpacing: -0.03,
    color: "#000000",
    marginBottom: 2,
  },
  
  itemDescription: {
    fontFamily: "DM Sans",
    fontStyle: "normal",
    fontWeight: "500",
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: -0.03,
    color: "#B7B7B7",
  },
  
  valueFieldContainer: {
    alignItems: "center",
    paddingHorizontal: 55,
    marginTop: 10,
  },
  
  valueField: {
    width: 165,
    height: 30.87,
    backgroundColor: "#FFFFFF",
    borderWidth: 0.857375,
    borderColor: "#D9D9D9",
    borderRadius: 6.859,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 8.57375,
  },
  
  valueText: {
    fontFamily: "DM Sans",
    fontStyle: "normal",
    fontWeight: "700",
    fontSize: 17.1475,
    lineHeight: 22,
    color: "#000000",
  },
  
  collectPaymentButton: {
    position: "absolute",
    bottom: 52,
    left: 32,
    right: 32,
    height: 51,
    backgroundColor: "#000000",
    borderRadius: 8,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    padding: 10,
  },
  
  collectPaymentText: {
    fontFamily: "DM Sans",
    fontStyle: "normal",
    fontWeight: "700",
    fontSize: 16.5,
    lineHeight: 21,
    letterSpacing: -0.03,
    color: "#FFFFFF",
  },
  
  totalBlock: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 25,
    paddingVertical: 15,
    backgroundColor: '#F5F5F5',
    marginHorizontal: 37,
    borderRadius: 8,
    marginTop: 10,
  },
  
  totalLabel: {
    fontFamily: "DM Sans",
    fontWeight: "600",
    fontSize: 18,
    color: "#000000",
  },
  
  totalAmount: {
    fontFamily: "DM Sans",
    fontWeight: "700",
    fontSize: 18,
    color: "#22C55E",
  },
});

