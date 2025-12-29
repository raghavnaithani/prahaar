/**
 * COSMIC NIGHT THEME - Government-Grade Color System
 * Ultra-secure law enforcement tactical interface
 */

export const colors = {
  // Primary - Neon Green (tactical indicator)
  primary: "#00ff88",
  primaryLight: "#33ffaa",
  primaryDark: "#00cc6a",

  // Background - Deep Navy
  background: "#0a0e27",
  surface: "#0f1427",
  surfaceLight: "#1a1f3a",
  surfaceAlt: "#14192e",

  // Semantic - Status Colors
  success: "#00ff88", // Green
  warning: "#ffaa00", // Orange
  error: "#ff0055", // Red/Crimson
  info: "#00d4ff", // Cyan
  critical: "#ff0055", // Red for threats
  high: "#ff8800", // Orange for high threat
  medium: "#ffcc00", // Yellow for medium
  low: "#00ff88", // Green for low

  // Neutral - Grayscale
  neutral: {
    0: "#ffffff", // Pure white
    100: "#f5f5f7", // Almost white
    200: "#e5e5e8", // Light gray
    300: "#d0d0d6", // Medium-light gray
    400: "#a8a8b0", // Medium gray
    500: "#808088", // Gray
    600: "#5a5a63", // Medium-dark gray
    700: "#4a5568", // Dark gray (primary text)
    800: "#2a3050", // Darker gray
    900: "#0f1427", // Almost black
  },

  // Status Indicators
  alive: "#00ff88",
  detained: "#ffaa00",
  deceased: "#ff0055",
  unknown: "#4a5568",

  // Gradients (avoid unless necessary)
  gradients: {
    alertCritical: ["#ff0055", "cc003d"],
    alertWarning: ["#ffaa00", "#ff8800"],
    accentGreen: ["#00ff88", "#00cc6a"],
  },
}

// Semantic tokens for consistency
export const semanticColors = {
  // Text colors
  text: {
    primary: "#ffffff",
    secondary: "#4a5568",
    tertiary: "#2a3050",
    inverse: "#0a0e27",
  },

  // Background colors
  bg: {
    primary: colors.background,
    secondary: colors.surface,
    tertiary: colors.surfaceLight,
    elevated: colors.surfaceAlt,
  },

  // Border colors
  border: {
    primary: "#1a1f3a",
    secondary: "#2a3050",
    accent: "#00ff88",
    error: "#ff0055",
  },

  // Interactive states
  interactive: {
    default: colors.surface,
    hover: colors.surfaceLight,
    active: "#1a1f3a",
    disabled: "#2a3050",
  },
}
