import { View, Text, StyleSheet } from "react-native"
import { colors, typography, spacing } from "@/src/theme"

interface GovernmentHeaderProps {
  title: string
  subtitle?: string
  badge?: string
  classification?: "TS/SCI" | "SECRET" | "CONFIDENTIAL" | "UNCLASSIFIED"
}

export default function GovernmentHeader({ title, subtitle, badge, classification = "TS/SCI" }: GovernmentHeaderProps) {
  return (
    <View style={styles.container}>
      <View style={styles.classificationBanner}>
        <Text style={styles.classificationText}>{classification}</Text>
      </View>

      <View style={styles.headerContent}>
        <View style={styles.titleSection}>
          <Text style={styles.title}>{title}</Text>
          {subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
        </View>

        {badge && (
          <View style={styles.badgeContainer}>
            <Text style={styles.badge}>{badge}</Text>
          </View>
        )}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.background,
    borderBottomWidth: 1,
    borderBottomColor: colors.surfaceLight,
  },

  classificationBanner: {
    backgroundColor: colors.error,
    paddingVertical: 2,
    alignItems: "center",
  },

  classificationText: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.bold,
    color: colors.neutral[0],
    letterSpacing: 2,
  },

  headerContent: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },

  titleSection: {
    flex: 1,
  },

  title: {
    fontSize: typography.sizes.xl,
    fontWeight: typography.weights.bold,
    color: colors.primary,
    letterSpacing: 2,
    marginBottom: spacing.xs,
  },

  subtitle: {
    fontSize: typography.sizes.sm,
    color: colors.neutral[700],
    marginTop: spacing.xs,
  },

  badgeContainer: {
    backgroundColor: colors.surfaceLight,
    borderWidth: 1,
    borderColor: colors.primary,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: 3,
  },

  badge: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.bold,
    color: colors.primary,
    letterSpacing: 1,
  },
})
