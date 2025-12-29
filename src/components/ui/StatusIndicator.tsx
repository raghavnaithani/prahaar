import { View, Text, StyleSheet, type ViewStyle } from "react-native"
import { colors, spacing } from "@/src/theme"

type Status = "critical" | "high" | "medium" | "low" | "safe" | "unknown"

interface StatusIndicatorProps {
  status: Status
  label?: string
  animated?: boolean
  size?: "sm" | "md" | "lg"
  style?: ViewStyle
}

export default function StatusIndicator({ status, label, animated = false, size = "md", style }: StatusIndicatorProps) {
  const getStatusColor = (s: Status): string => {
    switch (s) {
      case "critical":
        return colors.critical
      case "high":
        return colors.high
      case "medium":
        return colors.medium
      case "low":
        return colors.low
      case "safe":
        return colors.success
      default:
        return colors.neutral[700]
    }
  }

  const sizeMap = {
    sm: 8,
    md: 12,
    lg: 16,
  }

  const dotSize = sizeMap[size]

  return (
    <View style={[styles.container, style]}>
      <View
        style={[
          styles.dot,
          {
            width: dotSize,
            height: dotSize,
            borderRadius: dotSize / 2,
            backgroundColor: getStatusColor(status),
          },
          animated && styles.pulse,
        ]}
      />
      {label && <Text style={styles.label}>{label}</Text>}
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
  },

  dot: {
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.3)",
  },

  pulse: {
    opacity: 0.8,
  },

  label: {
    fontSize: 10,
    color: colors.neutral[700],
    fontWeight: "600",
  },
})
