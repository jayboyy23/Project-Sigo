import React from "react";
import { View, Text, ScrollView, Pressable, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { usePlan } from "./src/store";
import { dashboard, dateKey, peso } from "./src/budget.mjs";
import { colors } from "./src/ui";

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
            {state.name ? "Hello, " + state.name : "Sigo"}
          </Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Open allowance plan"
            onPress={() => router.push("/budget?tab=Allowance%20Plan")}
            style={styles.balanceCard}
          >
            <Text style={styles.caption}>Left to spend today</Text>
            <Text style={styles.amount}>{peso(budget.left)}</Text>
            <Text style={styles.planLink}>
              {!state.due
                ? "Set up allowance plan  ›"
                : expired
                  ? "Update next allowance date  ›"
                  : "View allowance plan  ›"}
            </Text>
          </Pressable>
          <Text style={styles.detail}>Total balance {peso(budget.total)}</Text>
          {budget.shortfall > 0 && (
            <Text style={styles.detail}>
              Bills shortfall {peso(budget.shortfall)}
            </Text>
          )}
          {Boolean(state.due) && budget.over > 0 && !expired && (
            <Text style={styles.detail}>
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
                  <Ionicons
                    name={icon + "-outline"}
                    size={27}
                    color={colors.teal}
                  />
                  <Text style={styles.tileLabel}>{label}</Text>
                </Pressable>
              ))}
            </View>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.white },
  body: { flexGrow: 1 },
  header: {
    backgroundColor: colors.sand,
    paddingHorizontal: 22,
    paddingVertical: 24,
    gap: 14,
  },
  greeting: {
    fontWeight: "700",
    color: colors.ink,
    fontSize: 24,
    letterSpacing: -0.5,
  },
  balanceCard: {
    backgroundColor: colors.teal,
    borderRadius: 18,
    padding: 20,
    gap: 6,
  },
  caption: { color: colors.white, fontWeight: "500", fontSize: 15 },
  amount: {
    fontSize: 42,
    fontWeight: "700",
    letterSpacing: -1,
    color: colors.white,
  },
  planLink: { color: colors.white, marginTop: 8, fontSize: 14 },
  detail: { color: colors.ink, fontSize: 15, fontWeight: "500" },
  tileSection: {
    flexGrow: 1,
    justifyContent: "center",
    gap: 14,
    paddingHorizontal: 16,
    paddingVertical: 28,
  },
  tileRow: {
    width: "100%",
    maxWidth: 480,
    alignSelf: "center",
    flexDirection: "row",
    justifyContent: "center",
    gap: 12,
  },
  tile: {
    width: "29%",
    maxWidth: 128,
    minHeight: 94,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.white,
    alignItems: "center",
    justifyContent: "center",
    padding: 6,
    gap: 9,
  },
  tileLabel: {
    color: colors.ink,
    fontWeight: "600",
    textAlign: "center",
    fontSize: 13,
  },
});
