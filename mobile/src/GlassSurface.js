import React from "react";
import { Platform, StyleSheet, View } from "react-native";
import {
  GlassView,
  isGlassEffectAPIAvailable,
  isLiquidGlassAvailable,
} from "expo-glass-effect";

const nativeGlass =
  Platform.OS === "ios" &&
  isGlassEffectAPIAvailable() &&
  isLiquidGlassAvailable();

// This layer sits behind controls so taps and accessibility belong to the buttons.
export function GlassSurface({ radius, tintColor }) {
  const shape = [StyleSheet.absoluteFill, { borderRadius: radius }];
  if (nativeGlass)
    return (
      <GlassView
        pointerEvents="none"
        style={shape}
        colorScheme="light"
        glassEffectStyle="regular"
        tintColor={tintColor}
      />
    );
  return (
    <View
      pointerEvents="none"
      style={[shape, styles.frost, { backgroundColor: tintColor }]}
    />
  );
}
const styles = StyleSheet.create({
  frost: {
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.85)",
    ...Platform.select({
      web: {
        backdropFilter: "blur(18px) saturate(145%)",
        boxShadow:
          "inset 0 1px 1px rgba(255,255,255,0.95), 0 3px 12px rgba(33,33,36,0.09)",
      },
    }),
  },
});
