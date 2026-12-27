/**
 * Icon Component
 * Consistent icon rendering with theme integration
 */

import React, { useMemo } from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import { useThemeColors } from '../../theme';
import { ThemeColors, componentSizes } from '../../theme/tokens';

// =============================================================================
// TYPES
// =============================================================================

export type IconSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

export type IconColor =
  | 'primary'
  | 'secondary'
  | 'muted'
  | 'inverse'
  | 'error'
  | 'success'
  | 'warning'
  | 'info'
  | 'accent'
  | 'income'
  | 'expense'
  | 'inherit';

export interface IconProps {
  /**
   * Icon component from lucide-react-native or similar
   * Pass the actual icon component, e.g., <Icon icon={Home} />
   */
  icon: React.ComponentType<{
    size?: number;
    color?: string;
    strokeWidth?: number;
  }>;

  /**
   * Icon size
   * @default 'md'
   */
  size?: IconSize | number;

  /**
   * Icon color
   * @default 'primary'
   */
  color?: IconColor | string;

  /**
   * Stroke width
   * @default 2
   */
  strokeWidth?: number;

  /**
   * Container style override
   */
  style?: ViewStyle;

  /**
   * Accessibility label
   */
  accessibilityLabel?: string;
}

// =============================================================================
// SIZE CONFIGURATIONS
// =============================================================================

const sizeConfig: Record<IconSize, number> = {
  xs: componentSizes.icon.xs,
  sm: componentSizes.icon.sm,
  md: componentSizes.icon.md,
  lg: componentSizes.icon.lg,
  xl: componentSizes.icon.xl,
};

// =============================================================================
// COLOR MAPPING
// =============================================================================

const getIconColor = (color: IconColor | string, colors: ThemeColors): string => {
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
    case 'accent':
      return colors.accent;
    case 'income':
      return colors.income;
    case 'expense':
      return colors.expense;
    case 'inherit':
      return 'currentColor';
    default:
      // If it's a custom color string, use it directly
      return color;
  }
};

// =============================================================================
// COMPONENT
// =============================================================================

export const Icon: React.FC<IconProps> = ({
  icon: IconComponent,
  size = 'md',
  color = 'primary',
  strokeWidth = 2,
  style,
  accessibilityLabel,
}) => {
  const colors = useThemeColors();

  const iconSize = useMemo(
    () => (typeof size === 'number' ? size : sizeConfig[size]),
    [size]
  );

  const iconColor = useMemo(
    () => getIconColor(color, colors),
    [color, colors]
  );

  return (
    <View
      style={[styles.container, style]}
      accessibilityLabel={accessibilityLabel}
      accessibilityRole="image"
    >
      <IconComponent
        size={iconSize}
        color={iconColor}
        strokeWidth={strokeWidth}
      />
    </View>
  );
};

// =============================================================================
// STYLES
// =============================================================================

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});

// =============================================================================
// ICON WRAPPER FOR CUSTOM RENDERING
// =============================================================================

export interface IconWrapperProps {
  /**
   * Size of the wrapper (creates a square container)
   */
  size: number;

  /**
   * Background color
   */
  backgroundColor?: string;

  /**
   * Border radius
   */
  rounded?: boolean | number;

  /**
   * Container style override
   */
  style?: ViewStyle;

  /**
   * Children (typically an Icon component)
   */
  children: React.ReactNode;
}

export const IconWrapper: React.FC<IconWrapperProps> = ({
  size,
  backgroundColor,
  rounded = false,
  style,
  children,
}) => {
  const borderRadius = useMemo(() => {
    if (typeof rounded === 'number') return rounded;
    if (rounded) return size / 2;
    return 0;
  }, [rounded, size]);

  return (
    <View
      style={[
        styles.wrapper,
        {
          width: size,
          height: size,
          borderRadius,
          backgroundColor,
        },
        style,
      ]}
    >
      {children}
    </View>
  );
};

// Add wrapper styles
StyleSheet.create({
  ...styles,
  wrapper: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});

// =============================================================================
// DEFAULT EXPORT
// =============================================================================

export default Icon;
