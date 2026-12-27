/**
 * Global Styles - Reusable style compositions
 * Elephinance Design System
 */

import { StyleSheet, Platform, ViewStyle, TextStyle } from 'react-native';
import {
  spacing,
  borderRadius,
  shadows,
  fontSize,
  fontWeight,
  lineHeight,
  componentSizes,
  lightThemeColors,
  darkThemeColors,
  ThemeColors,
} from './tokens';

// =============================================================================
// LAYOUT STYLES
// =============================================================================

export const layoutStyles = StyleSheet.create({
  // Flex containers
  flex1: {
    flex: 1,
  },
  flexGrow: {
    flexGrow: 1,
  },
  flexShrink: {
    flexShrink: 1,
  },

  // Flex directions
  row: {
    flexDirection: 'row',
  },
  rowReverse: {
    flexDirection: 'row-reverse',
  },
  column: {
    flexDirection: 'column',
  },
  columnReverse: {
    flexDirection: 'column-reverse',
  },

  // Flex wrap
  wrap: {
    flexWrap: 'wrap',
  },
  nowrap: {
    flexWrap: 'nowrap',
  },

  // Justify content
  justifyStart: {
    justifyContent: 'flex-start',
  },
  justifyCenter: {
    justifyContent: 'center',
  },
  justifyEnd: {
    justifyContent: 'flex-end',
  },
  justifyBetween: {
    justifyContent: 'space-between',
  },
  justifyAround: {
    justifyContent: 'space-around',
  },
  justifyEvenly: {
    justifyContent: 'space-evenly',
  },

  // Align items
  itemsStart: {
    alignItems: 'flex-start',
  },
  itemsCenter: {
    alignItems: 'center',
  },
  itemsEnd: {
    alignItems: 'flex-end',
  },
  itemsStretch: {
    alignItems: 'stretch',
  },
  itemsBaseline: {
    alignItems: 'baseline',
  },

  // Align self
  selfStart: {
    alignSelf: 'flex-start',
  },
  selfCenter: {
    alignSelf: 'center',
  },
  selfEnd: {
    alignSelf: 'flex-end',
  },
  selfStretch: {
    alignSelf: 'stretch',
  },

  // Common combinations
  center: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  rowCenter: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  rowEnd: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
  },

  // Absolute positioning
  absolute: {
    position: 'absolute',
  },
  absoluteFill: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  absoluteTopLeft: {
    position: 'absolute',
    top: 0,
    left: 0,
  },
  absoluteTopRight: {
    position: 'absolute',
    top: 0,
    right: 0,
  },
  absoluteBottomLeft: {
    position: 'absolute',
    bottom: 0,
    left: 0,
  },
  absoluteBottomRight: {
    position: 'absolute',
    bottom: 0,
    right: 0,
  },

  // Full dimensions
  fullWidth: {
    width: '100%',
  },
  fullHeight: {
    height: '100%',
  },
  full: {
    width: '100%',
    height: '100%',
  },

  // Overflow
  overflowHidden: {
    overflow: 'hidden',
  },
  overflowVisible: {
    overflow: 'visible',
  },
});

// =============================================================================
// SPACING STYLES
// =============================================================================

export const spacingStyles = StyleSheet.create({
  // Padding all
  p0: { padding: spacing[0] },
  p1: { padding: spacing[1] },
  p2: { padding: spacing[2] },
  p3: { padding: spacing[3] },
  p4: { padding: spacing[4] },
  p5: { padding: spacing[5] },
  p6: { padding: spacing[6] },
  p8: { padding: spacing[8] },

  // Padding horizontal
  px0: { paddingHorizontal: spacing[0] },
  px1: { paddingHorizontal: spacing[1] },
  px2: { paddingHorizontal: spacing[2] },
  px3: { paddingHorizontal: spacing[3] },
  px4: { paddingHorizontal: spacing[4] },
  px5: { paddingHorizontal: spacing[5] },
  px6: { paddingHorizontal: spacing[6] },

  // Padding vertical
  py0: { paddingVertical: spacing[0] },
  py1: { paddingVertical: spacing[1] },
  py2: { paddingVertical: spacing[2] },
  py3: { paddingVertical: spacing[3] },
  py4: { paddingVertical: spacing[4] },
  py5: { paddingVertical: spacing[5] },
  py6: { paddingVertical: spacing[6] },

  // Margin all
  m0: { margin: spacing[0] },
  m1: { margin: spacing[1] },
  m2: { margin: spacing[2] },
  m3: { margin: spacing[3] },
  m4: { margin: spacing[4] },
  m5: { margin: spacing[5] },
  m6: { margin: spacing[6] },
  m8: { margin: spacing[8] },

  // Margin horizontal
  mx0: { marginHorizontal: spacing[0] },
  mx1: { marginHorizontal: spacing[1] },
  mx2: { marginHorizontal: spacing[2] },
  mx3: { marginHorizontal: spacing[3] },
  mx4: { marginHorizontal: spacing[4] },
  mx5: { marginHorizontal: spacing[5] },
  mx6: { marginHorizontal: spacing[6] },
  mxAuto: { marginHorizontal: 'auto' },

  // Margin vertical
  my0: { marginVertical: spacing[0] },
  my1: { marginVertical: spacing[1] },
  my2: { marginVertical: spacing[2] },
  my3: { marginVertical: spacing[3] },
  my4: { marginVertical: spacing[4] },
  my5: { marginVertical: spacing[5] },
  my6: { marginVertical: spacing[6] },

  // Margin bottom (common for list items)
  mb0: { marginBottom: spacing[0] },
  mb1: { marginBottom: spacing[1] },
  mb2: { marginBottom: spacing[2] },
  mb3: { marginBottom: spacing[3] },
  mb4: { marginBottom: spacing[4] },
  mb5: { marginBottom: spacing[5] },
  mb6: { marginBottom: spacing[6] },
  mb8: { marginBottom: spacing[8] },

  // Margin top
  mt0: { marginTop: spacing[0] },
  mt1: { marginTop: spacing[1] },
  mt2: { marginTop: spacing[2] },
  mt3: { marginTop: spacing[3] },
  mt4: { marginTop: spacing[4] },
  mt5: { marginTop: spacing[5] },
  mt6: { marginTop: spacing[6] },
  mt8: { marginTop: spacing[8] },

  // Gap (for flex containers)
  gap1: { gap: spacing[1] },
  gap2: { gap: spacing[2] },
  gap3: { gap: spacing[3] },
  gap4: { gap: spacing[4] },
  gap5: { gap: spacing[5] },
  gap6: { gap: spacing[6] },
});

// =============================================================================
// BORDER RADIUS STYLES
// =============================================================================

export const radiusStyles = StyleSheet.create({
  roundedNone: { borderRadius: borderRadius.none },
  roundedXs: { borderRadius: borderRadius.xs },
  roundedSm: { borderRadius: borderRadius.sm },
  roundedMd: { borderRadius: borderRadius.md },
  roundedLg: { borderRadius: borderRadius.lg },
  roundedXl: { borderRadius: borderRadius.xl },
  rounded2xl: { borderRadius: borderRadius['2xl'] },
  rounded3xl: { borderRadius: borderRadius['3xl'] },
  roundedFull: { borderRadius: borderRadius.full },
});

// =============================================================================
// SHADOW STYLES
// =============================================================================

export const shadowStyles = StyleSheet.create({
  shadowNone: shadows.none,
  shadowSm: shadows.sm,
  shadowMd: shadows.md,
  shadowLg: shadows.lg,
  shadowXl: shadows.xl,
  shadow2xl: shadows['2xl'],
  shadowFab: shadows.fab,
  shadowCard: shadows.card,
});

// =============================================================================
// COMPONENT PRESETS (Theme-aware)
// =============================================================================

/**
 * Create themed styles for components
 */
export const createThemedStyles = (isDark: boolean) => {
  const colors = isDark ? darkThemeColors : lightThemeColors;

  return StyleSheet.create({
    // Screen container
    screenContainer: {
      flex: 1,
      backgroundColor: colors.background,
    },

    // Safe horizontal padding for screens
    screenPadding: {
      paddingHorizontal: spacing[4],
    },

    // Card variants
    card: {
      backgroundColor: colors.card,
      borderRadius: borderRadius.xl,
      padding: spacing[4],
      ...shadows.card,
    },

    cardElevated: {
      backgroundColor: colors.cardElevated,
      borderRadius: borderRadius.xl,
      padding: spacing[4],
      ...shadows.lg,
    },

    cardOutlined: {
      backgroundColor: colors.card,
      borderRadius: borderRadius.xl,
      padding: spacing[4],
      borderWidth: 1,
      borderColor: colors.border,
    },

    cardMuted: {
      backgroundColor: colors.cardMuted,
      borderRadius: borderRadius.xl,
      padding: spacing[4],
    },

    // List item
    listItem: {
      flexDirection: 'row',
      alignItems: 'center',
      height: componentSizes.listItem.height,
      paddingHorizontal: componentSizes.listItem.paddingX,
      backgroundColor: colors.card,
    },

    listItemCompact: {
      flexDirection: 'row',
      alignItems: 'center',
      height: componentSizes.listItem.heightCompact,
      paddingHorizontal: componentSizes.listItem.paddingX,
      backgroundColor: colors.card,
    },

    // Input
    input: {
      height: componentSizes.input.md.height,
      paddingHorizontal: componentSizes.input.md.paddingX,
      backgroundColor: colors.inputBackground,
      borderWidth: 1,
      borderColor: colors.inputBorder,
      borderRadius: borderRadius.lg,
      fontSize: componentSizes.input.md.fontSize,
      color: colors.text,
    },

    inputFilled: {
      height: componentSizes.input.md.height,
      paddingHorizontal: componentSizes.input.md.paddingX,
      backgroundColor: colors.inputBackgroundFilled,
      borderRadius: borderRadius.lg,
      fontSize: componentSizes.input.md.fontSize,
      color: colors.text,
    },

    // Button base
    buttonBase: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: borderRadius.lg,
    },

    buttonPrimary: {
      backgroundColor: colors.primary,
      height: componentSizes.button.md.height,
      paddingHorizontal: componentSizes.button.md.paddingX,
    },

    buttonSecondary: {
      backgroundColor: colors.secondary,
      height: componentSizes.button.md.height,
      paddingHorizontal: componentSizes.button.md.paddingX,
    },

    buttonOutline: {
      backgroundColor: 'transparent',
      borderWidth: 2,
      borderColor: colors.primary,
      height: componentSizes.button.md.height,
      paddingHorizontal: componentSizes.button.md.paddingX,
    },

    buttonGhost: {
      backgroundColor: 'transparent',
      height: componentSizes.button.md.height,
      paddingHorizontal: componentSizes.button.md.paddingX,
    },

    buttonDestructive: {
      backgroundColor: colors.destructive,
      height: componentSizes.button.md.height,
      paddingHorizontal: componentSizes.button.md.paddingX,
    },

    // Divider
    divider: {
      height: StyleSheet.hairlineWidth,
      backgroundColor: colors.divider,
    },

    dividerThick: {
      height: 1,
      backgroundColor: colors.divider,
    },

    // Header
    header: {
      height: componentSizes.header.height,
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: componentSizes.header.paddingX,
      backgroundColor: colors.background,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: colors.border,
    },

    // Tab bar
    tabBar: {
      height: componentSizes.tabBar.height,
      flexDirection: 'row',
      backgroundColor: colors.card,
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: colors.border,
    },

    // FAB
    fab: {
      position: 'absolute',
      bottom: spacing[6],
      right: spacing[4],
      width: componentSizes.fab.size,
      height: componentSizes.fab.size,
      borderRadius: componentSizes.fab.size / 2,
      backgroundColor: colors.primary,
      alignItems: 'center',
      justifyContent: 'center',
      ...shadows.fab,
    },

    fabSmall: {
      position: 'absolute',
      bottom: spacing[6],
      right: spacing[4],
      width: componentSizes.fab.sizeSmall,
      height: componentSizes.fab.sizeSmall,
      borderRadius: componentSizes.fab.sizeSmall / 2,
      backgroundColor: colors.primary,
      alignItems: 'center',
      justifyContent: 'center',
      ...shadows.md,
    },

    // Badge
    badge: {
      minWidth: 20,
      height: 20,
      borderRadius: 10,
      paddingHorizontal: spacing[1.5],
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: colors.primary,
    },

    badgeDot: {
      width: 8,
      height: 8,
      borderRadius: 4,
      backgroundColor: colors.error,
    },

    // Chip
    chip: {
      flexDirection: 'row',
      alignItems: 'center',
      height: 32,
      paddingHorizontal: spacing[3],
      borderRadius: borderRadius.full,
      backgroundColor: colors.secondary,
    },

    chipSelected: {
      flexDirection: 'row',
      alignItems: 'center',
      height: 32,
      paddingHorizontal: spacing[3],
      borderRadius: borderRadius.full,
      backgroundColor: colors.primary,
    },

    // Skeleton
    skeleton: {
      backgroundColor: colors.skeleton,
      borderRadius: borderRadius.md,
    },

    // Overlay
    overlay: {
      ...StyleSheet.absoluteFillObject,
      backgroundColor: colors.overlay,
    },

    overlayLight: {
      ...StyleSheet.absoluteFillObject,
      backgroundColor: colors.overlayLight,
    },
  });
};

// =============================================================================
// TEXT STYLE PRESETS (Theme-aware)
// =============================================================================

export const createThemedTextStyles = (isDark: boolean) => {
  const colors = isDark ? darkThemeColors : lightThemeColors;

  return StyleSheet.create({
    // Headings
    h1: {
      fontSize: fontSize['4xl'],
      fontWeight: fontWeight.bold as TextStyle['fontWeight'],
      lineHeight: fontSize['4xl'] * lineHeight.tight,
      color: colors.text,
    },
    h2: {
      fontSize: fontSize['2xl'],
      fontWeight: fontWeight.semiBold as TextStyle['fontWeight'],
      lineHeight: fontSize['2xl'] * lineHeight.tight,
      color: colors.text,
    },
    h3: {
      fontSize: fontSize.xl,
      fontWeight: fontWeight.semiBold as TextStyle['fontWeight'],
      lineHeight: fontSize.xl * lineHeight.snug,
      color: colors.text,
    },
    h4: {
      fontSize: fontSize.lg,
      fontWeight: fontWeight.medium as TextStyle['fontWeight'],
      lineHeight: fontSize.lg * lineHeight.snug,
      color: colors.text,
    },

    // Body
    body: {
      fontSize: fontSize.base,
      fontWeight: fontWeight.regular as TextStyle['fontWeight'],
      lineHeight: fontSize.base * lineHeight.normal,
      color: colors.text,
    },
    bodyMedium: {
      fontSize: fontSize.base,
      fontWeight: fontWeight.medium as TextStyle['fontWeight'],
      lineHeight: fontSize.base * lineHeight.normal,
      color: colors.text,
    },
    bodySmall: {
      fontSize: fontSize.sm,
      fontWeight: fontWeight.regular as TextStyle['fontWeight'],
      lineHeight: fontSize.sm * lineHeight.normal,
      color: colors.text,
    },

    // Secondary text
    textSecondary: {
      fontSize: fontSize.base,
      fontWeight: fontWeight.regular as TextStyle['fontWeight'],
      lineHeight: fontSize.base * lineHeight.normal,
      color: colors.textSecondary,
    },
    textMuted: {
      fontSize: fontSize.sm,
      fontWeight: fontWeight.regular as TextStyle['fontWeight'],
      lineHeight: fontSize.sm * lineHeight.normal,
      color: colors.textMuted,
    },

    // Caption & Labels
    caption: {
      fontSize: fontSize.xs,
      fontWeight: fontWeight.regular as TextStyle['fontWeight'],
      lineHeight: fontSize.xs * lineHeight.normal,
      color: colors.textSecondary,
    },
    label: {
      fontSize: fontSize.sm,
      fontWeight: fontWeight.medium as TextStyle['fontWeight'],
      lineHeight: fontSize.sm * lineHeight.normal,
      color: colors.textSecondary,
      textTransform: 'uppercase',
      letterSpacing: 0.5,
    },
    labelSmall: {
      fontSize: fontSize.xs,
      fontWeight: fontWeight.medium as TextStyle['fontWeight'],
      lineHeight: fontSize.xs * lineHeight.normal,
      color: colors.textSecondary,
      textTransform: 'uppercase',
      letterSpacing: 0.8,
    },

    // Currency
    currency: {
      fontSize: fontSize['5xl'],
      fontWeight: fontWeight.bold as TextStyle['fontWeight'],
      color: colors.text,
      fontVariant: ['tabular-nums'],
    },
    currencySmall: {
      fontSize: fontSize['2xl'],
      fontWeight: fontWeight.semiBold as TextStyle['fontWeight'],
      color: colors.text,
      fontVariant: ['tabular-nums'],
    },
    currencyIncome: {
      fontSize: fontSize['2xl'],
      fontWeight: fontWeight.semiBold as TextStyle['fontWeight'],
      color: colors.income,
      fontVariant: ['tabular-nums'],
    },
    currencyExpense: {
      fontSize: fontSize['2xl'],
      fontWeight: fontWeight.semiBold as TextStyle['fontWeight'],
      color: colors.expense,
      fontVariant: ['tabular-nums'],
    },

    // Button text
    buttonText: {
      fontSize: fontSize.base,
      fontWeight: fontWeight.semiBold as TextStyle['fontWeight'],
      color: colors.textOnPrimary,
    },
    buttonTextSmall: {
      fontSize: fontSize.sm,
      fontWeight: fontWeight.semiBold as TextStyle['fontWeight'],
      color: colors.textOnPrimary,
    },

    // Link
    link: {
      fontSize: fontSize.base,
      fontWeight: fontWeight.medium as TextStyle['fontWeight'],
      color: colors.primary,
    },

    // Error
    error: {
      fontSize: fontSize.sm,
      fontWeight: fontWeight.regular as TextStyle['fontWeight'],
      color: colors.error,
    },

    // Success
    success: {
      fontSize: fontSize.sm,
      fontWeight: fontWeight.regular as TextStyle['fontWeight'],
      color: colors.success,
    },
  });
};

// =============================================================================
// HELPER FUNCTIONS
// =============================================================================

/**
 * Combine multiple style objects
 */
export const combineStyles = <T extends ViewStyle | TextStyle>(
  ...styles: (T | undefined | null | false)[]
): T => {
  return Object.assign({}, ...styles.filter(Boolean)) as T;
};

/**
 * Create conditional styles
 */
export const conditionalStyle = <T extends ViewStyle | TextStyle>(
  condition: boolean,
  trueStyle: T,
  falseStyle?: T
): T | undefined => {
  if (condition) return trueStyle;
  return falseStyle;
};

/**
 * Platform-specific styles
 */
export const platformStyles = <T extends ViewStyle | TextStyle>(
  ios: T,
  android: T
): T => {
  return Platform.OS === 'ios' ? ios : android;
};

// =============================================================================
// EXPORTS
// =============================================================================

export const globalStyles = {
  layout: layoutStyles,
  spacing: spacingStyles,
  radius: radiusStyles,
  shadow: shadowStyles,
  createThemed: createThemedStyles,
  createThemedText: createThemedTextStyles,
};
