import React, { useState } from "react";
import { Animated, Pressable, StyleSheet, Text, View } from "react-native";
import Svg, { Path } from "react-native-svg";
import { Ionicons } from "@expo/vector-icons";
import { asDate, peso, shift } from "./budget.mjs";
import { colors } from "./ui";

export function AllowanceEnvelope({ budget, due, expired, onPlan }) {
  const [open, setOpen] = useState(false);
  const [lift] = useState(() => new Animated.Value(0));
  function toggle() {
    setOpen(!open);
    Animated.timing(lift, {
      toValue: open ? 0 : -9,
      duration: 180,
      useNativeDriver: false,
    }).start();
  }
  return (
    <View>
      <Pressable
        onPress={toggle}
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        accessibilityLabel={`Left to spend today, ${peso(budget.left)}. ${open ? "Hide" : "Show"} breakdown`}
        style={s.envelope}
      >
        <Animated.View style={[s.slip, { transform: [{ translateY: lift }] }]}>
          <Text style={s.caption}>Left to spend today</Text>
          <Text style={s.amount}>{peso(budget.left)}</Text>
        </Animated.View>
        <View style={s.pocket}>
          <Svg
            width="100%"
            height="100%"
            viewBox="0 0 360 62"
            preserveAspectRatio="none"
            style={StyleSheet.absoluteFill}
          >
            <Path d="M0 0 L180 27 L360 0 V62 H0Z" fill={colors.sand} />
            <Path
              d="M0 0 L180 27 L360 0 M0 62 L125 19 M360 62 L235 19"
              stroke="#CDBD9D"
              fill="none"
            />
          </Svg>
          <View style={s.seal}>
            <Ionicons
              name={open ? "chevron-up" : "chevron-down"}
              size={18}
              color={colors.ink}
            />
          </View>
        </View>
      </Pressable>
      {open && (
        <View style={s.breakdown}>
          {[
            ["Reserved bills", budget.reserved],
            ["Savings", budget.available.Savings],
            ["School", budget.available.School],
            ["Daily spending pool", budget.dailyPool],
          ].map(([label, value]) => (
            <View style={s.line} key={label}>
              <Text>{label}</Text>
              <Text style={s.number}>{peso(value)}</Text>
            </View>
          ))}
          <Pressable accessibilityRole="button" onPress={onPlan} style={s.link}>
            <Text style={s.linkText}>
              {!due
                ? "Set up allowance plan"
                : expired
                  ? "Update allowance date"
                  : "View allowance plan"}{" "}
              ›
            </Text>
          </Pressable>
        </View>
      )}
    </View>
  );
}

export function AllowanceTrail({ today, due, values, onPlan }) {
  const peak = Math.max(1, ...values);
  return (
    <View style={s.trail}>
      <Text style={s.heading}>Allowance trail</Text>
      {values.length ? (
        <>
          <Text style={s.note}>
            Next allowance ·{" "}
            {asDate(due).toLocaleDateString("en-PH", {
              month: "short",
              day: "numeric",
            })}
          </Text>
          <View style={s.days}>
            {values.map((value, i) => {
              const date = asDate(shift(today, i));
              const label =
                i === 0
                  ? "Today"
                  : date.toLocaleDateString("en-PH", {
                      month: "short",
                      day: "numeric",
                    });
              return (
                <View key={i} style={s.day}>
                  <View style={s.track}>
                    <View
                      style={[
                        s.bar,
                        {
                          height: Math.max(2, (30 * value) / peak),
                          backgroundColor: i === 0 ? colors.coral : colors.teal,
                        },
                      ]}
                    />
                  </View>
                  <Text style={s.dayLabel}>{label}</Text>
                  <Text style={s.dayAmount}>{peso(value)}</Text>
                </View>
              );
            })}
          </View>
        </>
      ) : (
        <Pressable accessibilityRole="button" onPress={onPlan} style={s.link}>
          <Text style={s.linkText}>
            {due
              ? "Update your allowance date"
              : "Set your next allowance date"}{" "}
            to see daily amounts ›
          </Text>
        </Pressable>
      )}
    </View>
  );
}

const s = StyleSheet.create({
  envelope: {
    paddingTop: 14,
    backgroundColor: "#E6D3B2",
    borderRadius: 18,
    overflow: "hidden",
  },
  slip: {
    backgroundColor: colors.teal,
    borderRadius: 12,
    marginHorizontal: 12,
    paddingHorizontal: 18,
    paddingTop: 16,
    paddingBottom: 36,
    gap: 4,
  },
  caption: { color: colors.white, fontSize: 15 },
  amount: {
    color: colors.white,
    fontSize: 40,
    fontWeight: "700",
    letterSpacing: -1,
  },
  pocket: {
    marginTop: -24,
    height: 58,
    alignItems: "center",
    justifyContent: "center",
  },
  seal: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: colors.coral,
    alignItems: "center",
    justifyContent: "center",
  },
  breakdown: {
    padding: 16,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 14,
    gap: 10,
    marginTop: 6,
  },
  line: { flexDirection: "row", justifyContent: "space-between", gap: 12 },
  number: { fontWeight: "600", color: colors.ink },
  link: { paddingVertical: 10 },
  linkText: { color: colors.teal, fontWeight: "600" },
  trail: { gap: 4, paddingVertical: 8 },
  heading: { fontSize: 19, fontWeight: "700", color: colors.ink },
  note: { fontSize: 13, color: colors.muted },
  days: { flexDirection: "row", gap: 5, marginTop: 6 },
  day: { flex: 1, maxWidth: 96, gap: 4 },
  track: { height: 32, justifyContent: "flex-end" },
  bar: { width: "80%", borderRadius: 3 },
  dayLabel: { fontSize: 12, fontWeight: "600", color: colors.ink },
  dayAmount: { fontSize: 12, color: colors.muted },
});
