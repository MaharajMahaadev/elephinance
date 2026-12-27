/**
 * Chip Component
 * Selectable tags and filters
 */

import React, { useMemo } from 'react';
import {
  Pressable,
  View,
  StyleSheet,
  ViewStyle,
} from 'react-native';
import { useThemeColors } from '../../theme';
import { borderRadius, spacing, ThemeColors } from '../../theme/tokens';
import { Text } from './Text';

// =============================================================================
// TYPES
// =============================================================================

export type ChipVariant = 'filled' | 'outlined' | 'soft';

export type ChipSize = 'sm' | 'md' | 'lg';

export type ChipColor =
  | 'primary'
  | 'secondary'
  | 'success'
  | 'warning'
  | 'error'
  | 'info';

export interface ChipProps {
  /**
   * Chip label text
   */
  label: string;

  /**
   * Chip variant
   * @default 'filled'
   */
  variant?: ChipVariant;

  /**
   * Chip size
   * @default 'md'
   */
  size?: ChipSize;

  /**
   * Chip color
   * @default 'primary'
   */
  color?: ChipColor;

  /**
   * Selected state
   * @default false
   */
  selected?: boolean;

  /**
   * Press handler
   */
  onPress?: () => void;

  /**
   * Delete handler (shows X button when provided)
   */
  onDelete?: () => void;

  /**
   * Left icon element
   */
  icon?: React.ReactNode;

  /**
   * Disabled state
   * @default false
   */
  disabled?: boolean;

  /**
   * Custom style override
   */
  style?: ViewStyle;
}

// =============================================================================
// SIZE CONFIGURATIONS
// =============================================================================

const sizeConfig: Record<ChipSize, { height: number; paddingX: number; fontSize: number; iconSize: number }> = {
  sm: {
    height: 26,
    paddingX: spacing[2],
    fontSize: 12,
    iconSize: 14,
  },
  md: {
    height: 32,
    paddingX: spacing[3],
    fontSize: 14,
    iconSize: 16,
  },
  lg: {
    height: 40,
    paddingX: spacing[4],
    fontSize: 16,
    iconSize: 18,
  },
};

// =============================================================================
// COLOR MAPPING
// =============================================================================

interface ColorConfig {
  background: string;
  backgroundSelected: string;
  border: string;
  text: string;
  textSelected: string;
  softBackground: string;
}

const getColorConfig = (color: ChipColor, colors: ThemeColors): ColorConfig => {
  switch (color) {
    case 'primary':
      return {
        background: 'transparent',
        backgroundSelected: colors.primary,
        border: colors.primary,
        text: colors.primary,
        textSelected: colors.textOnPrimary,
        softBackground: colors.primaryMuted,
      };
    case 'secondary':
      return {
        background: 'transparent',
        backgroundSelected: colors.secondary,
        border: colors.border,
        text: colors.text,
        textSelected: colors.text,
        softBackground: colors.secondary,
      };
    case 'success':
      return {
        background: 'transparent',
        backgroundSelected: colors.success,
        border: colors.success,
        text: colors.success,
        textSelected: colors.textOnPrimary,
        softBackground: colors.successMuted,
      };
    case 'warning':
      return {
        background: 'transparent',
        backgroundSelected: colors.warning,
        border: colors.warning,
        text: colors.warning,
        textSelected: '#000',
        softBackground: colors.warningMuted,
      };
    case 'error':
      return {
        background: 'transparent',
        backgroundSelected: colors.error,
        border: colors.error,
        text: colors.error,
        textSelected: colors.textOnPrimary,
        softBackground: colors.errorMuted,
      };
    case 'info':
      return {
        background: 'transparent',
        backgroundSelected: colors.info,
        border: colors.info,
        text: colors.info,
        textSelected: colors.textOnPrimary,
        softBackground: colors.infoMuted,
      };
    default:
      return {
        background: 'transparent',
        backgroundSelected: colors.primary,
        border: colors.primary,
        text: colors.primary,
        textSelected: colors.textOnPrimary,
        softBackground: colors.primaryMuted,
      };
  }
};

// =============================================================================
// VARIANT STYLES
// =============================================================================

interface VariantStyles {
  container: ViewStyle;
  containerSelected: ViewStyle;
  containerPressed: ViewStyle;
  textColor: string;
  textColorSelected: string;
}

const getVariantStyles = (
  variant: ChipVariant,
  colorConfig: ColorConfig,
  disabled: boolean
): VariantStyles => {
  const disabledOpacity = disabled ? 0.5 : 1;

  switch (variant) {
    case 'filled':
      return {
        container: {
          backgroundColor: colorConfig.softBackground,
          opacity: disabledOpacity,
        },
        containerSelected: {
          backgroundColor: colorConfig.backgroundSelected,
        },
        containerPressed: {
          opacity: 0.8,
        },
        textColor: colorConfig.text,
        textColorSelected: colorConfig.textSelected,
      };

    case 'outlined':
      return {
        container: {
          backgroundColor: 'transparent',
          borderWidth: 1,
          borderColor: colorConfig.border,
          opacity: disabledOpacity,
        },
        containerSelected: {
          backgroundColor: colorConfig.backgroundSelected,
          borderColor: colorConfig.backgroundSelected,
        },
        containerPressed: {
          opacity: 0.8,
        },
        textColor: colorConfig.text,
        textColorSelected: colorConfig.textSelected,
      };

    case 'soft':
      return {
        container: {
          backgroundColor: colorConfig.softBackground,
          opacity: disabledOpacity,
        },
        containerSelected: {
          backgroundColor: colorConfig.backgroundSelected,
        },
        containerPressed: {
          opacity: 0.8,
        },
        textColor: colorConfig.text,
        textColorSelected: colorConfig.textSelected,
      };

    default:
      return {
        container: {
          backgroundColor: colorConfig.softBackground,
          opacity: disabledOpacity,
        },
        containerSelected: {
          backgroundColor: colorConfig.backgroundSelected,
        },
        containerPressed: {
          opacity: 0.8,
        },
        textColor: colorConfig.text,
        textColorSelected: colorConfig.textSelected,
      };
  }
};

// =============================================================================
// COMPONENT
// =============================================================================

export const Chip: React.FC<ChipProps> = ({
  label,
  variant = 'filled',
  size = 'md',
  color = 'primary',
  selected = false,
  onPress,
  onDelete,
  icon,
  disabled = false,
  style,
}) => {
  const colors = useThemeColors();
  const config = sizeConfig[size];
  const colorConfig = useMemo(() => getColorConfig(color, colors), [color, colors]);
  const variantStyles = useMemo(
    () => getVariantStyles(variant, colorConfig, disabled),
    [variant, colorConfig, disabled]
  );

  const textColor = selected ? variantStyles.textColorSelected : variantStyles.textColor;

  const handlePress = () => {
    if (!disabled && onPress) {
      onPress();
    }
  };

  const handleDelete = () => {
    if (!disabled && onDelete) {
      onDelete();
    }
  };

  return (
    <Pressable
      onPress={handlePress}
      disabled={disabled || !onPress}
      style={({ pressed }) => [
        styles.container,
        {
          height: config.height,
          paddingHorizontal: config.paddingX,
          borderRadius: config.height / 2,
        },
        variantStyles.container,
        selected && variantStyles.containerSelected,
        pressed && !disabled && variantStyles.containerPressed,
        style,
      ]}
      accessibilityRole="button"
      accessibilityState={{ selected, disabled }}
    >
      {icon && (
        <View style={styles.iconContainer}>
          {icon}
        </View>
      )}

      <Text
        style={[
          styles.label,
          { fontSize: config.fontSize, color: textColor },
        ]}
        weight="medium"
        numberOfLines={1}
      >
        {label}
      </Text>

      {onDelete && (
        <Pressable
          onPress={handleDelete}
          disabled={disabled}
          style={styles.deleteButton}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <View
            style={[
              styles.deleteIcon,
              { backgroundColor: textColor },
            ]}
          >
            <Text
              style={[
                styles.deleteX,
                { color: selected ? colorConfig.backgroundSelected : colorConfig.softBackground },
              ]}
              weight="bold"
            >
              ×
            </Text>
          </View>
        </Pressable>
      )}
    </Pressable>
  );
};

// =============================================================================
// STYLES
// =============================================================================

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'flex-start',
  },
  iconContainer: {
    marginRight: spacing[1],
  },
  label: {
    textAlign: 'center',
  },
  deleteButton: {
    marginLeft: spacing[1],
  },
  deleteIcon: {
    width: 16,
    height: 16,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  deleteX: {
    fontSize: 12,
    lineHeight: 14,
  },
});

// =============================================================================
// CHIP GROUP
// =============================================================================

export interface ChipGroupProps {
  /**
   * Array of chip options
   */
  options: Array<{
    label: string;
    value: string;
    icon?: React.ReactNode;
  }>;

  /**
   * Selected value(s)
   */
  value: string | string[];

  /**
   * Change handler
   */
  onChange: (value: string | string[]) => void;

  /**
   * Allow multiple selection
   * @default false
   */
  multiple?: boolean;

  /**
   * Chip variant
   * @default 'filled'
   */
  variant?: ChipVariant;

  /**
   * Chip size
   * @default 'md'
   */
  size?: ChipSize;

  /**
   * Chip color
   * @default 'primary'
   */
  color?: ChipColor;

  /**
   * Gap between chips
   * @default 8
   */
  gap?: number;

  /**
   * Container style
   */
  style?: ViewStyle;
}

export const ChipGroup: React.FC<ChipGroupProps> = ({
  options,
  value,
  onChange,
  multiple = false,
  variant = 'filled',
  size = 'md',
  color = 'primary',
  gap = spacing[2],
  style,
}) => {
  const selectedValues = Array.isArray(value) ? value : [value];

  const handlePress = (optionValue: string) => {
    if (multiple) {
      const isSelected = selectedValues.includes(optionValue);
      if (isSelected) {
        onChange(selectedValues.filter((v) => v !== optionValue));
      } else {
        onChange([...selectedValues, optionValue]);
      }
    } else {
      onChange(optionValue);
    }
  };

  return (
    <View style={[groupStyles.container, { gap }, style]}>
      {options.map((option) => (
        <Chip
          key={option.value}
          label={option.label}
          icon={option.icon}
          variant={variant}
          size={size}
          color={color}
          selected={selectedValues.includes(option.value)}
          onPress={() => handlePress(option.value)}
        />
      ))}
    </View>
  );
};

const groupStyles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
});

// =============================================================================
// DEFAULT EXPORT
// =============================================================================

export default Chip;
