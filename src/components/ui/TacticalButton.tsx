import { TouchableOpacity, Text, StyleSheet, type ViewStyle, type TextStyle } from "react-native"
import { colors, typography, spacing } from "@/src/theme"

type ButtonVariant = "primary" | "secondary" | "danger" | "warning" | "ghost"
type ButtonSize = "sm" | "md" | "lg"

interface TacticalButtonProps {
  title: string
  onPress: () => void
  variant?: ButtonVariant
  size?: ButtonSize
  disabled?: boolean
  style?: ViewStyle
  textStyle?: TextStyle
}

export default function TacticalButton({
  title,
  onPress,
  variant = "primary",
  size = "md",
  disabled = false,
  style,
  textStyle,
}: TacticalButtonProps) {
  const buttonStyle = getButtonStyle(variant, size, disabled)
  const textStyleComputed = getTextStyle(variant, size, disabled)

  return (
    <TouchableOpacity
      style={[buttonStyle, style, disabled && styles.disabled]}
      onPress={onPress}
      disabled={disabled}
      activeOpacity={0.8}
    >
      <Text style={[textStyleComputed, textStyle]}>{title}</Text>
    </TouchableOpacity>
  )
}

function getButtonStyle(variant: ButtonVariant, size: ButtonSize, disabled: boolean): ViewStyle {
  const baseStyles: ViewStyle = {
    borderRadius: 6,
    alignItems: "center",
    justifyContent: "center",
  }

  const sizeStyles: Record<ButtonSize, ViewStyle> = {
    sm: { paddingVertical: spacing.sm, paddingHorizontal: spacing.md },
    md: { paddingVertical: spacing.md, paddingHorizontal: spacing.lg },
    lg: { paddingVertical: spacing.lg, paddingHorizontal: spacing.xl },
  }

  const variantStyles: Record<ButtonVariant, ViewStyle> = {
    primary: {
      backgroundColor: colors.primary,
      borderWidth: 1,
      borderColor: colors.primary,
    },
    secondary: {
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.surfaceLight,
    },
    danger: {
      backgroundColor: colors.error,
      borderWidth: 1,
      borderColor: colors.error,
    },
    warning: {
      backgroundColor: colors.warning,
      borderWidth: 1,
      borderColor: colors.warning,
    },
    ghost: {
      backgroundColor: "transparent",
      borderWidth: 1,
      borderColor: colors.primary,
    },
  }

  return { ...baseStyles, ...sizeStyles[size], ...variantStyles[variant] }
}

function getTextStyle(variant: ButtonVariant, size: ButtonSize, disabled: boolean): TextStyle {
  const baseStyles: TextStyle = {
    fontWeight: typography.weights.bold,
    letterSpacing: 1,
  }

  const sizeStyles: Record<ButtonSize, TextStyle> = {
    sm: { fontSize: typography.sizes.xs },
    md: { fontSize: typography.sizes.sm },
    lg: { fontSize: typography.sizes.md },
  }

  const variantStyles: Record<ButtonVariant, TextStyle> = {
    primary: { color: colors.background },
    secondary: { color: colors.neutral[700] },
    danger: { color: colors.neutral[0] },
    warning: { color: colors.background },
    ghost: { color: colors.primary },
  }

  return {
    ...baseStyles,
    ...sizeStyles[size],
    ...variantStyles[variant],
    opacity: disabled ? 0.6 : 1,
  }
}

const styles = StyleSheet.create({
  disabled: {
    opacity: 0.6,
  },
})
