import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacity,
  Alert,
  Linking,
} from "react-native";
import { useRoute, useNavigation } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";
import { RootStackParamList } from "../../navigator/type";
import api from "../../config/api.config";
import QRCode from "react-native-qrcode-svg";
import { Svg } from "react-native-svg";
import { queryClient } from "../../lib/queryClient";

type RootNav = StackNavigationProp<RootStackParamList>;

interface PaymentQRData {
  complaintId: string;
  amount: number;
  qrCode: string;
  upiLink: string;
  upiId: string;
  payeeName: string;
  transactionNote: string;
}

const PaymentScreen = () => {
  const route = useRoute<any>();
  const navigation = useNavigation<RootNav>();
  const complaintId = route.params?.complaintId;

  const [loading, setLoading] = useState(true);
  const [paymentData, setPaymentData] = useState<PaymentQRData | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (complaintId) {
      fetchPaymentQRCode();
    }
  }, [complaintId]);

  const fetchPaymentQRCode = async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await api.get(`/payment/qr/${complaintId}`);
      const data = response.data?.data;

      if (data && data.amount > 0) {
        setPaymentData(data);
      } else {
        setError(data?.message || "No payment required");
      }
    } catch (err: any) {
      console.error("Failed to fetch payment QR code:", err);
      setError(err?.response?.data?.message || "Failed to load payment QR code");
    } finally {
      setLoading(false);
    }
  };

  const handleCashCollect = async () => {
    Alert.alert(
      "Cash Payment",
      `Are you sure you have received ₹${paymentData?.amount.toFixed(2)} in cash? Note: This amount will be deducted from your wallet.`,
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Paid",
          style: "destructive",
          onPress: async () => {
            try {
              const response = await api.post(`/payment/cash-collect/${complaintId}`);
              Alert.alert("Success", "Cash payment recorded successfully", [
                {
                  text: "OK",
                  onPress: () => {
                    // Invalidate home data to update earnings and task count
                    queryClient.invalidateQueries({ queryKey: ["radix"] });
                    navigation.goBack();
                  },
                },
              ]);
            } catch (err: any) {
              console.error("Failed to collect cash:", err);
              Alert.alert(
                "Error",
                err?.response?.data?.message || "Failed to record cash payment"
              );
            }
          },
        },
      ]
    );
  };

  const handleZeroPaymentBypass = async () => {
    try {
      setLoading(true);
      const response = await api.post(`/payment/bypass/${complaintId}`);
      Alert.alert("Success", "Service completed successfully", [
        {
          text: "OK",
          onPress: () => {
            // Invalidate home data to update earnings and task count
            queryClient.invalidateQueries({ queryKey: ["radix"] });
            navigation.goBack();
          },
        },
      ]);
    } catch (err: any) {
      console.error("Failed to bypass payment:", err);
      Alert.alert(
        "Error",
        err?.response?.data?.message || "Failed to complete service"
      );
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#000" />
        <Text style={styles.loadingText}>Loading payment QR code...</Text>
      </View>
    );
  }

  if (error || !paymentData) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>Payment Collection</Text>
        </View>
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>{error || "No payment required"}</Text>
          {error === "No payment required" ? (
            <TouchableOpacity style={[styles.retryButton, { backgroundColor: "#22C55E" }]} onPress={handleZeroPaymentBypass}>
              <Text style={styles.retryButtonText}>Complete Service</Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity style={styles.retryButton} onPress={fetchPaymentQRCode}>
              <Text style={styles.retryButtonText}>Retry</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Status Bar - Placeholder (handled by system on real device) */}
      <View style={styles.statusBar} />

      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Payment Collection</Text>
      </View>

      {/* QR Code */}
      <View style={styles.qrContainer}>
        <QRCode
          value={paymentData.qrCode}
          size={220}
          color="#000000"
          backgroundColor="#FFFFFF"
        />
      </View>

      {/* Amount Display */}
      <View style={styles.amountContainer}>
        <Text style={styles.amountLabel}>Amount to Pay</Text>
        <Text style={styles.amountValue}>₹{paymentData.amount.toFixed(2)}</Text>
      </View>

      {/* Paid Button */}
      <TouchableOpacity style={styles.cashCollectButton} onPress={handleCashCollect}>
        <Text style={styles.cashCollectText}>Paid</Text>
      </TouchableOpacity>
    </View>
  );
};

export default PaymentScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: "100%",
    backgroundColor: "#FFFFFF",
    position: "relative",
  },

  statusBar: {
    width: "100%",
    height: 51,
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
    fontFamily: "DM Sans",
  },

  header: {
    width: "100%",
    alignItems: "center",
    marginTop: 32,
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

  qrContainer: {
    width: "100%",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 63,
    marginBottom: 20,
  },

  amountContainer: {
    width: "100%",
    alignItems: "center",
    marginTop: 20,
    marginBottom: 20,
  },

  amountLabel: {
    fontFamily: "DM Sans",
    fontStyle: "normal",
    fontWeight: "500",
    fontSize: 16,
    lineHeight: 21,
    color: "#666666",
    marginBottom: 8,
  },

  amountValue: {
    fontFamily: "DM Sans",
    fontStyle: "normal",
    fontWeight: "700",
    fontSize: 28,
    lineHeight: 36,
    color: "#000000",
  },

  cashCollectButton: {
    position: "absolute",
    bottom: 52,
    left: 125,
    right: 125,
    height: 55,
    backgroundColor: "#F5F5F7",
    borderRadius: 8,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    padding: 10,
  },

  cashCollectText: {
    fontFamily: "DM Sans",
    fontStyle: "normal",
    fontWeight: "600",
    fontSize: 24,
    lineHeight: 25,
    letterSpacing: -0.03,
    color: "#000000",
  },

  errorContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },

  errorText: {
    fontSize: 16,
    color: "#666",
    textAlign: "center",
    marginBottom: 20,
    fontFamily: "DM Sans",
  },

  retryButton: {
    backgroundColor: "#000",
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
  },

  retryButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
    fontFamily: "DM Sans",
  },
});

