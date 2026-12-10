import React from "react";
import {
  Pressable,
  Text,
  TextInput,
  View,
  ScrollView,
  StyleSheet,
} from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";

// Shared colors and size controls. Screen-specific styles live beside each screen.
export const colors = {
  ink: "#1D2937",
  lime: "#ACE438",
  paper: "#F7F8F4",
  white: "#FFFFFF",
  muted: "#52645B",
  line: "#D9DFD4",
  error: "#973E32",
};
export const ui = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.paper },
  content: {
    padding: 20,
    gap: 16,
    width: "100%",
    maxWidth: 640,
    alignSelf: "center",
    paddingBottom: 40,
  },
  title: { fontSize: 30, fontWeight: "800", color: colors.ink },
  label: { fontSize: 16, fontWeight: "700", color: colors.ink },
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
    borderColor: "#8D9D90",
    backgroundColor: "white",
    color: colors.ink,
    fontSize: 16,
  },
  row: { flexDirection: "row", flexWrap: "wrap", gap: 8, alignItems: "center" },
  button: {
    backgroundColor: colors.ink,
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
export function Page({ title, children }) {
  const router = useRouter();
  return (
    <ScrollView
      style={ui.screen}
      contentContainerStyle={ui.content}
      keyboardShouldPersistTaps="handled"
    >
      <Pressable accessibilityRole="button" onPress={() => router.replace("/")}>
        <Text style={ui.muted}>‹ Home</Text>
      </Pressable>
      <Text accessibilityRole="header" style={ui.title}>
        {title}
      </Text>
      {children}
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
  return (
    <Pressable accessibilityRole="button" style={ui.button} onPress={onPress}>
      <Text style={{ color: colors.white, fontWeight: "700" }}>{label}</Text>
    </Pressable>
  );
}
export function Choices({ items, value, onChange }) {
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
            style={[ui.chip, value === k && { backgroundColor: colors.lime }]}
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
  const router = useRouter();
  return (
    <View
      style={{
        flexDirection: "row",
        justifyContent: "space-evenly",
        backgroundColor: colors.ink,
        paddingVertical: 12,
        borderTopLeftRadius: 18,
        borderTopRightRadius: 18,
      }}
    >
      {[
        ["Home", "home", "/"],
        ["Log transaction", "add", "/entry"],
        ["Profile", "person", "/profile"],
      ].map(([label, icon, path]) => (
        <Pressable
          key={label}
          accessibilityRole="button"
          accessibilityLabel={label}
          onPress={() => router.navigate(path)}
          style={{
            width: 46,
            height: 46,
            borderRadius: 23,
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: colors.lime,
          }}
        >
          <Ionicons name={icon} size={26} color={colors.ink} />
        </Pressable>
      ))}
    </View>
  );
}
