/**
 * Checkbox Component
 * Checkbox with animation and label support
 */

import React, { useEffect, useRef, useCallback } from 'react';
import {
  View,
  Pressable,
  StyleSheet,
  ViewStyle,
  Animated,
} from 'react-native';
import { useThemeColors } from '../../theme';
import { borderRadius, spacing } from '../../theme/tokens';
import { Text } from '../ui/Text';

// =============================================================================
// TYPES
// =============================================================================

export type CheckboxSize = 'sm' | 'md' | 'lg';

export interface CheckboxProps {
  /**
   * Current checked state
   */
  checked: boolean;

  /**
   * Change handler
   */
  onChange: (checked: boolean) => void;

  /**
   * Indeterminate state (partial selection)
   * @default false
   */
  indeterminate?: boolean;

  /**
   * Label text
   */
  label?: string;

  /**
   * Description text (below label)
   */
  description?: string;

  /**
   * Checkbox size
   * @default 'md'
   */
  size?: CheckboxSize;

  /**
   * Disabled state
   * @default false
   */
  disabled?: boolean;

  /**
   * Error state
   * @default false
   */
  error?: boolean;

  /**
   * Container style override
   */
  style?: ViewStyle;
}

// =============================================================================
// SIZE CONFIGURATIONS
// =============================================================================

const sizeConfig: Record<CheckboxSize, { boxSize: number; checkSize: number; borderRadius: number }> = {
  sm: {
    boxSize: 18,
    checkSize: 10,
    borderRadius: borderRadius.xs,
  },
  md: {
    boxSize: 22,
    checkSize: 12,
    borderRadius: borderRadius.sm,
  },
  lg: {
    boxSize: 28,
    checkSize: 16,
    borderRadius: borderRadius.sm,
  },
};

// =============================================================================
// CHECKMARK COMPONENT
// =============================================================================

const Checkmark: React.FC<{ size: number; color: string }> = ({ size, color }) => (
  <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
    <Text style={{ color, fontSize: size * 0.9, fontWeight: '700', lineHeight: size }}>✓</Text>
  </View>
);

// =============================================================================
// MINUS (INDETERMINATE) COMPONENT
// =============================================================================

const MinusMark: React.FC<{ size: number; color: string }> = ({ size, color }) => (
  <View
    style={{
      width: size * 0.7,
      height: 2,
      backgroundColor: color,
      borderRadius: 1,
    }}
  />
);

// =============================================================================
// COMPONENT
// =============================================================================

export const Checkbox: React.FC<CheckboxProps> = ({
  checked,
  onChange,
  indeterminate = false,
  label,
  description,
  size = 'md',
  disabled = false,
  error = false,
  style,
}) => {
  const colors = useThemeColors();
  const config = sizeConfig[size];
  const scale = useRef(new Animated.Value(checked || indeterminate ? 1 : 0)).current;

  useEffect(() => {
    Animated.spring(scale, {
      toValue: checked || indeterminate ? 1 : 0,
      useNativeDriver: true,
      friction: 6,
      tension: 100,
    }).start();
  }, [checked, indeterminate, scale]);

  const handlePress = useCallback(() => {
    if (!disabled) {
      onChange(!checked);
    }
  }, [disabled, checked, onChange]);

  const isActive = checked || indeterminate;
  const borderColor = error
    ? colors.error
    : isActive
    ? colors.primary
    : colors.border;
  const backgroundColor = isActive ? colors.primary : 'transparent';

  return (
    <Pressable
      onPress={handlePress}
      disabled={disabled}
      style={[styles.container, style]}
      accessibilityRole="checkbox"
      accessibilityState={{ checked, disabled }}
    >
      {/* Checkbox Box */}
      <View
        style={[
          styles.box,
          {
            width: config.boxSize,
            height: config.boxSize,
            borderRadius: config.borderRadius,
            borderColor,
            backgroundColor,
          },
          disabled && styles.disabled,
        ]}
      >
        <Animated.View
          style={[
            styles.checkContainer,
            {
              transform: [{ scale }],
            },
          ]}
        >
          {indeterminate ? (
            <MinusMark size={config.checkSize} color={colors.textOnPrimary} />
          ) : (
            <Checkmark size={config.checkSize} color={colors.textOnPrimary} />
          )}
        </Animated.View>
      </View>

      {/* Label and Description */}
      {(label || description) && (
        <View style={styles.textContainer}>
          {label && (
            <Text
              variant="body"
              color={disabled ? 'muted' : error ? 'error' : 'primary'}
            >
              {label}
            </Text>
          )}
          {description && (
            <Text
              variant="caption"
              color="muted"
              style={styles.description}
            >
              {description}
            </Text>
          )}
        </View>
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
    alignItems: 'flex-start',
  },
  box: {
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  disabled: {
    opacity: 0.5,
  },
  textContainer: {
    flex: 1,
    marginLeft: spacing[3],
    paddingTop: 1,
  },
  description: {
    marginTop: spacing[0.5],
  },
});

// =============================================================================
// CHECKBOX GROUP
// =============================================================================

export interface CheckboxGroupProps {
  /**
   * Array of options
   */
  options: Array<{
    value: string;
    label: string;
    description?: string;
    disabled?: boolean;
  }>;

  /**
   * Selected values
   */
  value: string[];

  /**
   * Change handler
   */
  onChange: (value: string[]) => void;

  /**
   * Checkbox size
   * @default 'md'
   */
  size?: CheckboxSize;

  /**
   * Gap between checkboxes
   * @default 12
   */
  gap?: number;

  /**
   * Container style override
   */
  style?: ViewStyle;
}

export const CheckboxGroup: React.FC<CheckboxGroupProps> = ({
  options,
  value,
  onChange,
  size = 'md',
  gap = spacing[3],
  style,
}) => {
  const handleChange = useCallback(
    (optionValue: string, isChecked: boolean) => {
      if (isChecked) {
        onChange([...value, optionValue]);
      } else {
        onChange(value.filter((v) => v !== optionValue));
      }
    },
    [value, onChange]
  );

  return (
    <View style={[styles.group, { gap }, style]}>
      {options.map((option) => (
        <Checkbox
          key={option.value}
          checked={value.includes(option.value)}
          onChange={(isChecked) => handleChange(option.value, isChecked)}
          label={option.label}
          description={option.description}
          size={size}
          disabled={option.disabled}
        />
      ))}
    </View>
  );
};

const groupStyles = StyleSheet.create({
  group: {
    flexDirection: 'column',
  },
});

Object.assign(styles, groupStyles);

// =============================================================================
// DEFAULT EXPORT
// =============================================================================

export default Checkbox;
