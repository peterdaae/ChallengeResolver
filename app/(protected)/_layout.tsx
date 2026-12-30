import { Redirect, Stack } from "expo-router";
import { ActivityIndicator, View } from "react-native";
import React from "react";
import { useAuth } from "@/context/AuthContext";

// Protected route group layout
// Any screen inside app/(protected)/ requires the user to be signed in
// If not signed in → redirect to /auth
// If still loading → show spinner while Firebase resolves auth state
// Compare with Session 9: that version used useSegments + useEffect in _layout.tsx
// This version is declarative: <Redirect /> renders instead of the protected screens, we opt for this creating this code instead
export default function ProtectedLayout() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <View className="flex-1 items-center justify-center bg-[#EEF2EA]">
        <ActivityIndicator size="large" color="#065F46" />
      </View>
    );
  }

  if (!user) {
    return <Redirect href="/auth" />;
  }

  return (
    <Stack
      // screenOptions applies one header style to every screen in this stack
      screenOptions={{
        headerStyle: { backgroundColor: "#EEF2EA" },
        headerTintColor: "#052E16",
        headerShadowVisible: false,
      }}
    >
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="postDetails/[id]" options={{ headerBackTitle: "Back" }} />
      <Stack.Screen name="challengeDetails/[id]" options={{ title: "Challenge", headerBackTitle: "Back" }} />
      <Stack.Screen name="challengeResolve/[id]" options={{ title: "Resolve", headerBackTitle: "Back" }} />
    </Stack>
  );
}
