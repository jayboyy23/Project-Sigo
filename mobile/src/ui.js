import React, { useCallback, useState } from "react";
import {
  AccessibilityInfo,
  Animated,
  Easing,
  Platform,
  Pressable,
  Text,
  TextInput,
  View,
  ScrollView,
  StyleSheet,
} from "react-native";
import { useRouter, usePathname, useFocusEffect } from "expo-router";
import { Ionicons } from "@expo/vector-icons";

import { GlassSurface } from "./GlassSurface";

export const systemFont = Platform.select({
  ios: "System",
  web: '-apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
  default: "sans-serif",
});

// Shared colors and size controls. Screen-specific styles live beside each screen.
export const colors = {
  ink: "#102645",
  navy: "#142C58",
  blushGlass: "rgba(255,212,231,0.90)",
  graphite: "#2157A1",
  silver: "#99BFF2",
  pearl: "#DCEAFF",
  porcelain: "#FAFCFF",
  white: "#FFFFFF",
  muted: "#415D80",
  line: "#CFDEF4",
};
export const allocationShades = [
  "#6B9EDD",
  "#68AD93",
  "#AC8AD0",
  "#DE9B69",
  "#D986AD",
];

const pageTints = {
  "/transactions": ["#F4F9FF", "#DCEBFF", "#285687"],
  "/budget": ["#FAF6FF", "#EADDF9", "#644184"],
  "/wallets": ["#F3FBF7", "#D6F0E5", "#246651"],
  "/bills": ["#FFF6FA", "#F9DCE9", "#873D60"],
  "/summary": ["#FFF8F2", "#FBE4CF", "#865026"],
  "/entry": ["#FFF8F5", "#F8E4DD", "#824B3C"],
  "/profile": ["#F8F7FC", "#EAE4F5", "#614C7F"],
};

function usePageTint() {
  return pageTints[usePathname()] ?? pageTints["/transactions"];
}

export const pressMotion = StyleSheet.create({
  surface: Platform.select({
    web: {
      transitionProperty: "transform, opacity",
      transitionDuration: "140ms",
      transitionTimingFunction: "ease-out",
    },
    default: {},
  }),
  pressed: { transform: [{ scale: 0.985 }], opacity: 0.9 },
});

export const ui = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.porcelain },
  content: {
    padding: 20,
    gap: 16,
    width: "100%",
    maxWidth: 640,
    alignSelf: "center",
    paddingBottom: 40,
  },
  title: {
    fontFamily: systemFont,
    fontSize: 34,
    letterSpacing: -1.1,
    fontWeight: "700",
    color: colors.ink,
  },
  label: {
    fontFamily: systemFont,
    fontSize: 16,
    fontWeight: "700",
    color: colors.ink,
  },
  text: { color: colors.ink, fontSize: 16 },
  muted: { color: colors.muted, fontSize: 14, lineHeight: 21 },
  card: {
    padding: 16,
    gap: 10,
    borderRadius: 16,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.line,
  },
  input: {
    paddingHorizontal: 12,
    paddingVertical: 11,
    borderRadius: 9,
    borderWidth: 1,
    borderColor: "#939498",
    backgroundColor: "white",
    color: colors.ink,
    fontSize: 16,
  },
  row: { flexDirection: "row", flexWrap: "wrap", gap: 8, alignItems: "center" },
  button: {
    backgroundColor: colors.graphite,
    alignSelf: "flex-start",
    paddingHorizontal: 15,
    paddingVertical: 12,
    borderRadius: 10,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 20,
  },
});
export function PageEntrance({ children, spaced = false }) {
  const [progress] = useState(() => new Animated.Value(1));
  useFocusEffect(
    useCallback(() => {
      let focused = true;
      let animation;
      AccessibilityInfo.isReduceMotionEnabled().then((reduceMotion) => {
        if (!focused || reduceMotion) return;
        progress.setValue(0);
        animation = Animated.timing(progress, {
          toValue: 1,
          duration: 210,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: Platform.OS !== "web",
        });
        animation.start();
      });
      return () => {
        focused = false;
        animation?.stop();
        progress.setValue(1);
      };
    }, [progress]),
  );
  return (
    <Animated.View
      style={{
        gap: spaced ? 16 : 0,
        opacity: progress.interpolate({
          inputRange: [0, 1],
          outputRange: [0.68, 1],
        }),
        transform: [
          {
            translateY: progress.interpolate({
              inputRange: [0, 1],
              outputRange: [8, 0],
            }),
          },
        ],
      }}
    >
      {children}
    </Animated.View>
  );
}
export function Page({ title, children }) {
  const [backgroundColor, , accent] = usePageTint();
  return (
    <ScrollView
      style={[ui.screen, { backgroundColor }]}
      contentContainerStyle={ui.content}
      keyboardShouldPersistTaps="handled"
    >
      <PageEntrance spaced>
        <Text accessibilityRole="header" style={[ui.title, { color: accent }]}>
          {title}
        </Text>
        {children}
      </PageEntrance>
    </ScrollView>
  );
}
export function Card({ children }) {
  return <View style={ui.card}>{children}</View>;
}
export function Label({ children }) {
  return <Text style={ui.label}>{children}</Text>;
}
export function Note({ children }) {
  return <Text style={ui.muted}>{children}</Text>;
}
export function Field({ label, value, onChange, ...props }) {
  return (
    <View style={{ gap: 5 }}>
      <Label>{label}</Label>
      <TextInput
        accessibilityLabel={label}
        style={ui.input}
        value={value}
        onChangeText={onChange}
        {...props}
      />
    </View>
  );
}
export function Action({ label, onPress }) {
  const [, , backgroundColor] = usePageTint();
  return (
    <Pressable
      accessibilityRole="button"
      style={({ pressed }) => [
        ui.button,
        { backgroundColor },
        pressMotion.surface,
        pressed && pressMotion.pressed,
      ]}
      onPress={onPress}
    >
      <Text style={{ color: colors.white, fontWeight: "700" }}>{label}</Text>
    </Pressable>
  );
}
export function Choices({ items, value, onChange }) {
  const [, selection] = usePageTint();
  return (
    <View style={ui.row}>
      {items.map((item) => {
        const k = typeof item === "string" ? item : item.id,
          name = typeof item === "string" ? item : item.name;
        return (
          <Pressable
            key={k}
            accessibilityRole="button"
            accessibilityState={{ selected: value === k }}
            onPress={() => onChange(k)}
            style={[
              ui.chip,
              value === k && {
                backgroundColor: selection,
                borderColor: selection,
              },
            ]}
          >
            <Text style={{ color: colors.ink }}>{name}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}
export function Message({ text }) {
  return text ? (
    <Text
      accessibilityLiveRegion="polite"
      style={{ color: colors.ink, fontWeight: "600" }}
    >
      {text}
    </Text>
  ) : null;
}
export function Footer() {
  const pathname = usePathname();
  const router = useRouter();
  return (
    <View style={nav.dock}>
      <GlassSurface radius={32} tintColor="rgba(242,248,255,0.84)" />
      {[
        ["Home", "home-outline", "/"],
        ["Log transaction", "add", "/entry"],
        ["Profile", "person-outline", "/profile"],
      ].map(([label, icon, path]) => (
        <Pressable
          key={path}
          accessibilityRole="button"
          accessibilityLabel={label}
          accessibilityState={{ selected: pathname === path }}
          onPress={() => router.navigate(path)}
          style={({ pressed }) => [
            pressMotion.surface,
            pressed && pressMotion.pressed,
            {
              flex: 1,
              alignItems: "center",
              gap: 3,
            },
          ]}
        >
          <View style={[nav.symbol, path === "/entry" && nav.add]}>
            <Ionicons
              name={icon}
              size={22}
              color={path === "/entry" ? colors.white : colors.graphite}
            />
          </View>
          <Text style={[nav.label, pathname === path && nav.active]}>
            {label}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}
const nav = StyleSheet.create({
  dock: {
    width: "92%",
    maxWidth: 480,
    alignSelf: "center",
    marginVertical: 6,
    flexDirection: "row",
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderRadius: 32,
  },
  symbol: {
    width: 44,
    height: 30,
    alignItems: "center",
    justifyContent: "center",
  },
  add: { backgroundColor: colors.navy, borderRadius: 15 },
  label: { color: colors.muted, fontSize: 12 },
  active: { color: colors.graphite, fontWeight: "700" },
});
