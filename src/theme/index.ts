/**
 * THEME EXPORT
 * Unified design system for government-grade UI
 */

export { colors, semanticColors } from "./colors"
export { typography } from "./typography"
export { spacing } from "./spacing"

export const theme = {
  colors: require("./colors").colors,
  semanticColors: require("./colors").semanticColors,
  typography: require("./typography").typography,
  spacing: require("./spacing").spacing,
}
