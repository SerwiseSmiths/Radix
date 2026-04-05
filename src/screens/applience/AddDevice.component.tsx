import React, { useEffect, useState } from "react";
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView } from "react-native";
import { useAppliance } from "../../context/Applience.context";
import { useRoute } from "@react-navigation/native";

const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

const getDaysInMonth = (year: number, monthIndex: number) =>
  new Date(year, monthIndex + 1, 0).getDate();

const formatDisplayDate = (date: Date) =>
  date.toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" });

export default function AddDevice({ navigation }: any) {
  const { updateAppliance } = useAppliance();

  const [company, setCompany] = useState("");
  const [capacity, setCapacity] = useState(0);
  const [purchaseDate, setPurchaseDate] = useState("");
  const [showCalendar, setShowCalendar] = useState(false);
  const [calendarMonth, setCalendarMonth] = useState<Date>(new Date());

  const route = useRoute<any>();
  const { complaintId } = route.params || {};

  useEffect(() => { console.log(complaintId); }, [complaintId]);

  return (
    <ScrollView style={styles.scroll} contentContainerStyle={styles.container}>
      <Text style={styles.title}>Add Appliance</Text>

      {/* Company */}
      <Text style={styles.label}>Company</Text>
      <TextInput
        placeholder="Select Company"
        style={styles.input}
        value={company}
        onChangeText={setCompany}
      />

      {/* Tank Capacity */}
      <Text style={styles.label}>Water Tank Capacity</Text>
      <View style={styles.counterRow}>
        <TouchableOpacity
          onPress={() => setCapacity(Math.max(0, capacity - 1))}
          style={styles.counterBtn}
        >
          <Text style={styles.counterBtnText}>-</Text>
        </TouchableOpacity>
        <Text style={styles.counterValue}>{capacity}</Text>
        <TouchableOpacity
          onPress={() => setCapacity(capacity + 1)}
          style={styles.counterBtn}
        >
          <Text style={styles.counterBtnText}>+</Text>
        </TouchableOpacity>
      </View>

      {/* Buying Date */}
      <Text style={styles.label}>Buying Date</Text>
      <TouchableOpacity
        style={styles.dateRow}
        onPress={() => setShowCalendar(!showCalendar)}
        activeOpacity={0.85}
      >
        <Text style={[styles.dateValue, !purchaseDate && styles.datePlaceholder]}>
          {purchaseDate ? formatDisplayDate(new Date(purchaseDate)) : "Select buying date"}
        </Text>
        <Text style={styles.calendarIcon}>📅</Text>
      </TouchableOpacity>

      {showCalendar && (
        <View style={styles.calendar}>
          <View style={styles.calendarHeader}>
            <Text style={styles.calendarTitle}>
              {MONTH_NAMES[calendarMonth.getMonth()]} {calendarMonth.getFullYear()}
            </Text>
            <View style={{ flexDirection: "row" }}>
              <TouchableOpacity
                style={styles.arrowBtn}
                onPress={() =>
                  setCalendarMonth(prev => new Date(prev.getFullYear(), prev.getMonth() - 1, 1))
                }
              >
                <Text>{"‹"}</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.arrowBtn}
                onPress={() =>
                  setCalendarMonth(prev => new Date(prev.getFullYear(), prev.getMonth() + 1, 1))
                }
              >
                <Text>{"›"}</Text>
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.weekRow}>
            {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(d => (
              <Text key={d} style={styles.weekText}>{d}</Text>
            ))}
          </View>

          <View style={styles.dateGrid}>
            {Array.from({ length: new Date(calendarMonth.getFullYear(), calendarMonth.getMonth(), 1).getDay() }).map((_, i) => (
              <View key={`empty-${i}`} style={styles.dateCell} />
            ))}
            {Array.from(
              { length: getDaysInMonth(calendarMonth.getFullYear(), calendarMonth.getMonth()) },
              (_, i) => i + 1
            ).map(day => {
              const picked = new Date(calendarMonth.getFullYear(), calendarMonth.getMonth(), day);
              const isoDate = new Date(Date.UTC(picked.getFullYear(), picked.getMonth(), picked.getDate(), 12, 0, 0)).toISOString();
              const isSelected = purchaseDate === isoDate;
              return (
                <TouchableOpacity
                  key={day}
                  style={[styles.dateCell, isSelected && styles.dateActive]}
                  onPress={() => {
                    setPurchaseDate(isoDate);
                    setShowCalendar(false);
                  }}
                >
                  <Text style={[styles.dateText, isSelected && styles.dateActiveText]}>{day}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
      )}

      {/* Continue */}
      <TouchableOpacity
        style={styles.mainBtn}
        onPress={() => {
          updateAppliance({ company, tankCapacity: capacity, purchaseDate });
          navigation.navigate("AddBasicTech", { complaintId });
        }}
      >
        <Text style={styles.mainBtnText}>Continue</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: "#fff" },
  container: { padding: 20, paddingTop: 50, paddingBottom: 40 },
  title: { fontSize: 22, fontWeight: "600", marginBottom: 20 },
  label: { fontSize: 15, marginBottom: 8, marginTop: 16 },
  input: {
    backgroundColor: "#F4F4F4",
    borderRadius: 12,
    padding: 15,
    borderWidth: 1,
    borderColor: "#E6E6E6",
    fontSize: 16,
  },

  counterRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 10,
    backgroundColor: "#F4F4F4",
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#E6E6E6",
  },
  counterBtn: {
    width: 32,
    height: 32,
    backgroundColor: "#fff",
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#E6E6E6",
    justifyContent: "center",
    alignItems: "center",
  },
  counterBtnText: { fontSize: 18, fontWeight: "600" },
  counterValue: { flex: 1, textAlign: "center", fontSize: 16, fontWeight: "600" },

  dateRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#F4F4F4",
    borderRadius: 12,
    padding: 15,
    borderWidth: 1,
    borderColor: "#E6E6E6",
  },
  dateValue: { fontSize: 16, color: "#000" },
  datePlaceholder: { color: "#aaa" },
  calendarIcon: { fontSize: 18 },

  calendar: {
    backgroundColor: "#f5f5f5",
    borderRadius: 16,
    padding: 16,
    marginTop: 10,
  },
  calendarHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  calendarTitle: { fontSize: 16, fontWeight: "700" },
  arrowBtn: {
    backgroundColor: "#fff",
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: "center",
    alignItems: "center",
    marginLeft: 8,
  },
  weekRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 10,
  },
  weekText: {
    width: "14%",
    textAlign: "center",
    color: "#777",
    fontSize: 12,
  },
  dateGrid: { flexDirection: "row", flexWrap: "wrap" },
  dateCell: {
    width: "14%",
    height: 36,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 6,
  },
  dateText: { fontSize: 14 },
  dateActive: { backgroundColor: "#0A76E5", borderRadius: 8 },
  dateActiveText: { color: "#fff", fontWeight: "700" },

  mainBtn: {
    backgroundColor: "#000",
    padding: 16,
    borderRadius: 12,
    marginTop: 32,
  },
  mainBtnText: { textAlign: "center", color: "#fff", fontSize: 16, fontWeight: "600" },
});
