"use client"

import { useState } from "react"
import {
  View,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Text,
  SafeAreaView,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from "react-native"
import { useAuthStore } from "@store/authStore"
import { mockAuthService } from "@mocks/authMock"

export default function LoginScreen({ navigation }: any) {
  const [badgeNumber, setBadgeNumber] = useState("NYPD-12847")
  const [password, setPassword] = useState("")
  const [loading, setLoading] = useState(false)
  const setAuthenticated = useAuthStore((state) => state.setAuthenticated)

  const handleLogin = async () => {
    if (!badgeNumber || !password) {
      Alert.alert("Error", "Badge number and password required")
      return
    }

    setLoading(true)
    try {
      const { token, officer } = await mockAuthService.login(badgeNumber, password)
      setAuthenticated(true, officer, token)
      navigation.reset({
        index: 0,
        routes: [{ name: "MainApp" }],
      })
    } catch (error) {
      Alert.alert("Authentication Failed", "Invalid credentials")
    } finally {
      setLoading(false)
    }
  }

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={styles.content}>
        <View style={styles.header}>
          <View style={styles.logo}>
            <Text style={styles.logoText}>LEO</Text>
          </View>
          <Text style={styles.title}>TACTICAL COMMAND</Text>
          <Text style={styles.subtitle}>Field Operations Authority</Text>
        </View>

        <View style={styles.form}>
          <View style={styles.inputGroup}>
            <Text style={styles.label}>BADGE NUMBER</Text>
            <TextInput
              style={styles.input}
              placeholder="NYPD-XXXXX"
              placeholderTextColor="#4a5568"
              value={badgeNumber}
              onChangeText={setBadgeNumber}
              editable={!loading}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>PASSWORD</Text>
            <TextInput
              style={styles.input}
              placeholder="••••••••"
              placeholderTextColor="#4a5568"
              secureTextEntry
              value={password}
              onChangeText={setPassword}
              editable={!loading}
            />
          </View>

          <TouchableOpacity
            style={[styles.loginButton, loading && styles.loginButtonDisabled]}
            onPress={handleLogin}
            disabled={loading}
          >
            {loading ? <ActivityIndicator color="#0a0e27" /> : <Text style={styles.loginButtonText}>AUTHENTICATE</Text>}
          </TouchableOpacity>
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerText}>SECURE ENCRYPTED CHANNEL</Text>
          <Text style={styles.versionText}>v1.0.0 | CLASSIFICATION: TS/SCI</Text>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0a0e27",
  },
  content: {
    flex: 1,
    justifyContent: "space-between",
    paddingHorizontal: 24,
    paddingVertical: 40,
  },
  header: {
    alignItems: "center",
    marginTop: 20,
  },
  logo: {
    width: 80,
    height: 80,
    borderRadius: 8,
    backgroundColor: "#1a1f3a",
    borderWidth: 2,
    borderColor: "#00ff88",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 24,
  },
  logoText: {
    fontSize: 32,
    fontWeight: "bold",
    color: "#00ff88",
    letterSpacing: 2,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#ffffff",
    letterSpacing: 3,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 12,
    color: "#4a5568",
    letterSpacing: 1,
  },
  form: {
    gap: 20,
  },
  inputGroup: {
    gap: 8,
  },
  label: {
    fontSize: 11,
    color: "#4a5568",
    fontWeight: "600",
    letterSpacing: 1,
    textTransform: "uppercase",
  },
  input: {
    backgroundColor: "#0f1427",
    borderWidth: 1,
    borderColor: "#1a1f3a",
    borderRadius: 6,
    paddingHorizontal: 16,
    paddingVertical: 12,
    color: "#ffffff",
    fontSize: 14,
    fontFamily: Platform.OS === "ios" ? "Courier" : "monospace",
  },
  loginButton: {
    backgroundColor: "#00ff88",
    paddingVertical: 14,
    borderRadius: 6,
    alignItems: "center",
    marginTop: 24,
  },
  loginButtonDisabled: {
    opacity: 0.6,
  },
  loginButtonText: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#0a0e27",
    letterSpacing: 2,
  },
  footer: {
    alignItems: "center",
    gap: 8,
  },
  footerText: {
    fontSize: 10,
    color: "#4a5568",
    letterSpacing: 1,
  },
  versionText: {
    fontSize: 9,
    color: "#2a3050",
    letterSpacing: 0.5,
  },
})
