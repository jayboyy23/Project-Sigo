import React from "react";
import { View, Text, ScrollView, Pressable, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { usePlan } from "./src/store";
import { dashboard, dateKey, peso } from "./src/budget.mjs";
import { colors, Footer } from "./src/ui";

// Edit one tile's label, icon or destination here. Each inner array is one row.
const rows = [
  [
    ["Transactions", "time", "/transactions"],
    ["Budget Split", "pie-chart", "/budget"],
    ["Wallets", "wallet", "/wallets"],
  ],
  [
    ["Summary", "bar-chart", "/summary"],
    ["Bills & Subs", "cash", "/bills"],
  ],
];

export default function App() {
  const { state } = usePlan();
  const router = useRouter();
  const budget = dashboard(state);
  const expired = state.due && state.due <= dateKey();
  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.body}>
        <View style={styles.header}>
          <Text style={styles.greeting}>
            SIGO / Hello{state.name ? ", " + state.name : ""}!
          </Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Open allowance plan"
            onPress={() => router.push("/budget?tab=Allowance%20Plan")}
            style={styles.balanceCard}
          >
            <Text style={styles.caption}>LEFT TO SPEND TODAY</Text>
            <Text style={styles.amount}>{peso(budget.left)}</Text>
            <Text>
              {!state.due
                ? "Set up allowance plan  ›"
                : expired
                  ? "Update next allowance date  ›"
                  : "View allowance plan  ›"}
            </Text>
          </Pressable>
          <Text style={styles.greeting}>
            Total balance {peso(budget.total)}
          </Text>
          {budget.shortfall > 0 && (
            <Text style={styles.greeting}>
              Bills shortfall {peso(budget.shortfall)}
            </Text>
          )}
          {Boolean(state.due) && budget.over > 0 && !expired && (
            <Text style={styles.greeting}>
              Over today’s budget {peso(budget.over)}
            </Text>
          )}
        </View>
        <View style={styles.tileSection}>
          {rows.map((row, i) => (
            <View key={i} style={styles.tileRow}>
              {row.map(([label, icon, path]) => (
                <Pressable
                  accessibilityRole="button"
                  key={path}
                  style={styles.tile}
                  onPress={() => router.push(path)}
                >
                  <Ionicons name={icon} size={38} color={colors.lime} />
                  <Text style={styles.tileLabel}>{label}</Text>
                </Pressable>
              ))}
            </View>
          ))}
        </View>
      </ScrollView>
      <Footer />
    </View>
  );
}
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.paper },
  body: { flexGrow: 1 },
  header: {
    backgroundColor: colors.ink,
    padding: 20,
    gap: 12,
    borderBottomLeftRadius: 22,
    borderBottomRightRadius: 22,
  },
  greeting: { fontWeight: "700", color: colors.lime, fontSize: 16 },
  balanceCard: {
    backgroundColor: colors.lime,
    borderRadius: 18,
    padding: 16,
    gap: 4,
  },
  caption: {
    color: colors.ink,
    fontWeight: "800",
    letterSpacing: 1,
    fontSize: 12,
  },
  amount: { fontSize: 42, fontWeight: "900", color: colors.ink },
  tileSection: { flexGrow: 1, justifyContent: "center", gap: 18, padding: 18 },
  tileRow: {
    width: "100%",
    maxWidth: 520,
    alignSelf: "center",
    flexDirection: "row",
    justifyContent: "center",
    gap: 12,
  },
  tile: {
    width: "29%",
    maxWidth: 130,
    aspectRatio: 1,
    borderRadius: 14,
    backgroundColor: colors.ink,
    alignItems: "center",
    justifyContent: "center",
    padding: 4,
    gap: 5,
  },
  tileLabel: {
    color: colors.white,
    fontWeight: "600",
    textAlign: "center",
    fontSize: 13,
  },
});
