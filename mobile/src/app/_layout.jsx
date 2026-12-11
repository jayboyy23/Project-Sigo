import React from "react";
import { Stack } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { PlanProvider } from "../store";
import { colors, Footer } from "../ui";
export default function Layout() {
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.porcelain }}>
      <StatusBar style="dark" />
      <PlanProvider>
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: colors.porcelain },
          }}
        />
        <Footer />
      </PlanProvider>
    </SafeAreaView>
  );
}
