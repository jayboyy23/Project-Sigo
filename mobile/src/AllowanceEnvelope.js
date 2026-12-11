import React, { useEffect, useState } from "react";
import {
  AccessibilityInfo,
  Animated,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import Svg, { Defs, LinearGradient, Stop, Path } from "react-native-svg";
import { Ionicons } from "@expo/vector-icons";
import { asDate, peso, shift } from "./budget.mjs";
import { BlueGradient } from "./BlueGradient";
import { GlassSurface } from "./GlassSurface";
import { colors, pressMotion, systemFont } from "./ui";

export function AllowanceEnvelope({ budget, due, expired, onPlan }) {
  const [open, setOpen] = useState(false);
  const [progress] = useState(() => new Animated.Value(0));
  const [height, setHeight] = useState(0);
  const [reduceMotion, setReduceMotion] = useState(true);
  useEffect(() => {
    let mounted = true;
    AccessibilityInfo.isReduceMotionEnabled().then((value) => {
      if (mounted) setReduceMotion(value);
    });
    const sub = AccessibilityInfo.addEventListener(
      "reduceMotionChanged",
      setReduceMotion,
    );
    return () => {
      mounted = false;
      sub.remove();
    };
  }, []);
  useEffect(() => {
    if (reduceMotion) {
      progress.setValue(open ? 1 : 0);
      return;
    }
    const animation = Animated.spring(progress, {
      toValue: open ? 1 : 0,
      stiffness: 220,
      damping: 28,
      mass: 0.9,
      overshootClamping: true,
      useNativeDriver: false,
    });
    animation.start();
    return () => animation.stop();
  }, [open, progress, reduceMotion]);
  const lift = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -10],
  });
  const turn = progress.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", "180deg"],
  });
  return (
    <View>
      <Pressable
        onPress={() => setOpen((value) => !value)}
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        accessibilityLabel={`Left to spend today, ${peso(budget.left)}. ${open ? "Hide" : "Show"} breakdown`}
        style={({ pressed }) => [
          s.envelope,
          !reduceMotion && pressMotion.surface,
          pressed && !reduceMotion && pressMotion.pressed,
        ]}
      >
        <Animated.View style={[s.slip, { transform: [{ translateY: lift }] }]}>
          <BlueGradient from="#F2FAFF" to="#82AEF4" />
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
            <Defs>
              <LinearGradient id="fold" x1="0%" y1="0%" x2="100%" y2="100%">
                <Stop offset="0" stopColor="#FFFFFF" />
                <Stop offset="0.55" stopColor="#E4EFFF" />
                <Stop offset="1" stopColor="#B3CFF6" />
              </LinearGradient>
            </Defs>
            <Path d="M0 0 L180 27 L360 0 V62 H0Z" fill="#E4EFFF" />
            <Path d="M0 0 L180 27 L360 0 V62 H0Z" fill="url(#fold)" />
            <Path
              d="M0 0 L180 27 L360 0 M0 62 L125 19 M360 62 L235 19"
              stroke="#B9D0EE"
              fill="none"
            />
          </Svg>
          <View style={s.seal}>
            <GlassSurface radius={20} tintColor={colors.blushGlass} />
            <Animated.View style={{ transform: [{ rotate: turn }] }}>
              <Ionicons name="chevron-down" size={18} color={colors.ink} />
            </Animated.View>
          </View>
        </View>
      </Pressable>
      <Animated.View
        pointerEvents={open ? "auto" : "none"}
        accessibilityElementsHidden={!open}
        importantForAccessibility={open ? "auto" : "no-hide-descendants"}
        aria-hidden={!open}
        style={{
          height: Animated.multiply(progress, height),
          opacity: progress,
          overflow: "hidden",
        }}
      >
        <View
          onLayout={(event) => setHeight(event.nativeEvent.layout.height)}
          style={s.reveal}
        >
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
            <Pressable
              accessibilityRole="button"
              tabIndex={open ? 0 : -1}
              onPress={onPlan}
              style={s.link}
            >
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
        </View>
      </Animated.View>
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
                          backgroundColor:
                            i === 0 ? colors.navy : colors.silver,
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
    backgroundColor: colors.pearl,
    borderRadius: 20,
    overflow: "hidden",
  },
  slip: {
    backgroundColor: colors.white,
    borderRadius: 14,
    overflow: "hidden",
    marginHorizontal: 12,
    paddingHorizontal: 18,
    paddingTop: 16,
    paddingBottom: 36,
    gap: 4,
  },
  caption: { color: colors.ink, fontSize: 15 },
  amount: {
    color: colors.white,
    fontFamily: systemFont,
    fontVariant: ["tabular-nums"],
    fontSize: 44,
    fontWeight: "700",
    letterSpacing: -1,
  },
  pocket: {
    zIndex: 1,
    marginTop: -24,
    height: 58,
    alignItems: "center",
    justifyContent: "center",
  },
  seal: {
    width: 30,
    height: 30,
    borderRadius: 15,

    alignItems: "center",
    justifyContent: "center",
  },
  reveal: { position: "absolute", left: 0, right: 0, top: 0 },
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
  linkText: { color: colors.graphite, fontWeight: "600" },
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
