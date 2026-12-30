import { Tabs } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { Platform } from "react-native";

// true in the browser, false on iOS -> to show different layout. Web usually has in top and phone in bottom as tabs
const isWeb = Platform.OS === "web";

export default function TabsLayout() {
  return (
    <Tabs
      /*screenOptions styles every tab in one place. We used Claude (Anthropic) to figure out
      how to make the tab bar responsive because we spent too long trying to figure this out by ourselves 
      Theres a navbar at the top on web, and a full sized tab bar at the bottom on the iOS simulator. 
      The isWeb checks below choose the style for each platform.*/
      screenOptions={{
        tabBarActiveTintColor: "#065F46",
        tabBarInactiveTintColor: "#A8A29E",
        tabBarActiveBackgroundColor: "rgba(6, 95, 70, 0.10)",
        tabBarPosition: isWeb ? "top" : "bottom",
        tabBarLabelPosition: isWeb ? "beside-icon" : "below-icon",
        tabBarLabelStyle: isWeb ? { fontSize: 15, fontWeight: "700" } : { fontWeight: "700" },
        tabBarItemStyle: isWeb
          ? { marginVertical: 6, marginHorizontal: 8, borderRadius: 6 }
          : { marginHorizontal: 0, marginVertical: 0, borderRadius: 0 },

        // On web the navbar gets a line underneath instead of on top
        tabBarStyle: isWeb
          ? {
            backgroundColor: "#FFFFFF",
            height: 60,
            borderTopWidth: 0,
            borderBottomWidth: 1,
            borderBottomColor: "#D6D3D1",
          }
          : { backgroundColor: "#EEF2EA" },

        headerShown: !isWeb,
        headerStyle: { backgroundColor: "#EEF2EA" },
        headerTintColor: "#052E16",
        headerShadowVisible: false,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Home",
          tabBarIcon: ({ color, focused }) => (
            <Ionicons name={focused ? "home" : "home-outline"} size={isWeb ? 18 : 24} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="profilePage"
        options={{
          title: "Profile",
          tabBarIcon: ({ color, focused }) => (
            <Ionicons name={focused ? "person" : "person-outline"} size={isWeb ? 18 : 24} color={color} />
          ),
        }}
      />

      <Tabs.Screen
        name="mapScreen"
        options={{
          title: "Map",
          tabBarIcon: ({ color, focused }) => (
            <Ionicons
              name={focused ? "location" : "location-outline"}
              size={isWeb ? 18 : 24}
              color={color}
            />
          ),
        }}
      />
    </Tabs>
  );
}