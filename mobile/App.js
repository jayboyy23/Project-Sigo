import React from "react";
import { View, Text, ScrollView, StyleSheet } from "react-native";
import { DashboardBento } from "./src/DashboardBento";
import { useRouter } from "expo-router";
import { usePlan } from "./src/store";
import { dashboard, peso } from "./src/budget.mjs";
import { AllowanceEnvelope, AllowanceTrail } from "./src/AllowanceEnvelope";
import { colors, PageEntrance, systemFont } from "./src/ui";

export default function App() {
  const { state, today } = usePlan();
  const router = useRouter();
  const budget = dashboard(state, today);
  const expired = state.due && state.due <= today;
  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.body}>
        <PageEntrance>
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
          <DashboardBento state={state} budget={budget} today={today} />
        </PageEntrance>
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
});
