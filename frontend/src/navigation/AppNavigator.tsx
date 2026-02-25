import React from "react";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { Ionicons } from "@expo/vector-icons";
import { Platform } from "react-native";

import AnalyzerScreen from "../screens/AnalyzerScreen";
import LibraryScreen from "../screens/LibraryScreen";
import DojoScreen from "../screens/DojoScreen";

const Tab = createBottomTabNavigator();

const ACTIVE_COLOR = "#FF4D6D";
const INACTIVE_COLOR = "#5A5A7A";
const BG_COLOR = "#0D0D14";

export default function AppNavigator() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: BG_COLOR,
          borderTopColor: "#1E1E2E",
          borderTopWidth: 1,
          height: Platform.OS === "ios" ? 84 : 64,
          paddingBottom: Platform.OS === "ios" ? 24 : 8,
          paddingTop: 8,
        },
        tabBarActiveTintColor: ACTIVE_COLOR,
        tabBarInactiveTintColor: INACTIVE_COLOR,
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: "600",
          letterSpacing: 0.5,
        },
      }}
    >
      <Tab.Screen
        name="Analyzer"
        component={AnalyzerScreen}
        options={{
          tabBarLabel: "Analyzer",
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="play-circle-outline" color={color} size={size} />
          ),
        }}
      />
      <Tab.Screen
        name="Library"
        component={LibraryScreen}
        options={{
          tabBarLabel: "Library",
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="library-outline" color={color} size={size} />
          ),
        }}
      />
      <Tab.Screen
        name="Dojo"
        component={DojoScreen}
        options={{
          tabBarLabel: "Dojo",
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="flash-outline" color={color} size={size} />
          ),
        }}
      />
    </Tab.Navigator>
  );
}
