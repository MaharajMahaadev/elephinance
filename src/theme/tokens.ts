/**
 * Design Tokens - Single source of truth for all design values
 * Elephinance Design System
 */

// =============================================================================
// COLOR PRIMITIVES
// =============================================================================

export const colorPrimitives = {
  // Primary Green Scale
  green: {
    50: '#f0fdf4',
    100: '#dcfce7',
    200: '#bbf7d0',
    300: '#86efac',
    400: '#4ade80',
    500: '#22c55e', // Primary
    600: '#16a34a',
    700: '#15803d',
    800: '#166534',
    900: '#14532d',
    950: '#052e16',
  },

  // Accent Purple Scale
  purple: {
    50: '#fdf4ff',
    100: '#fae8ff',
    200: '#f5d0fe',
    300: '#f0abfc',
    400: '#e879f9',
    500: '#d946ef', // Accent
    600: '#c026d3',
    700: '#a21caf',
    800: '#86198f',
    900: '#701a75',
    950: '#4a044e',
  },

  // Neutral Gray Scale
  gray: {
    50: '#fafafa',
    100: '#f4f4f5',
    200: '#e4e4e7',
    300: '#d4d4d8',
    400: '#a1a1aa',
    500: '#71717a',
    600: '#52525b',
    700: '#3f3f46',
    800: '#27272a',
    900: '#18181b',
    950: '#09090b',
  },

  // Semantic Colors
  red: {
    50: '#fef2f2',
    100: '#fee2e2',
    200: '#fecaca',
    300: '#fca5a5',
    400: '#f87171',
    500: '#ef4444',
    600: '#dc2626',
    700: '#b91c1c',
    800: '#991b1b',
    900: '#7f1d1d',
  },

  yellow: {
    50: '#fffbeb',
    100: '#fef3c7',
    200: '#fde68a',
    300: '#fcd34d',
    400: '#fbbf24',
    500: '#f59e0b',
    600: '#d97706',
    700: '#b45309',
    800: '#92400e',
    900: '#78350f',
  },

  blue: {
    50: '#eff6ff',
    100: '#dbeafe',
    200: '#bfdbfe',
    300: '#93c5fd',
    400: '#60a5fa',
    500: '#3b82f6',
    600: '#2563eb',
    700: '#1d4ed8',
    800: '#1e40af',
    900: '#1e3a8a',
  },

  // Pure colors
  white: '#ffffff',
  black: '#000000',
  transparent: 'transparent',
} as const;

// =============================================================================
// SEMANTIC COLORS
// =============================================================================

export const semanticColors = {
  success: colorPrimitives.green[500],
  successLight: colorPrimitives.green[100],
  successDark: colorPrimitives.green[700],

  warning: colorPrimitives.yellow[500],
  warningLight: colorPrimitives.yellow[100],
  warningDark: colorPrimitives.yellow[700],

  error: colorPrimitives.red[500],
  errorLight: colorPrimitives.red[100],
  errorDark: colorPrimitives.red[700],
  errorMuted: colorPrimitives.red[200],

  info: colorPrimitives.blue[500],
  infoLight: colorPrimitives.blue[100],
  infoDark: colorPrimitives.blue[700],

  // Financial semantics
  income: colorPrimitives.green[500],
  incomeLight: colorPrimitives.green[100],
  incomeMuted: 'rgba(34, 197, 94, 0.15)',
  expense: colorPrimitives.red[500],
  expenseLight: colorPrimitives.red[100],
  expenseMuted: 'rgba(239, 68, 68, 0.15)',
} as const;

// =============================================================================
// THEME COLORS
// =============================================================================

export const lightThemeColors = {
  // Surfaces
  background: colorPrimitives.white,
  backgroundSecondary: colorPrimitives.gray[50],
  card: colorPrimitives.white,
  cardElevated: colorPrimitives.white,
  cardMuted: colorPrimitives.gray[100],

  // Text
  text: colorPrimitives.gray[900],
  textSecondary: colorPrimitives.gray[600],
  textMuted: colorPrimitives.gray[400],
  textInverse: colorPrimitives.white,
  textOnPrimary: colorPrimitives.white,

  // Borders
  border: colorPrimitives.gray[200],
  borderSubtle: colorPrimitives.gray[100],
  borderStrong: colorPrimitives.gray[300],
  borderFocused: '#00B2FF',

  // Interactive
  primary: '#00B2FF',
  primaryHover: '#009EE0',
  primaryActive: '#008ACC',
  primaryMuted: 'rgba(0, 178, 255, 0.15)',
  primaryLight: 'rgba(0, 178, 255, 0.2)',
  primaryForeground: colorPrimitives.white,

  // Surfaces
  surface: colorPrimitives.gray[50],

  secondary: colorPrimitives.gray[100],
  secondaryHover: colorPrimitives.gray[200],
  secondaryActive: colorPrimitives.gray[300],

  accent: colorPrimitives.purple[500],
  accentHover: colorPrimitives.purple[600],
  accentActive: colorPrimitives.purple[700],
  accentMuted: colorPrimitives.purple[100],

  destructive: colorPrimitives.red[500],
  destructiveHover: colorPrimitives.red[600],
  destructiveActive: colorPrimitives.red[700],
  destructiveMuted: colorPrimitives.red[100],

  // Overlays
  overlay: 'rgba(0, 0, 0, 0.5)',
  overlayLight: 'rgba(0, 0, 0, 0.3)',
  scrim: 'rgba(0, 0, 0, 0.7)',

  // Input
  inputBackground: colorPrimitives.white,
  inputBackgroundFilled: colorPrimitives.gray[100],
  inputBorder: colorPrimitives.gray[300],
  inputBorderFocused: '#00B2FF',
  inputPlaceholder: colorPrimitives.gray[400],

  // Status bar
  statusBar: colorPrimitives.white,

  // Misc
  divider: colorPrimitives.gray[200],
  skeleton: colorPrimitives.gray[200],
  skeletonHighlight: colorPrimitives.gray[100],
  disabled: colorPrimitives.gray[300],
  disabledText: colorPrimitives.gray[400],
  shadow: 'rgba(0, 0, 0, 0.1)',

  // Semantic
  ...semanticColors,
} as const;

export const darkThemeColors = {
  // Surfaces
  background: '#0f0f0f',
  backgroundSecondary: '#141414',
  card: '#1a1a1a',
  cardElevated: '#222222',
  cardMuted: '#252525',

  // Text
  text: colorPrimitives.white,
  textSecondary: colorPrimitives.gray[400],
  textMuted: colorPrimitives.gray[500],
  textInverse: colorPrimitives.gray[900],
  textOnPrimary: colorPrimitives.white,

  // Borders
  border: '#2a2a2a',
  borderSubtle: '#1f1f1f',
  borderStrong: '#3a3a3a',
  borderFocused: '#00B2FF',

  // Interactive
  primary: '#00B2FF',
  primaryHover: '#33C4FF',
  primaryActive: '#009EE0',
  primaryMuted: 'rgba(0, 178, 255, 0.15)',
  primaryLight: 'rgba(0, 178, 255, 0.2)',
  primaryForeground: colorPrimitives.white,

  // Surfaces
  surface: '#1f1f1f',

  secondary: '#2a2a2a',
  secondaryHover: '#333333',
  secondaryActive: '#3d3d3d',

  accent: colorPrimitives.purple[500],
  accentHover: colorPrimitives.purple[400],
  accentActive: colorPrimitives.purple[600],
  accentMuted: 'rgba(217, 70, 239, 0.15)',

  destructive: colorPrimitives.red[500],
  destructiveHover: colorPrimitives.red[400],
  destructiveActive: colorPrimitives.red[600],
  destructiveMuted: 'rgba(239, 68, 68, 0.15)',

  // Overlays
  overlay: 'rgba(0, 0, 0, 0.7)',
  overlayLight: 'rgba(0, 0, 0, 0.5)',
  scrim: 'rgba(0, 0, 0, 0.85)',

  // Input
  inputBackground: '#1a1a1a',
  inputBackgroundFilled: '#252525',
  inputBorder: '#3a3a3a',
  inputBorderFocused: '#00B2FF',
  inputPlaceholder: colorPrimitives.gray[500],

  // Status bar
  statusBar: '#0f0f0f',

  // Misc
  divider: '#2a2a2a',
  skeleton: '#2a2a2a',
  skeletonHighlight: '#333333',
  disabled: '#333333',
  disabledText: colorPrimitives.gray[600],
  shadow: 'rgba(0, 0, 0, 0.3)',

  // Semantic
  ...semanticColors,
} as const;

export type ThemeColors = typeof lightThemeColors;

// =============================================================================
// SPACING
// =============================================================================

export const spacing = {
  0: 0,
  0.5: 2,
  1: 4,
  1.5: 6,
  2: 8,
  2.5: 10,
  3: 12,
  3.5: 14,
  4: 16,
  5: 20,
  6: 24,
  7: 28,
  8: 32,
  9: 36,
  10: 40,
  11: 44,
  12: 48,
  14: 56,
  16: 64,
  20: 80,
  24: 96,
  28: 112,
  32: 128,
  36: 144,
  40: 160,
  44: 176,
  48: 192,
  52: 208,
  56: 224,
  60: 240,
  64: 256,
  72: 288,
  80: 320,
  96: 384,
} as const;

// Semantic spacing aliases
export const spacingAliases = {
  none: spacing[0],
  xxs: spacing[0.5],
  xs: spacing[1],
  sm: spacing[2],
  md: spacing[4],
  lg: spacing[6],
  xl: spacing[8],
  '2xl': spacing[12],
  '3xl': spacing[16],
  '4xl': spacing[24],
} as const;

// =============================================================================
// TYPOGRAPHY
// =============================================================================

export const fontFamily = {
  // Using system fonts for best performance
  regular: 'System',
  medium: 'System',
  semiBold: 'System',
  bold: 'System',
  mono: 'monospace',
} as const;

export const fontSize = {
  '2xs': 10,
  xs: 12,
  sm: 14,
  base: 16,
  md: 16, // Alias for base
  lg: 18,
  xl: 20,
  '2xl': 24,
  '3xl': 28,
  '4xl': 32,
  '5xl': 40,
  '6xl': 48,
  '7xl': 64,
} as const;

export const fontWeight = {
  regular: '400',
  medium: '500',
  semiBold: '600',
  bold: '700',
} as const;

export const lineHeight = {
  none: 1,
  tight: 1.2,
  snug: 1.375,
  normal: 1.5,
  relaxed: 1.625,
  loose: 2,
} as const;

export const letterSpacing = {
  tighter: -0.8,
  tight: -0.4,
  normal: 0,
  wide: 0.4,
  wider: 0.8,
  widest: 1.6,
} as const;

// Text style presets
export const textStyles = {
  // Headings
  h1: {
    fontSize: fontSize['4xl'],
    fontWeight: fontWeight.bold,
    lineHeight: lineHeight.tight,
    letterSpacing: letterSpacing.tight,
  },
  h2: {
    fontSize: fontSize['2xl'],
    fontWeight: fontWeight.semiBold,
    lineHeight: lineHeight.tight,
    letterSpacing: letterSpacing.tight,
  },
  h3: {
    fontSize: fontSize.xl,
    fontWeight: fontWeight.semiBold,
    lineHeight: lineHeight.snug,
    letterSpacing: letterSpacing.normal,
  },
  h4: {
    fontSize: fontSize.lg,
    fontWeight: fontWeight.medium,
    lineHeight: lineHeight.snug,
    letterSpacing: letterSpacing.normal,
  },

  // Body
  body: {
    fontSize: fontSize.base,
    fontWeight: fontWeight.regular,
    lineHeight: lineHeight.normal,
    letterSpacing: letterSpacing.normal,
  },
  bodyMedium: {
    fontSize: fontSize.base,
    fontWeight: fontWeight.medium,
    lineHeight: lineHeight.normal,
    letterSpacing: letterSpacing.normal,
  },
  bodySmall: {
    fontSize: fontSize.sm,
    fontWeight: fontWeight.regular,
    lineHeight: lineHeight.normal,
    letterSpacing: letterSpacing.normal,
  },

  // Caption & Labels
  caption: {
    fontSize: fontSize.xs,
    fontWeight: fontWeight.regular,
    lineHeight: lineHeight.normal,
    letterSpacing: letterSpacing.wide,
  },
  label: {
    fontSize: fontSize.sm,
    fontWeight: fontWeight.medium,
    lineHeight: lineHeight.normal,
    letterSpacing: letterSpacing.wide,
  },
  labelSmall: {
    fontSize: fontSize.xs,
    fontWeight: fontWeight.medium,
    lineHeight: lineHeight.normal,
    letterSpacing: letterSpacing.wider,
  },

  // Special
  currency: {
    fontSize: fontSize['5xl'],
    fontWeight: fontWeight.bold,
    lineHeight: lineHeight.none,
    letterSpacing: letterSpacing.tight,
    fontVariant: ['tabular-nums'],
  },
  currencySmall: {
    fontSize: fontSize['2xl'],
    fontWeight: fontWeight.semiBold,
    lineHeight: lineHeight.none,
    letterSpacing: letterSpacing.normal,
    fontVariant: ['tabular-nums'],
  },
  mono: {
    fontSize: fontSize.sm,
    fontWeight: fontWeight.regular,
    lineHeight: lineHeight.normal,
    letterSpacing: letterSpacing.normal,
  },
} as const;

// =============================================================================
// BORDER RADIUS
// =============================================================================

export const borderRadius = {
  none: 0,
  xs: 2,
  sm: 4,
  md: 8,
  lg: 12,
  xl: 16,
  '2xl': 24,
  '3xl': 32,
  full: 9999,
} as const;

// =============================================================================
// SHADOWS (Android Elevation)
// =============================================================================

export const shadows = {
  none: {
    shadowColor: 'transparent',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0,
    shadowRadius: 0,
    elevation: 0,
  },
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  lg: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 6,
  },
  xl: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 16,
    elevation: 12,
  },
  '2xl': {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.2,
    shadowRadius: 24,
    elevation: 16,
  },
  fab: {
    shadowColor: colorPrimitives.green[500],
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  card: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 4,
  },
} as const;

// =============================================================================
// ANIMATION
// =============================================================================

export const animation = {
  duration: {
    instant: 0,
    faster: 100,
    fast: 150,
    normal: 300,
    slow: 500,
    slower: 700,
  },
  easing: {
    linear: 'linear',
    easeIn: 'ease-in',
    easeOut: 'ease-out',
    easeInOut: 'ease-in-out',
    // Cubic bezier for spring-like feel
    spring: 'cubic-bezier(0.175, 0.885, 0.32, 1.275)',
  },
} as const;

// =============================================================================
// BREAKPOINTS
// =============================================================================

export const breakpoints = {
  xs: 320, // Small phones
  sm: 375, // Standard phones (iPhone SE, etc.)
  md: 414, // Large phones (iPhone Plus, etc.)
  lg: 480, // Phablets / small tablets
  xl: 600, // Tablets
  '2xl': 768, // Large tablets
} as const;

// =============================================================================
// Z-INDEX
// =============================================================================

export const zIndex = {
  hide: -1,
  base: 0,
  raised: 1,
  dropdown: 10,
  sticky: 20,
  fixed: 30,
  overlay: 40,
  modal: 50,
  popover: 60,
  toast: 70,
  tooltip: 80,
  max: 9999,
} as const;

// =============================================================================
// COMPONENT SIZES
// =============================================================================

export const componentSizes = {
  // Touch targets
  touchTarget: {
    minimum: 44,
    comfortable: 48,
    large: 56,
  },

  // Buttons
  button: {
    sm: { height: 32, paddingX: 12, fontSize: fontSize.sm, iconSize: 16 },
    md: { height: 44, paddingX: 16, fontSize: fontSize.base, iconSize: 20 },
    lg: { height: 52, paddingX: 20, fontSize: fontSize.lg, iconSize: 24 },
    xl: { height: 60, paddingX: 24, fontSize: fontSize.xl, iconSize: 28 },
  },

  // Inputs
  input: {
    sm: { height: 36, paddingX: 12, fontSize: fontSize.sm },
    md: { height: 48, paddingX: 16, fontSize: fontSize.base },
    lg: { height: 56, paddingX: 20, fontSize: fontSize.lg },
  },

  // Icons
  icon: {
    xs: 14,
    sm: 18,
    md: 22,
    lg: 28,
    xl: 36,
    '2xl': 48,
  },

  // Avatar
  avatar: {
    xs: 24,
    sm: 32,
    md: 40,
    lg: 56,
    xl: 72,
    '2xl': 96,
  },

  // Cards
  card: {
    padding: {
      sm: spacing[3],
      md: spacing[4],
      lg: spacing[6],
    },
    borderRadius: borderRadius.xl,
  },

  // Lists
  listItem: {
    height: 56,
    heightCompact: 48,
    heightLarge: 72,
    paddingX: spacing[4],
  },

  // Headers
  header: {
    height: 56,
    heightLarge: 64,
    paddingX: spacing[4],
  },

  // Bottom tab bar
  tabBar: {
    height: 56,
    iconSize: 24,
    labelSize: fontSize.xs,
  },

  // FAB
  fab: {
    size: 56,
    sizeSmall: 40,
    iconSize: 24,
  },

  // Numpad
  numpad: {
    buttonSize: 72,
    gap: spacing[2],
  },
} as const;

// =============================================================================
// EXPORT ALL TOKENS
// =============================================================================

export const tokens = {
  colors: {
    primitives: colorPrimitives,
    semantic: semanticColors,
    light: lightThemeColors,
    dark: darkThemeColors,
  },
  spacing,
  spacingAliases,
  fontFamily,
  fontSize,
  fontWeight,
  lineHeight,
  letterSpacing,
  textStyles,
  borderRadius,
  shadows,
  animation,
  breakpoints,
  zIndex,
  componentSizes,
} as const;

export type Tokens = typeof tokens;
