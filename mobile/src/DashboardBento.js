import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { BlueGradient } from "./BlueGradient";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { peso, sortEntries } from "./budget.mjs";
import {
  allocationShades as shades,
  colors,
  pressMotion,
  systemFont,
} from "./ui";

const tileGradients = {
  "/transactions": ["#EDF8FF", "#A8D0FF"],
  "/budget": ["#F8EFFF", "#DCC4F7"],
  "/bills": ["#FFFFFF", "#F6C8DC"],
  "/wallets": ["#FFFFFF", "#BFEBDD"],
  "/summary": ["#FFFFFF", "#FFD8B7"],
};

function Tile({ title, icon, path, style, children }) {
  const router = useRouter();
  const [from, to] = tileGradients[path];
  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => router.push(path)}
      style={({ pressed }) => [
        s.tile,
        style,
        pressMotion.surface,
        pressed && pressMotion.pressed,
      ]}
    >
      <BlueGradient from={from} to={to} />
      <View style={s.icons}>
        <Ionicons name={icon} size={21} color={colors.navy} />
        <Ionicons name="chevron-forward" size={13} color={colors.muted} />
      </View>
      <Text style={s.title}>{title}</Text>
      {children}
    </Pressable>
  );
}

export function DashboardBento({ state, budget, today }) {
  const recent = sortEntries([...state.entries].reverse(), (a, b) =>
    b.date.localeCompare(a.date),
  ).slice(0, 2);
  const spent = state.entries.reduce(
    (sum, e) =>
      sum +
      (e.kind === "Expense" && e.date.startsWith(today.slice(0, 7))
        ? e.amount
        : 0),
    0,
  );
  return (
    <View style={s.grid}>
      <View style={s.row}>
        <Tile
          title="Transactions"
          path="/transactions"
          icon="swap-vertical-outline"
          style={s.feature}
        >
          {recent.length ? (
            recent.map((e) => (
              <View key={e.id} style={s.entry}>
                <Text style={s.note} numberOfLines={1}>
                  {e.label || e.kind}
                </Text>
                <Text style={s.value}>
                  {e.kind === "Expense" ? "−" : e.kind === "Income" ? "+" : ""}
                  {peso(e.amount)}
                </Text>
              </View>
            ))
          ) : (
            <Text style={s.note}>No transactions yet</Text>
          )}
        </Tile>
        <View style={s.column}>
          <Tile
            title="Budget Split"
            path="/budget"
            icon="pie-chart-outline"
            style={s.split}
          >
            <View
              style={s.strip}
              accessibilityLabel={Object.entries(state.split)
                .map(([name, n]) => name + " " + n + "%")
                .join(", ")}
            >
              {Object.entries(state.split).map(
                ([key, value], i) =>
                  value > 0 && (
                    <View
                      key={key}
                      style={{
                        flex: value,
                        backgroundColor: shades[i % shades.length],
                      }}
                    />
                  ),
              )}
            </View>
          </Tile>
          <Tile title="Bills & Subs" path="/bills" icon="calendar-outline">
            <Text style={s.note}>{peso(budget.reserved)} reserved</Text>
          </Tile>
        </View>
      </View>
      <View style={s.row}>
        <Tile
          title="Wallets"
          path="/wallets"
          icon="wallet-outline"
          style={s.wallet}
        >
          <Text style={s.value}>{peso(budget.total)}</Text>
          <Text style={s.note}>Total balance</Text>
        </Tile>
        <Tile
          title="Summary"
          path="/summary"
          icon="stats-chart-outline"
          style={s.summary}
        >
          <Text style={s.value}>{peso(spent)}</Text>
          <Text style={s.note}>Spent this month</Text>
        </Tile>
      </View>
    </View>
  );
}
const s = StyleSheet.create({
  grid: { paddingHorizontal: 22, paddingBottom: 24, gap: 10 },
  row: { flexDirection: "row", gap: 10 },
  column: { flex: 1, minWidth: 0, gap: 10 },
  tile: {
    minWidth: 0,
    padding: 14,
    borderRadius: 23,
    overflow: "hidden",
    boxShadow: "0 4px 12px rgba(44,88,149,0.12)",
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.white,
    gap: 6,
  },
  feature: { flex: 1.18, backgroundColor: colors.pearl },
  split: { backgroundColor: colors.white },
  wallet: { flex: 1.18 },
  summary: { flex: 1, backgroundColor: colors.porcelain },
  icons: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 3,
  },
  title: {
    fontFamily: systemFont,
    fontSize: 16,
    fontWeight: "700",
    color: colors.ink,
    letterSpacing: -0.35,
  },
  entry: {
    borderTopWidth: StyleSheet.hairlineWidth,
    borderColor: colors.silver,
    paddingTop: 8,
    gap: 2,
  },
  note: { fontSize: 13, color: colors.muted },
  value: {
    fontSize: 18,
    fontWeight: "600",
    fontVariant: ["tabular-nums"],
    color: colors.ink,
  },
  strip: {
    flexDirection: "row",
    height: 8,
    borderRadius: 4,
    overflow: "hidden",
    marginVertical: 5,
  },
});
