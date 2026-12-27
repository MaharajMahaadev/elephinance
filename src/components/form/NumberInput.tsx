/**
 * NumberInput Component
 * Numeric entry with formatting and stepper
 */

import React, { useState, useCallback, useMemo } from 'react';
import {
  View,
  TextInput as RNTextInput,
  StyleSheet,
  ViewStyle,
  Pressable,
} from 'react-native';
import { useThemeColors } from '../../theme';
import { borderRadius, spacing, fontSize } from '../../theme/tokens';
import { Text } from '../ui/Text';

// =============================================================================
// TYPES
// =============================================================================

export type NumberFormat = 'plain' | 'currency' | 'percentage';

export interface NumberInputProps {
  /**
   * Current value
   */
  value: number | null;

  /**
   * Change handler
   */
  onChange: (value: number | null) => void;

  /**
   * Minimum value
   */
  min?: number;

  /**
   * Maximum value
   */
  max?: number;

  /**
   * Step increment
   * @default 1
   */
  step?: number;

  /**
   * Number of decimal places
   * @default 0
   */
  decimalPlaces?: number;

  /**
   * Allow negative numbers
   * @default false
   */
  allowNegative?: boolean;

  /**
   * Show stepper buttons
   * @default false
   */
  showStepper?: boolean;

  /**
   * Number format
   * @default 'plain'
   */
  format?: NumberFormat;

  /**
   * Currency symbol (for currency format)
   * @default '₹'
   */
  currencySymbol?: string;

  /**
   * Label text
   */
  label?: string;

  /**
   * Helper text
   */
  helperText?: string;

  /**
   * Error message
   */
  error?: string;

  /**
   * Placeholder text
   */
  placeholder?: string;

  /**
   * Disabled state
   * @default false
   */
  disabled?: boolean;

  /**
   * Container style override
   */
  style?: ViewStyle;
}

// =============================================================================
// HELPER FUNCTIONS
// =============================================================================

const formatNumber = (
  value: number | null,
  format: NumberFormat,
  decimalPlaces: number,
  currencySymbol: string
): string => {
  if (value === null) return '';

  const formatted = value.toLocaleString('en-IN', {
    minimumFractionDigits: decimalPlaces,
    maximumFractionDigits: decimalPlaces,
  });

  switch (format) {
    case 'currency':
      return `${currencySymbol}${formatted}`;
    case 'percentage':
      return `${formatted}%`;
    default:
      return formatted;
  }
};

const parseNumber = (
  text: string,
  decimalPlaces: number,
  allowNegative: boolean
): number | null => {
  // Remove all non-numeric characters except decimal point and minus
  let cleaned = text.replace(/[^0-9.-]/g, '');

  // Handle negative sign
  if (!allowNegative) {
    cleaned = cleaned.replace(/-/g, '');
  } else {
    // Keep only leading minus
    const isNegative = cleaned.startsWith('-');
    cleaned = cleaned.replace(/-/g, '');
    if (isNegative) cleaned = '-' + cleaned;
  }

  // Handle decimal point
  const parts = cleaned.split('.');
  if (parts.length > 2) {
    cleaned = parts[0] + '.' + parts.slice(1).join('');
  }

  if (cleaned === '' || cleaned === '-') return null;

  const parsed = parseFloat(cleaned);
  if (isNaN(parsed)) return null;

  // Round to decimal places
  const multiplier = Math.pow(10, decimalPlaces);
  return Math.round(parsed * multiplier) / multiplier;
};

// =============================================================================
// COMPONENT
// =============================================================================

export const NumberInput: React.FC<NumberInputProps> = ({
  value,
  onChange,
  min,
  max,
  step = 1,
  decimalPlaces = 0,
  allowNegative = false,
  showStepper = false,
  format = 'plain',
  currencySymbol = '₹',
  label,
  helperText,
  error,
  placeholder,
  disabled = false,
  style,
}) => {
  const colors = useThemeColors();
  const [isFocused, setIsFocused] = useState(false);
  const [inputValue, setInputValue] = useState(
    value !== null ? String(value) : ''
  );

  const hasError = Boolean(error);

  const displayValue = useMemo(() => {
    if (isFocused) {
      return inputValue;
    }
    return formatNumber(value, format, decimalPlaces, currencySymbol);
  }, [isFocused, inputValue, value, format, decimalPlaces, currencySymbol]);

  const handleFocus = useCallback(() => {
    setIsFocused(true);
    setInputValue(value !== null ? String(value) : '');
  }, [value]);

  const handleBlur = useCallback(() => {
    setIsFocused(false);
    const parsed = parseNumber(inputValue, decimalPlaces, allowNegative);

    if (parsed !== null) {
      let clamped = parsed;
      if (min !== undefined) clamped = Math.max(min, clamped);
      if (max !== undefined) clamped = Math.min(max, clamped);
      onChange(clamped);
    } else {
      onChange(null);
    }
  }, [inputValue, decimalPlaces, allowNegative, min, max, onChange]);

  const handleChangeText = useCallback((text: string) => {
    setInputValue(text);
  }, []);

  const handleStep = useCallback(
    (direction: 1 | -1) => {
      const current = value ?? 0;
      let newValue = current + step * direction;

      if (min !== undefined) newValue = Math.max(min, newValue);
      if (max !== undefined) newValue = Math.min(max, newValue);

      // Round to decimal places
      const multiplier = Math.pow(10, decimalPlaces);
      newValue = Math.round(newValue * multiplier) / multiplier;

      onChange(newValue);
      setInputValue(String(newValue));
    },
    [value, step, min, max, decimalPlaces, onChange]
  );

  const canDecrement = useMemo(() => {
    if (disabled) return false;
    if (value === null) return true;
    if (min !== undefined) return value > min;
    if (!allowNegative) return value > 0;
    return true;
  }, [disabled, value, min, allowNegative]);

  const canIncrement = useMemo(() => {
    if (disabled) return false;
    if (max !== undefined && value !== null) return value < max;
    return true;
  }, [disabled, value, max]);

  return (
    <View style={[styles.wrapper, style]}>
      {/* Label */}
      {label && (
        <Text
          variant="label"
          color={hasError ? 'error' : isFocused ? 'accent' : 'secondary'}
          style={styles.label}
        >
          {label}
        </Text>
      )}

      {/* Input Container */}
      <View
        style={[
          styles.container,
          {
            backgroundColor: colors.input,
            borderColor: hasError
              ? colors.error
              : isFocused
              ? colors.primary
              : colors.border,
            borderWidth: isFocused || hasError ? 2 : 1,
          },
          disabled && styles.disabled,
        ]}
      >
        {/* Decrement Button */}
        {showStepper && (
          <Pressable
            onPress={() => handleStep(-1)}
            disabled={!canDecrement}
            style={[
              styles.stepperButton,
              { borderRightWidth: 1, borderRightColor: colors.border },
              !canDecrement && styles.stepperDisabled,
            ]}
          >
            <Text
              variant="h3"
              color={canDecrement ? 'primary' : 'muted'}
            >
              −
            </Text>
          </Pressable>
        )}

        {/* Input */}
        <RNTextInput
          style={[
            styles.input,
            { color: colors.text },
            showStepper && styles.inputWithStepper,
          ]}
          value={displayValue}
          onChangeText={handleChangeText}
          onFocus={handleFocus}
          onBlur={handleBlur}
          placeholder={placeholder}
          placeholderTextColor={colors.textMuted}
          keyboardType={allowNegative ? 'numbers-and-punctuation' : 'numeric'}
          editable={!disabled}
          selectTextOnFocus
        />

        {/* Increment Button */}
        {showStepper && (
          <Pressable
            onPress={() => handleStep(1)}
            disabled={!canIncrement}
            style={[
              styles.stepperButton,
              { borderLeftWidth: 1, borderLeftColor: colors.border },
              !canIncrement && styles.stepperDisabled,
            ]}
          >
            <Text
              variant="h3"
              color={canIncrement ? 'primary' : 'muted'}
            >
              +
            </Text>
          </Pressable>
        )}
      </View>

      {/* Helper/Error Text */}
      {(helperText || error) && (
        <Text
          variant="caption"
          color={error ? 'error' : 'muted'}
          style={styles.helperText}
        >
          {error || helperText}
        </Text>
      )}
    </View>
  );
};

// =============================================================================
// STYLES
// =============================================================================

const styles = StyleSheet.create({
  wrapper: {
    width: '100%',
  },
  label: {
    marginBottom: spacing[1],
  },
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: borderRadius.lg,
    overflow: 'hidden',
    minHeight: 48,
  },
  input: {
    flex: 1,
    fontSize: fontSize.base,
    paddingHorizontal: spacing[3],
    paddingVertical: spacing[3],
    textAlign: 'left',
  },
  inputWithStepper: {
    textAlign: 'center',
  },
  stepperButton: {
    width: 48,
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepperDisabled: {
    opacity: 0.4,
  },
  disabled: {
    opacity: 0.6,
  },
  helperText: {
    marginTop: spacing[1],
    paddingHorizontal: spacing[1],
  },
});

// =============================================================================
// DEFAULT EXPORT
// =============================================================================

export default NumberInput;
