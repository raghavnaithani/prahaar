/**
 * TYPOGRAPHY SYSTEM
 * Technical, monospace-heavy for law enforcement data
 */

export const typography = {
  // Font families
  fonts: {
    body: "system", // System default sans-serif
    mono: "monospace", // Monospace for data
    display: "system", // System font for headers
  },

  // Font sizes (in points)
  sizes: {
    xs: 8,
    sm: 9,
    base: 11,
    md: 12,
    lg: 14,
    xl: 16,
    xxl: 20,
    xxxl: 28,
  },

  // Font weights
  weights: {
    light: "300",
    normal: "400",
    medium: "500",
    semibold: "600",
    bold: "700",
    extrabold: "800",
  },

  // Line heights
  lineHeights: {
    tight: 1.2,
    normal: 1.5,
    relaxed: 1.6,
    loose: 2,
  },

  // Letter spacing
  letterSpacings: {
    tight: -0.5,
    normal: 0,
    wide: 0.5,
    wider: 1,
    widest: 2,
  },

  // Predefined styles
  styles: {
    // Headers
    h1: {
      fontSize: 28,
      fontWeight: "bold" as const,
      lineHeight: 1.2,
      letterSpacing: 2,
    },
    h2: {
      fontSize: 20,
      fontWeight: "bold" as const,
      lineHeight: 1.3,
      letterSpacing: 1,
    },
    h3: {
      fontSize: 16,
      fontWeight: "bold" as const,
      lineHeight: 1.4,
      letterSpacing: 1,
    },

    // Body text
    body: {
      fontSize: 11,
      fontWeight: "normal" as const,
      lineHeight: 1.5,
    },
    bodySmall: {
      fontSize: 9,
      fontWeight: "normal" as const,
      lineHeight: 1.5,
    },

    // Labels and captions
    label: {
      fontSize: 10,
      fontWeight: "bold" as const,
      lineHeight: 1.4,
      letterSpacing: 0.5,
    },
    caption: {
      fontSize: 8,
      fontWeight: "normal" as const,
      lineHeight: 1.4,
    },

    // Monospace (data)
    mono: {
      fontSize: 9,
      fontWeight: "normal" as const,
      lineHeight: 1.5,
      letterSpacing: 0,
    },
    monoBold: {
      fontSize: 10,
      fontWeight: "bold" as const,
      lineHeight: 1.4,
      letterSpacing: 0,
    },
  },
}
