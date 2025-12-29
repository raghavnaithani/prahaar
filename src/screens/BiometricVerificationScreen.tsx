"use client"

import React from "react"
import { SafeAreaView, View, Text, StyleSheet, TouchableOpacity } from "react-native"
import { colors } from "@/src/theme/colors"

export default function BiometricVerificationScreen({ navigation }: any) {
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Biometric Verification</Text>
        <Text style={styles.subtitle}>This is a placeholder biometric verification screen.</Text>

        <TouchableOpacity style={styles.button} onPress={() => navigation.goBack()}>
          <Text style={styles.buttonText}>Back</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },
  title: {
    color: colors.neutral[0],
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 8,
  },
  subtitle: {
    color: colors.neutral[300] || "#9ca3af",
    marginBottom: 24,
    textAlign: "center",
  },
  button: {
    backgroundColor: colors.primary,
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
  },
  buttonText: {
    color: colors.neutral[0],
    fontWeight: "700",
  },
})
