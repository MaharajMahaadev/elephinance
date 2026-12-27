/**
 * Text Component
 * Consistent typography across the app
 */

import React, { useMemo } from 'react';
import {
  Text as RNText,
  TextProps as RNTextProps,
  StyleSheet,
  TextStyle,
} from 'react-native';
import { useThemeColors } from '../../theme';
import { fontSize, fontWeight, lineHeight, ThemeColors } from '../../theme/tokens';

// =============================================================================
// TYPES
// =============================================================================

export type TextVariant =
  | 'h1'
  | 'h2'
  | 'h3'
  | 'h4'
  | 'body'
  | 'bodyLarge'
  | 'bodyMedium'
  | 'bodySmall'
  | 'caption'
  | 'label'
  | 'labelSmall'
  | 'currency'
  | 'currencySmall';

export type TextColor =
  | 'primary'
  | 'secondary'
  | 'muted'
  | 'inverse'
  | 'error'
  | 'success'
  | 'warning'
  | 'info'
  | 'income'
  | 'expense'
  | 'accent'
  | 'inherit';

export type TextWeight = 'regular' | 'medium' | 'semiBold' | 'bold';

export type TextAlign = 'left' | 'center' | 'right' | 'auto';

export interface TextProps extends Omit<RNTextProps, 'style'> {
  /**
   * Typography variant
   * @default 'body'
   */
  variant?: TextVariant;

  /**
   * Text color
   * @default 'primary'
   */
  color?: TextColor;

  /**
   * Font weight override
   */
  weight?: TextWeight;

  /**
   * Text alignment
   * @default 'left'
   */
  align?: TextAlign;

  /**
   * Make text selectable
   * @default false
   */
  selectable?: boolean;

  /**
   * Apply tabular (monospace) numbers
   * @default false
   */
  tabularNumbers?: boolean;

  /**
   * Custom style override
   */
  style?: TextStyle;

  /**
   * Children content
   */
  children: React.ReactNode;
}

// =============================================================================
// VARIANT STYLES
// =============================================================================

const variantStyles: Record<TextVariant, TextStyle> = {
  h1: {
    fontSize: fontSize['4xl'],
    fontWeight: fontWeight.bold as TextStyle['fontWeight'],
    lineHeight: fontSize['4xl'] * lineHeight.tight,
    letterSpacing: -0.5,
  },
  h2: {
    fontSize: fontSize['2xl'],
    fontWeight: fontWeight.semiBold as TextStyle['fontWeight'],
    lineHeight: fontSize['2xl'] * lineHeight.tight,
    letterSpacing: -0.3,
  },
  h3: {
    fontSize: fontSize.xl,
    fontWeight: fontWeight.semiBold as TextStyle['fontWeight'],
    lineHeight: fontSize.xl * lineHeight.snug,
  },
  h4: {
    fontSize: fontSize.lg,
    fontWeight: fontWeight.medium as TextStyle['fontWeight'],
    lineHeight: fontSize.lg * lineHeight.snug,
  },
  body: {
    fontSize: fontSize.base,
    fontWeight: fontWeight.regular as TextStyle['fontWeight'],
    lineHeight: fontSize.base * lineHeight.normal,
  },
  bodyLarge: {
    fontSize: fontSize.lg,
    fontWeight: fontWeight.regular as TextStyle['fontWeight'],
    lineHeight: fontSize.lg * lineHeight.normal,
  },
  bodyMedium: {
    fontSize: fontSize.base,
    fontWeight: fontWeight.medium as TextStyle['fontWeight'],
    lineHeight: fontSize.base * lineHeight.normal,
  },
  bodySmall: {
    fontSize: fontSize.sm,
    fontWeight: fontWeight.regular as TextStyle['fontWeight'],
    lineHeight: fontSize.sm * lineHeight.normal,
  },
  caption: {
    fontSize: fontSize.xs,
    fontWeight: fontWeight.regular as TextStyle['fontWeight'],
    lineHeight: fontSize.xs * lineHeight.normal,
  },
  label: {
    fontSize: fontSize.sm,
    fontWeight: fontWeight.medium as TextStyle['fontWeight'],
    lineHeight: fontSize.sm * lineHeight.normal,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  labelSmall: {
    fontSize: fontSize.xs,
    fontWeight: fontWeight.medium as TextStyle['fontWeight'],
    lineHeight: fontSize.xs * lineHeight.normal,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  currency: {
    fontSize: fontSize['5xl'],
    fontWeight: fontWeight.bold as TextStyle['fontWeight'],
    lineHeight: fontSize['5xl'],
    letterSpacing: -1,
  },
  currencySmall: {
    fontSize: fontSize['2xl'],
    fontWeight: fontWeight.semiBold as TextStyle['fontWeight'],
    lineHeight: fontSize['2xl'],
    letterSpacing: -0.5,
  },
};

// =============================================================================
// COLOR MAPPING
// =============================================================================

const getTextColor = (color: TextColor, colors: ThemeColors): string => {
  switch (color) {
    case 'primary':
      return colors.text;
    case 'secondary':
      return colors.textSecondary;
    case 'muted':
      return colors.textMuted;
    case 'inverse':
      return colors.textInverse;
    case 'error':
      return colors.error;
    case 'success':
      return colors.success;
    case 'warning':
      return colors.warning;
    case 'info':
      return colors.info;
    case 'income':
      return colors.income;
    case 'expense':
      return colors.expense;
    case 'accent':
      return colors.accent;
    case 'inherit':
    default:
      return colors.text;
  }
};

// =============================================================================
// WEIGHT MAPPING
// =============================================================================

const weightStyles: Record<TextWeight, TextStyle['fontWeight']> = {
  regular: fontWeight.regular as TextStyle['fontWeight'],
  medium: fontWeight.medium as TextStyle['fontWeight'],
  semiBold: fontWeight.semiBold as TextStyle['fontWeight'],
  bold: fontWeight.bold as TextStyle['fontWeight'],
};

// =============================================================================
// COMPONENT
// =============================================================================

export const Text: React.FC<TextProps> = ({
  variant = 'body',
  color = 'primary',
  weight,
  align = 'left',
  selectable = false,
  tabularNumbers = false,
  style,
  children,
  ...props
}) => {
  const colors = useThemeColors();

  const computedStyle = useMemo<TextStyle>(() => {
    const baseStyle = variantStyles[variant];
    const textColor = color === 'inherit' ? undefined : getTextColor(color, colors);

    return {
      ...baseStyle,
      ...(textColor && { color: textColor }),
      ...(weight && { fontWeight: weightStyles[weight] }),
      textAlign: align,
      ...(tabularNumbers && { fontVariant: ['tabular-nums'] }),
      ...style,
    };
  }, [variant, color, weight, align, tabularNumbers, colors, style]);

  return (
    <RNText
      style={computedStyle}
      selectable={selectable}
      {...props}
    >
      {children}
    </RNText>
  );
};

// =============================================================================
// CONVENIENCE COMPONENTS
// =============================================================================

export const H1: React.FC<Omit<TextProps, 'variant'>> = (props) => (
  <Text variant="h1" {...props} />
);

export const H2: React.FC<Omit<TextProps, 'variant'>> = (props) => (
  <Text variant="h2" {...props} />
);

export const H3: React.FC<Omit<TextProps, 'variant'>> = (props) => (
  <Text variant="h3" {...props} />
);

export const H4: React.FC<Omit<TextProps, 'variant'>> = (props) => (
  <Text variant="h4" {...props} />
);

export const Body: React.FC<Omit<TextProps, 'variant'>> = (props) => (
  <Text variant="body" {...props} />
);

export const BodySmall: React.FC<Omit<TextProps, 'variant'>> = (props) => (
  <Text variant="bodySmall" {...props} />
);

export const Caption: React.FC<Omit<TextProps, 'variant'>> = (props) => (
  <Text variant="caption" color="secondary" {...props} />
);

export const Label: React.FC<Omit<TextProps, 'variant'>> = (props) => (
  <Text variant="label" color="secondary" {...props} />
);

export const Currency: React.FC<Omit<TextProps, 'variant'>> = (props) => (
  <Text variant="currency" tabularNumbers {...props} />
);

export const CurrencySmall: React.FC<Omit<TextProps, 'variant'>> = (props) => (
  <Text variant="currencySmall" tabularNumbers {...props} />
);

// =============================================================================
// DEFAULT EXPORT
// =============================================================================

export default Text;
