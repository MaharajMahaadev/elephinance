/**
 * Card Component
 * Container for grouped content with variants
 */

import React, { useMemo } from 'react';
import {
  View,
  Pressable,
  PressableProps,
  StyleSheet,
  ViewStyle,
} from 'react-native';
import { useThemeColors } from '../../theme';
import { borderRadius, spacing, ThemeColors } from '../../theme/tokens';

// =============================================================================
// TYPES
// =============================================================================

export type CardVariant =
  | 'default'
  | 'elevated'
  | 'outlined'
  | 'filled'
  | 'interactive';

export type CardPadding = 'none' | 'sm' | 'md' | 'lg';

export type CardRounded = 'sm' | 'md' | 'lg' | 'xl';

export interface CardProps {
  /**
   * Card variant
   * @default 'default'
   */
  variant?: CardVariant;

  /**
   * Padding inside the card
   * @default 'md'
   */
  padding?: CardPadding;

  /**
   * Border radius
   * @default 'lg'
   */
  rounded?: CardRounded;

  /**
   * Press handler (makes card interactive)
   */
  onPress?: PressableProps['onPress'];

  /**
   * Long press handler
   */
  onLongPress?: PressableProps['onLongPress'];

  /**
   * Custom style override
   */
  style?: ViewStyle;

  /**
   * Children content
   */
  children: React.ReactNode;
}

// =============================================================================
// CONFIGURATIONS
// =============================================================================

const paddingConfig: Record<CardPadding, number> = {
  none: 0,
  sm: spacing[2],
  md: spacing[4],
  lg: spacing[6],
};

const roundedConfig: Record<CardRounded, number> = {
  sm: borderRadius.sm,
  md: borderRadius.md,
  lg: borderRadius.lg,
  xl: borderRadius.xl,
};

// =============================================================================
// VARIANT STYLES
// =============================================================================

interface VariantStyles {
  container: ViewStyle;
  containerPressed?: ViewStyle;
}

const getVariantStyles = (
  variant: CardVariant,
  colors: ThemeColors
): VariantStyles => {
  switch (variant) {
    case 'default':
      return {
        container: {
          backgroundColor: colors.card,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.08,
          shadowRadius: 4,
          elevation: 2,
        },
      };

    case 'elevated':
      return {
        container: {
          backgroundColor: colors.cardElevated,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: 0.12,
          shadowRadius: 8,
          elevation: 4,
        },
      };

    case 'outlined':
      return {
        container: {
          backgroundColor: colors.card,
          borderWidth: 1,
          borderColor: colors.border,
        },
      };

    case 'filled':
      return {
        container: {
          backgroundColor: colors.secondary,
        },
      };

    case 'interactive':
      return {
        container: {
          backgroundColor: colors.card,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.08,
          shadowRadius: 4,
          elevation: 2,
        },
        containerPressed: {
          backgroundColor: colors.cardMuted,
          transform: [{ scale: 0.98 }],
        },
      };

    default:
      return {
        container: {
          backgroundColor: colors.card,
        },
      };
  }
};

// =============================================================================
// COMPONENT
// =============================================================================

export const Card: React.FC<CardProps> = ({
  variant = 'default',
  padding = 'md',
  rounded = 'lg',
  onPress,
  onLongPress,
  style,
  children,
}) => {
  const colors = useThemeColors();
  const variantStyles = useMemo(
    () => getVariantStyles(variant, colors),
    [variant, colors]
  );

  const baseStyle: ViewStyle = useMemo(
    () => ({
      padding: paddingConfig[padding],
      borderRadius: roundedConfig[rounded],
      overflow: 'hidden',
    }),
    [padding, rounded]
  );

  // Interactive cards use Pressable
  if (onPress || onLongPress || variant === 'interactive') {
    return (
      <Pressable
        onPress={onPress}
        onLongPress={onLongPress}
        style={({ pressed }) => [
          styles.base,
          baseStyle,
          variantStyles.container,
          pressed && variantStyles.containerPressed,
          style,
        ]}
        accessibilityRole="button"
      >
        {children}
      </Pressable>
    );
  }

  // Non-interactive cards use View
  return (
    <View style={[styles.base, baseStyle, variantStyles.container, style]}>
      {children}
    </View>
  );
};

// =============================================================================
// STYLES
// =============================================================================

const styles = StyleSheet.create({
  base: {
    // Base styles that apply to all cards
  },
});

// =============================================================================
// CONVENIENCE COMPONENTS
// =============================================================================

export const ElevatedCard: React.FC<Omit<CardProps, 'variant'>> = (props) => (
  <Card variant="elevated" {...props} />
);

export const OutlinedCard: React.FC<Omit<CardProps, 'variant'>> = (props) => (
  <Card variant="outlined" {...props} />
);

export const InteractiveCard: React.FC<Omit<CardProps, 'variant'>> = (props) => (
  <Card variant="interactive" {...props} />
);

// =============================================================================
// DEFAULT EXPORT
// =============================================================================

export default Card;
