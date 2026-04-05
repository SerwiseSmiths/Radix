import React, { use, useEffect, useState } from "react";
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Image, Modal, Alert } from "react-native";
import SwipeButton from "rn-swipe-button";
import Icon from "react-native-vector-icons/Feather";
import api from "../../config/api.config";
import ComplaintService from "../../services/Complaint.service";
import { queryClient } from "../../lib/queryClient";

// import React, { useEffect, useState } from "react";
// import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Image } from "react-native";
// import SwipeButton from "rn-swipe-button";

interface QuoteItem {
  documentId: string; // Strapi part ID
  name: string;
  category: string;
  price: number;
  qty: number;
}

interface QuoteSummaryProps {
  items: QuoteItem[];
  complaintId: string; // Required complaintId
  onComplete?: (updatedItems: QuoteItem[]) => void;
  onQtyChange?: (updatedItems: QuoteItem[]) => void;
  onDelete?: (updatedItems: QuoteItem[]) => void;
  visible: boolean;
  onClose: () => void;
}

const QuoteSummary: React.FC<QuoteSummaryProps> = ({
  items,
  complaintId,
  onComplete,
  onQtyChange,
  onDelete,
  visible,
  onClose,
}) => {
  const [list, setList] = useState<QuoteItem[]>(items);
  const [completed, setCompleted] = useState(false);

  useEffect(() => {
    setList(items);
  }, [items]);


  const updateQty = (index: number, type: "inc" | "dec") => {
    let temp = [...list];
    if (type === "inc") temp[index].qty += 1;
    else if (type === "dec" && temp[index].qty > 0) temp[index].qty -= 1;

    setList(temp);
    onQtyChange && onQtyChange(temp);
  };


  const deleteItem = (index: number) => {
    let temp = [...list];
    temp.splice(index, 1);

    setList(temp);
    onDelete && onDelete(temp);

    if (temp.length === 0) {
      onClose();
    }
  };


  const handleComplete = async () => {
    try {
      setCompleted(true);

      // Calculate total from items
      const total = list.reduce((sum, item) => sum + (item.price * item.qty), 0);

      // Create quote with Strapi part IDs
      const quoteResponse = await api.post('/quote', {
        items: list.map(item => item.documentId), // Strapi part IDs
        total: total,
      });

      const quoteId = quoteResponse.data.data.quote._id;
      console.log('Quote created with Strapi part IDs, total:', total, 'ID:', quoteId);

      // Remove # symbol from complaintId if present
      const cleanComplaintId = complaintId.replace('#', '');

      // Link quote to complaint (this also updates stage to APPROVAL)
      await ComplaintService.addQuoteToComplaint(cleanComplaintId, quoteId);
      console.log('Quote added to complaint, stage updated to APPROVAL');

      // Invalidate home data to update task count
      queryClient.invalidateQueries({ queryKey: ["radix"] });

      // Call parent callback
      onComplete && onComplete(list);

      setTimeout(() => {
        onClose();  // Close popup
      }, 500);
    } catch (error: any) {
      console.error('Failed to submit quote:', error);
      Alert.alert('Error', 'Failed to submit quote. Please try again.');
      setCompleted(false); // Reset on error
    }
  };


  return (
    <Modal transparent visible={visible} animationType="slide">
      <View style={styles.container}>
        <View style={styles.card}>
          <Text style={styles.title}>Confirm Quote</Text>

          <ScrollView style={{ marginTop: 10 }}>
            {list.map((item, index) => (
              <View key={index} style={styles.row}>

                {/* LEFT */}
                <View style={styles.leftSection}>
                  <View style={styles.iconBox} />

                  <View>
                    <Text style={styles.itemName}>{item.name}</Text>
                    <Text style={styles.subText}>{item.category}</Text>

                    {/* Counter */}
                    <View style={styles.counterRow}>
                      <TouchableOpacity
                        style={styles.counterBtn}
                        onPress={() => updateQty(index, "dec")}
                      >
                        <Text style={styles.counterSymbol}>−</Text>
                      </TouchableOpacity>

                      <Text style={styles.counterValue}>{item.qty}</Text>

                      <TouchableOpacity
                        style={styles.counterBtn}
                        onPress={() => updateQty(index, "inc")}
                      >
                        <Text style={styles.counterSymbol}>+</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                </View>

                {/* RIGHT */}
                <View style={styles.rightSection}>
                  <TouchableOpacity onPress={() => deleteItem(index)}>
                    <Image
                      source={require("../../assets/dustbin.png")}
                      style={{ width: 20, height: 20, resizeMode: "contain" }}
                    />
                  </TouchableOpacity>

                  <Text style={styles.priceText}>₹{item.price}</Text>
                </View>
              </View>
            ))}
          </ScrollView>

          {/* SWIPE */}
          <View style={{ marginTop: 20 }}>
            {list.length === 0 ? (
              <TouchableOpacity style={[styles.completeBtn, { backgroundColor: "#ccc" }]} disabled>
                <Text style={styles.completeText}>No Services Selected</Text>
              </TouchableOpacity>
            ) : completed ? (
              <TouchableOpacity style={styles.completeBtn}>
                <Text style={styles.completeText}>Complete</Text>
              </TouchableOpacity>
            ) : (
              <SwipeButton
                height={55}
                swipeSuccessThreshold={70}
                title="Swipe to Right"
                titleStyles={styles.swipeText}
                railBackgroundColor="#ffffff"
                railFillBackgroundColor="#1F9B32"
                containerStyles={styles.swipeBox}
                thumbIconBackgroundColor="#1F9B32"
                thumbIconBorderColor="#1F9B32"
                thumbIconComponent={() => (
                  <View style={styles.swipeThumb}>
                    <Text style={styles.swipeIcon}>→</Text>
                  </View>
                )}
                onSwipeSuccess={handleComplete}
              />
            )}
          </View>
        </View>
      </View>
    </Modal>
  );
};

export default QuoteSummary;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    // paddingTop: 50,
    backgroundColor: "#F2F2F2",
  },

  card: {
    backgroundColor: "#fff",
    padding: 16,
    borderRadius: 20,
    flex: 1,
    elevation: 3,
  },

  title: {
    fontSize: 18,
    fontWeight: "700",
    textAlign: "center",
  },

  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderColor: "#eee",
  },

  leftSection: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    width: "65%",
  },

  iconBox: {
    width: 40,
    height: 40,
    borderRadius: 8,
    backgroundColor: "#E6E6E6",
  },

  itemName: {
    fontSize: 15,
    fontWeight: "700",
    color: "#222",
  },

  subText: {
    fontSize: 12,
    color: "#777",
    marginBottom: 8,
  },

  counterRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 15,
    marginTop: 4,
  },

  counterBtn: {
    width: 32,
    height: 32,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#000",
    justifyContent: "center",
    alignItems: "center",
  },

  counterSymbol: {
    fontSize: 18,
    fontWeight: "700",
    color: "#000",
  },

  counterValue: {
    fontSize: 18,
    fontWeight: "700",
    width: 25,
    textAlign: "center",
  },

  rightSection: {
    alignItems: "flex-end",
  },

  priceText: {
    fontSize: 18,
    fontWeight: "700",
    marginTop: 30,
    color: "#000",
  },

  swipeBox: {
    borderRadius: 12,
    backgroundColor: "#F5F5F5",
    padding: 2,
  },

  swipeThumb: {
    width: 48,
    height: 48,
    backgroundColor: "#1F9B32",
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
  },

  swipeIcon: {
    color: "#fff",
    fontSize: 26,
    fontWeight: "bold",
  },

  swipeText: {
    color: "#000",
    fontSize: 16,
    fontWeight: "600",
  },

  completeBtn: {
    backgroundColor: "#1F9B32",
    height: 55,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
  },

  completeText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "700",
  },
});
