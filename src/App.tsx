"use client"

import { useEffect, useState } from "react"
import { NavigationContainer } from "@react-navigation/native"
import { createNativeStackNavigator } from "@react-navigation/native-stack"
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs"
import { SafeAreaProvider } from "react-native-safe-area-context"
import { ActivityIndicator, View } from "react-native"

// Auth Screens
import LoginScreen from "@/src/screens/LoginScreen"
import BiometricVerificationScreen from "@/src/screens/BiometricVerificationScreen"

// Main Screens
import DashboardScreen from "@/src/screens/DashboardScreen"
import TrackingMapScreen from "@/src/screens/TrackingMapScreen"
import IncidentReportScreen from "@/src/screens/IncidentReportScreen"
import EvidenceVaultScreen from "@/src/screens/EvidenceVaultScreen"
import AlertsScreen from "@/src/screens/AlertsScreen"
import SettingsScreen from "@/src/screens/SettingsScreen"

// Store
import { useAuthStore } from "@/src/store/authStore"
import { backgroundSyncService } from "@/src/services/backgroundSyncService"

// Theme
import { colors } from "@/src/theme/colors"

const Stack = createNativeStackNavigator()
const Tab = createBottomTabNavigator()

// Tab navigator for authenticated users
function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: colors.background,
          borderTopColor: colors.surfaceLight,
          borderTopWidth: 1,
          paddingBottom: 8,
          paddingTop: 8,
        },
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.neutral[700],
        tabBarLabelStyle: {
          fontSize: 8,
          fontWeight: "bold",
          marginTop: 4,
        },
      }}
    >
      <Tab.Screen
        name="Dashboard"
        component={DashboardScreen}
        options={{
          title: "COMMAND",
          tabBarLabel: "COMMAND CENTER",
        }}
      />
      <Tab.Screen
        name="Tracking"
        component={TrackingMapScreen}
        options={{
          title: "TRACKING",
          tabBarLabel: "TRACKING",
        }}
      />
      <Tab.Screen
        name="Incidents"
        component={IncidentReportScreen}
        options={{
          title: "INCIDENTS",
          tabBarLabel: "INCIDENTS",
        }}
      />
      <Tab.Screen
        name="Evidence"
        component={EvidenceVaultScreen}
        options={{
          title: "EVIDENCE",
          tabBarLabel: "EVIDENCE",
        }}
      />
      <Tab.Screen
        name="Alerts"
        component={AlertsScreen}
        options={{
          title: "ALERTS",
          tabBarLabel: "ALERTS",
        }}
      />
      <Tab.Screen
        name="Settings"
        component={SettingsScreen}
        options={{
          title: "SETTINGS",
          tabBarLabel: "SETTINGS",
        }}
      />
    </Tab.Navigator>
  )
}

// Auth stack for login
function AuthStack() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        animationEnabled: true,
      }}
    >
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="BiometricVerification" component={BiometricVerificationScreen} />
    </Stack.Navigator>
  )
}

// Main app component
export default function App() {
  const isAuthenticated = useAuthStore((state) => state.officer !== null)
  const [initializing, setInitializing] = useState(true)

  useEffect(() => {
    // Initialize background sync service
    backgroundSyncService.initialize()

    // Set app as ready
    setInitializing(false)

    // Cleanup on unmount
    return () => {
      backgroundSyncService.cleanup()
    }
  }, [])

  if (initializing) {
    return (
      <SafeAreaProvider>
        <View style={{ flex: 1, backgroundColor: colors.background, justifyContent: "center", alignItems: "center" }}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      </SafeAreaProvider>
    )
  }

  return (
    <SafeAreaProvider>
      <NavigationContainer
        theme={{
          dark: true,
          colors: {
            primary: colors.primary,
            background: colors.background,
            card: colors.surface,
            text: colors.neutral[0],
            border: colors.surfaceLight,
            notification: colors.error,
          },
        }}
      >
        <Stack.Navigator screenOptions={{ headerShown: false }}>
          {isAuthenticated ? (
            <Stack.Screen name="Main" component={MainTabs} options={{ animationEnabled: false }} />
          ) : (
            <Stack.Screen name="Auth" component={AuthStack} options={{ animationEnabled: false }} />
          )}
        </Stack.Navigator>
      </NavigationContainer>
    </SafeAreaProvider>
  )
}
