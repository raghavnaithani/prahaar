"use client"

// Polyfills
import "@/src/polyfills/wrapNativeSuper"

import React from "react"
import { SafeAreaProvider } from "react-native-safe-area-context"
import { NavigationContainer } from "@react-navigation/native"
import { createStackNavigator } from "@react-navigation/stack"
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs"
import * as SystemUI from "expo-system-ui"

// Screens
import LoginScreen from "@screens/LoginScreen"
import DashboardScreen from "@screens/DashboardScreen"
import IdentityScreen from "@screens/IdentityScreen"
import TrackingMapScreen from "@screens/TrackingMapScreen"
import IncidentReportScreen from "@screens/IncidentReportScreen"
import AlertsScreen from "@screens/AlertsScreen"
import EvidenceVaultScreen from "@screens/EvidenceVaultScreen"
import SettingsScreen from "@screens/SettingsScreen"

const Stack = createStackNavigator()
const Tab = createBottomTabNavigator()

const screenOptions = {
  headerStyle: {
    backgroundColor: "#0a0e27",
    borderBottomColor: "#1a1f3a",
    borderBottomWidth: 1,
  },
  headerTintColor: "#00ff88",
  headerTitleStyle: {
    fontWeight: "bold",
    fontSize: 18,
  },
  headerBackTitle: "Back",
  cardStyle: { backgroundColor: "#0a0e27" },
}

const TabNavigator = () => {
  return (
    <Tab.Navigator
      screenOptions={{
        tabBarStyle: {
          backgroundColor: "#0f1427",
          borderTopColor: "#1a1f3a",
          borderTopWidth: 1,
        },
        tabBarActiveTintColor: "#00ff88",
        tabBarInactiveTintColor: "#4a5568",
        headerStyle: screenOptions.headerStyle,
        headerTintColor: screenOptions.headerTintColor,
        headerTitleStyle: screenOptions.headerTitleStyle,
      }}
    >
      <Tab.Screen name="Dashboard" component={DashboardScreen} />
      <Tab.Screen name="Tracking" component={TrackingMapScreen} />
      <Tab.Screen name="Identity" component={IdentityScreen} />
      <Tab.Screen name="Incident" component={IncidentReportScreen} />
      <Tab.Screen name="Alerts" component={AlertsScreen} />
      <Tab.Screen name="Evidence" component={EvidenceVaultScreen} />
      <Tab.Screen name="Settings" component={SettingsScreen} />
    </Tab.Navigator>
  )
}

export default function App() {
  React.useEffect(() => {
    SystemUI.setBackgroundColorAsync("#0a0e27")
  }, [])

  return (
    <SafeAreaProvider>
      <NavigationContainer>
        <Stack.Navigator screenOptions={screenOptions}>
          <Stack.Screen name="Login" component={LoginScreen} options={{ headerShown: false }} />
          <Stack.Screen name="MainApp" component={TabNavigator} options={{ headerShown: false }} />
        </Stack.Navigator>
      </NavigationContainer>
    </SafeAreaProvider>
  )
}
