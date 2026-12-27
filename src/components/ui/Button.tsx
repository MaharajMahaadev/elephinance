/**
 * Button Component
 * All interactive buttons with variants and states
 */

import React, { useCallback, useMemo } from 'react';
import {
  Pressable,
  PressableProps,
  StyleSheet,
  ViewStyle,
  TextStyle,
  ActivityIndicator,
  View,
} from 'react-native';
import { useThemeColors } from '../../theme';
import { borderRadius, componentSizes, ThemeColors } from '../../theme/tokens';
import { Text } from './Text';

// =============================================================================
// TYPES
// =============================================================================

export type ButtonVariant =
  | 'primary'
  | 'secondary'
  | 'outline'
  | 'ghost'
  | 'destructive'
  | 'success';

export type ButtonSize = 'sm' | 'md' | 'lg' | 'xl';

export interface ButtonProps extends Omit<PressableProps, 'style' | 'children'> {
  /**
   * Button variant
   * @default 'primary'
   */
  variant?: ButtonVariant;

  /**
   * Button size
   * @default 'md'
   */
  size?: ButtonSize;

  /**
   * Show loading spinner
   * @default false
   */
  loading?: boolean;

  /**
   * Full width button
   * @default false
   */
  fullWidth?: boolean;

  /**
   * Icon element (left side)
   */
  icon?: React.ReactNode;

  /**
   * Icon position
   * @default 'left'
   */
  iconPosition?: 'left' | 'right';

  /**
   * Icon-only mode (circular button)
   * @default false
   */
  iconOnly?: boolean;

  /**
   * Custom style override
   */
  style?: ViewStyle;

  /**
   * Button text
   */
  children?: React.ReactNode;
}

// =============================================================================
// SIZE CONFIGURATIONS
// =============================================================================

const sizeConfigs = {
  sm: {
    height: componentSizes.button.sm.height,
    paddingHorizontal: componentSizes.button.sm.paddingX,
    fontSize: componentSizes.button.sm.fontSize,
    iconSize: componentSizes.button.sm.iconSize,
    borderRadius: borderRadius.md,
    iconOnlySize: 32,
  },
  md: {
    height: componentSizes.button.md.height,
    paddingHorizontal: componentSizes.button.md.paddingX,
    fontSize: componentSizes.button.md.fontSize,
    iconSize: componentSizes.button.md.iconSize,
    borderRadius: borderRadius.lg,
    iconOnlySize: 44,
  },
  lg: {
    height: componentSizes.button.lg.height,
    paddingHorizontal: componentSizes.button.lg.paddingX,
    fontSize: componentSizes.button.lg.fontSize,
    iconSize: componentSizes.button.lg.iconSize,
    borderRadius: borderRadius.lg,
    iconOnlySize: 52,
  },
  xl: {
    height: componentSizes.button.xl.height,
    paddingHorizontal: componentSizes.button.xl.paddingX,
    fontSize: componentSizes.button.xl.fontSize,
    iconSize: componentSizes.button.xl.iconSize,
    borderRadius: borderRadius.xl,
    iconOnlySize: 60,
  },
};

// =============================================================================
// VARIANT STYLES
// =============================================================================

interface VariantStyles {
  container: ViewStyle;
  containerPressed: ViewStyle;
  text: TextStyle;
  textPressed: TextStyle;
  spinnerColor: string;
}

const getVariantStyles = (
  variant: ButtonVariant,
  colors: ThemeColors,
  disabled: boolean
): VariantStyles => {
  const baseDisabledStyle: ViewStyle = {
    opacity: 0.5,
  };

  switch (variant) {
    case 'primary':
      return {
        container: {
          backgroundColor: colors.primary,
          ...(disabled && baseDisabledStyle),
        },
        containerPressed: {
          backgroundColor: colors.primaryActive,
        },
        text: {
          color: colors.textOnPrimary,
        },
        textPressed: {
          color: colors.textOnPrimary,
        },
        spinnerColor: colors.textOnPrimary,
      };

    case 'secondary':
      return {
        container: {
          backgroundColor: colors.secondary,
          ...(disabled && baseDisabledStyle),
        },
        containerPressed: {
          backgroundColor: colors.secondaryActive,
        },
        text: {
          color: colors.text,
        },
        textPressed: {
          color: colors.text,
        },
        spinnerColor: colors.text,
      };

    case 'outline':
      return {
        container: {
          backgroundColor: 'transparent',
          borderWidth: 2,
          borderColor: colors.primary,
          ...(disabled && baseDisabledStyle),
        },
        containerPressed: {
          backgroundColor: colors.primaryMuted,
        },
        text: {
          color: colors.primary,
        },
        textPressed: {
          color: colors.primary,
        },
        spinnerColor: colors.primary,
      };

    case 'ghost':
      return {
        container: {
          backgroundColor: 'transparent',
          ...(disabled && baseDisabledStyle),
        },
        containerPressed: {
          backgroundColor: colors.secondary,
        },
        text: {
          color: colors.primary,
        },
        textPressed: {
          color: colors.primary,
        },
        spinnerColor: colors.primary,
      };

    case 'destructive':
      return {
        container: {
          backgroundColor: colors.destructive,
          ...(disabled && baseDisabledStyle),
        },
        containerPressed: {
          backgroundColor: colors.destructiveActive,
        },
        text: {
          color: colors.textOnPrimary,
        },
        textPressed: {
          color: colors.textOnPrimary,
        },
        spinnerColor: colors.textOnPrimary,
      };

    case 'success':
      return {
        container: {
          backgroundColor: colors.success,
          ...(disabled && baseDisabledStyle),
        },
        containerPressed: {
          backgroundColor: colors.successDark,
        },
        text: {
          color: colors.textOnPrimary,
        },
        textPressed: {
          color: colors.textOnPrimary,
        },
        spinnerColor: colors.textOnPrimary,
      };

    default:
      return {
        container: {
          backgroundColor: colors.primary,
          ...(disabled && baseDisabledStyle),
        },
        containerPressed: {
          backgroundColor: colors.primaryActive,
        },
        text: {
          color: colors.textOnPrimary,
        },
        textPressed: {
          color: colors.textOnPrimary,
        },
        spinnerColor: colors.textOnPrimary,
      };
  }
};

// =============================================================================
// COMPONENT
// =============================================================================

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  fullWidth = false,
  icon,
  iconPosition = 'left',
  iconOnly = false,
  style,
  children,
  onPress,
  ...props
}) => {
  const colors = useThemeColors();
  const sizeConfig = sizeConfigs[size];
  const variantStyles = useMemo(
    () => getVariantStyles(variant, colors, disabled || loading),
    [variant, colors, disabled, loading]
  );

  const isDisabled = disabled || loading;

  const handlePress = useCallback(
    (e: any) => {
      if (!isDisabled && onPress) {
        onPress(e);
      }
    },
    [isDisabled, onPress]
  );

  const renderContent = (pressed: boolean) => {
    const textStyle = pressed ? variantStyles.textPressed : variantStyles.text;

    if (loading) {
      return (
        <ActivityIndicator
          size="small"
          color={variantStyles.spinnerColor}
        />
      );
    }

    const iconElement = icon ? (
      <View style={iconOnly ? undefined : styles.iconWrapper}>
        {icon}
      </View>
    ) : null;

    if (iconOnly) {
      return iconElement;
    }

    const textElement = children ? (
      <Text
        variant={size === 'sm' ? 'bodySmall' : 'bodyMedium'}
        weight="semiBold"
        style={[styles.text, textStyle]}
      >
        {children}
      </Text>
    ) : null;

    return (
      <>
        {iconPosition === 'left' && iconElement}
        {textElement}
        {iconPosition === 'right' && iconElement}
      </>
    );
  };

  return (
    <Pressable
      style={({ pressed }) => [
        styles.base,
        {
          height: iconOnly ? sizeConfig.iconOnlySize : sizeConfig.height,
          paddingHorizontal: iconOnly ? 0 : sizeConfig.paddingHorizontal,
          borderRadius: iconOnly ? sizeConfig.iconOnlySize / 2 : sizeConfig.borderRadius,
          width: iconOnly ? sizeConfig.iconOnlySize : fullWidth ? '100%' : undefined,
        },
        variantStyles.container,
        pressed && !isDisabled && variantStyles.containerPressed,
        style,
      ]}
      disabled={isDisabled}
      onPress={handlePress}
      accessibilityRole="button"
      accessibilityState={{ disabled: isDisabled }}
      {...props}
    >
      {({ pressed }) => renderContent(pressed)}
    </Pressable>
  );
};

// =============================================================================
// STYLES
// =============================================================================

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    textAlign: 'center',
  },
  iconWrapper: {
    marginHorizontal: 6,
  },
});

// =============================================================================
// CONVENIENCE COMPONENTS
// =============================================================================

export const PrimaryButton: React.FC<Omit<ButtonProps, 'variant'>> = (props) => (
  <Button variant="primary" {...props} />
);

export const SecondaryButton: React.FC<Omit<ButtonProps, 'variant'>> = (props) => (
  <Button variant="secondary" {...props} />
);

export const OutlineButton: React.FC<Omit<ButtonProps, 'variant'>> = (props) => (
  <Button variant="outline" {...props} />
);

export const GhostButton: React.FC<Omit<ButtonProps, 'variant'>> = (props) => (
  <Button variant="ghost" {...props} />
);

export const DestructiveButton: React.FC<Omit<ButtonProps, 'variant'>> = (props) => (
  <Button variant="destructive" {...props} />
);

export const IconButton: React.FC<Omit<ButtonProps, 'iconOnly'>> = (props) => (
  <Button iconOnly {...props} />
);

// =============================================================================
// DEFAULT EXPORT
// =============================================================================

export default Button;
