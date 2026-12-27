/**
 * Theme Module - Central export for all theme-related utilities
 * Elephinance Design System
 */

// =============================================================================
// TOKENS
// =============================================================================

export {
  // Color primitives
  colorPrimitives,
  semanticColors,
  lightThemeColors,
  darkThemeColors,
  type ThemeColors,

  // Spacing
  spacing,
  spacingAliases,

  // Typography
  fontFamily,
  fontSize,
  fontWeight,
  lineHeight,
  letterSpacing,
  textStyles,

  // Border radius
  borderRadius,

  // Shadows
  shadows,

  // Animation
  animation,

  // Breakpoints
  breakpoints,

  // Z-index
  zIndex,

  // Component sizes
  componentSizes,

  // Full tokens object
  tokens,
  type Tokens,
} from './tokens';

// =============================================================================
// RESPONSIVE UTILITIES
// =============================================================================

export {
  // Screen size utilities
  type ScreenSize,
  getScreenSize,
  isSmallScreen,
  isLargeScreen,
  isTablet,

  // Hooks
  useScreenDimensions,
  useScreenSize,
  useResponsiveValue,
  useResponsive,
  useScaledSize,
  useWidthPercentage,
  useHeightPercentage,
  useNormalizedSize,
  useKeyboard,
  useOptimalColumns,
  useGridItemWidth,
  useOrientation,

  // Scaling functions
  scale,
  scaleWidth,
  scaleHeight,
  moderateScale,
  normalize,
  normalizeFont,

  // Percentage utilities
  wp,
  hp,

  // Layout helpers
  getOptimalColumns,
  getGridItemWidth,
  getResponsiveValue,

  // Orientation
  type Orientation,
  getOrientation,

  // Device checks
  hasNotch,
  getPixelDensityCategory,

  // Safe area
  type SafeAreaInsets,
  getDefaultSafeAreaInsets,

  // Full responsive object
  responsive,
} from './responsive';

// =============================================================================
// THEME CONTEXT & PROVIDER
// =============================================================================

export {
  // Types
  type ThemeMode,
  type Theme,
  type ThemeContextValue,

  // Provider
  ThemeProvider,
  default as ThemeProviderDefault,

  // Hooks
  useThemeContext,
  useAppTheme,
  useThemeColors,
  useIsDarkMode,
  useThemeMode,
  useThemeActions,
  useThemeColor,
  useThemeColorSet,
  useThemedValue,
  useStatusBarStyle,
  useSystemColorScheme,

  // Utilities
  getContrastTextColor,
  withAlpha,
  createElevationStyle,
} from './ThemeContext';

// =============================================================================
// GLOBAL STYLES
// =============================================================================

export {
  // Style sheets
  layoutStyles,
  spacingStyles,
  radiusStyles,
  shadowStyles,

  // Themed style creators
  createThemedStyles,
  createThemedTextStyles,

  // Utilities
  combineStyles,
  conditionalStyle,
  platformStyles,

  // Full global styles object
  globalStyles,
} from './globalStyles';

// =============================================================================
// CONVENIENCE RE-EXPORTS
// =============================================================================

// Common hooks for easy import
export { useThemeColors as useColors } from './ThemeContext';
export { useIsDarkMode as useDarkMode } from './ThemeContext';

