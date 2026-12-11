import React from "react";
import { View, Text, ScrollView, Pressable, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { usePlan } from "./src/store";
import { dashboard, peso } from "./src/budget.mjs";
import { AllowanceEnvelope, AllowanceTrail } from "./src/AllowanceEnvelope";
import { colors, systemFont } from "./src/ui";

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
  const { state, today } = usePlan();
  const router = useRouter();
  const budget = dashboard(state, today);
  const expired = state.due && state.due <= today;
  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.body}>
        <View style={styles.header}>
          <Text style={styles.greeting}>
            {state.name ? "Hello, " + state.name : "Sigo"}
          </Text>
          <AllowanceEnvelope
            budget={budget}
            due={state.due}
            expired={expired}
            onPlan={() => router.push("/budget?tab=Allowance%20Plan")}
          />
          <AllowanceTrail
            today={today}
            due={state.due}
            values={budget.trail}
            onPlan={() => router.push("/budget?tab=Allowance%20Plan")}
          />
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
  body: { flexGrow: 1, width: "100%", maxWidth: 560, alignSelf: "center" },
  header: {
    backgroundColor: colors.white,
    paddingHorizontal: 22,
    paddingVertical: 24,
    gap: 14,
  },
  greeting: {
    fontWeight: "700",
    color: colors.ink,
    fontFamily: systemFont,
    fontSize: 34,
    letterSpacing: -1.2,
  },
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
