/**
 * CurrencyInput Component
 * Money entry with currency formatting
 */

import React, { useState, useCallback, useMemo, useRef } from 'react';
import {
  View,
  TextInput as RNTextInput,
  StyleSheet,
  ViewStyle,
} from 'react-native';
import { useThemeColors } from '../../theme';
import { borderRadius, spacing, fontSize } from '../../theme/tokens';
import { Text } from '../ui/Text';

// =============================================================================
// TYPES
// =============================================================================

export type SymbolPosition = 'left' | 'right';

export interface CurrencyInputProps {
  /**
   * Current value in minor units (paise/cents)
   */
  value: number;

  /**
   * Change handler (receives value in minor units)
   */
  onChange: (value: number) => void;

  /**
   * Currency code
   * @default 'INR'
   */
  currency?: string;

  /**
   * Currency symbol
   * @default '₹'
   */
  symbol?: string;

  /**
   * Symbol position
   * @default 'left'
   */
  symbolPosition?: SymbolPosition;

  /**
   * Show currency symbol
   * @default true
   */
  showSymbol?: boolean;

  /**
   * Allow negative values
   * @default false
   */
  allowNegative?: boolean;

  /**
   * Maximum value (in minor units)
   */
  maxValue?: number;

  /**
   * Decimal separator
   * @default '.'
   */
  decimalSeparator?: string;

  /**
   * Thousands separator
   * @default ','
   */
  thousandsSeparator?: string;

  /**
   * Use Indian number system (lakhs, crores)
   * @default true
   */
  useIndianNumberSystem?: boolean;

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

const formatCurrency = (
  valueInMinorUnits: number,
  useIndianSystem: boolean,
  thousandsSeparator: string,
  decimalSeparator: string
): string => {
  // Convert to major units (rupees/dollars)
  const majorUnits = valueInMinorUnits / 100;
  const isNegative = majorUnits < 0;
  const absoluteValue = Math.abs(majorUnits);

  // Split into integer and decimal parts
  const [integerPart, decimalPart = '00'] = absoluteValue.toFixed(2).split('.');

  // Format integer part with separators
  let formattedInteger: string;

  if (useIndianSystem) {
    // Indian number system: 1,00,00,000
    const chars = integerPart.split('').reverse();
    const groups: string[] = [];

    // First group is 3 digits
    groups.push(chars.slice(0, 3).reverse().join(''));

    // Subsequent groups are 2 digits
    for (let i = 3; i < chars.length; i += 2) {
      groups.push(chars.slice(i, i + 2).reverse().join(''));
    }

    formattedInteger = groups.reverse().join(thousandsSeparator);
  } else {
    // Western number system: 1,000,000
    formattedInteger = integerPart.replace(/\B(?=(\d{3})+(?!\d))/g, thousandsSeparator);
  }

  const formatted = `${formattedInteger}${decimalSeparator}${decimalPart}`;
  return isNegative ? `-${formatted}` : formatted;
};

const parseCurrency = (
  text: string,
  allowNegative: boolean,
  maxValue?: number
): number => {
  // Remove all non-numeric characters except decimal point and minus
  let cleaned = text.replace(/[^0-9.-]/g, '');

  // Handle negative sign
  const isNegative = allowNegative && cleaned.startsWith('-');
  cleaned = cleaned.replace(/-/g, '');

  // Split by decimal point
  const parts = cleaned.split('.');
  const integerPart = parts[0] || '0';
  const decimalPart = (parts[1] || '00').slice(0, 2).padEnd(2, '0');

  // Convert to minor units
  let valueInMinorUnits = parseInt(integerPart, 10) * 100 + parseInt(decimalPart, 10);

  if (isNegative) {
    valueInMinorUnits = -valueInMinorUnits;
  }

  // Apply max value constraint
  if (maxValue !== undefined) {
    valueInMinorUnits = Math.min(valueInMinorUnits, maxValue);
  }

  return valueInMinorUnits;
};

// =============================================================================
// COMPONENT
// =============================================================================

export const CurrencyInput: React.FC<CurrencyInputProps> = ({
  value,
  onChange,
  currency = 'INR',
  symbol = '₹',
  symbolPosition = 'left',
  showSymbol = true,
  allowNegative = false,
  maxValue,
  decimalSeparator = '.',
  thousandsSeparator = ',',
  useIndianNumberSystem = true,
  label,
  helperText,
  error,
  placeholder = '0.00',
  disabled = false,
  style,
}) => {
  const colors = useThemeColors();
  const [isFocused, setIsFocused] = useState(false);
  const [inputValue, setInputValue] = useState('');
  const inputRef = useRef<RNTextInput>(null);

  const hasError = Boolean(error);

  const displayValue = useMemo(() => {
    if (isFocused) {
      return inputValue;
    }
    if (value === 0) {
      return '';
    }
    return formatCurrency(value, useIndianNumberSystem, thousandsSeparator, decimalSeparator);
  }, [isFocused, inputValue, value, useIndianNumberSystem, thousandsSeparator, decimalSeparator]);

  const handleFocus = useCallback(() => {
    setIsFocused(true);
    if (value !== 0) {
      // Show raw decimal value for editing
      const majorUnits = value / 100;
      setInputValue(majorUnits.toFixed(2));
    } else {
      setInputValue('');
    }
  }, [value]);

  const handleBlur = useCallback(() => {
    setIsFocused(false);
    if (inputValue) {
      const parsed = parseCurrency(inputValue, allowNegative, maxValue);
      onChange(parsed);
    } else {
      onChange(0);
    }
  }, [inputValue, allowNegative, maxValue, onChange]);

  const handleChangeText = useCallback(
    (text: string) => {
      // Only allow numeric input with one decimal point
      const cleaned = text.replace(/[^0-9.]/g, '');

      // Ensure only one decimal point
      const parts = cleaned.split('.');
      let formatted = parts[0];
      if (parts.length > 1) {
        formatted += '.' + parts[1].slice(0, 2);
      }

      setInputValue(formatted);
    },
    []
  );

  const handleContainerPress = useCallback(() => {
    inputRef.current?.focus();
  }, []);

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
        {/* Left Symbol */}
        {showSymbol && symbolPosition === 'left' && (
          <Text
            variant="bodyMedium"
            color="muted"
            style={styles.symbolLeft}
          >
            {symbol}
          </Text>
        )}

        {/* Input */}
        <RNTextInput
          ref={inputRef}
          style={[
            styles.input,
            { color: colors.text },
            !showSymbol && styles.inputNoSymbol,
          ]}
          value={displayValue}
          onChangeText={handleChangeText}
          onFocus={handleFocus}
          onBlur={handleBlur}
          placeholder={placeholder}
          placeholderTextColor={colors.textMuted}
          keyboardType="decimal-pad"
          editable={!disabled}
          selectTextOnFocus
        />

        {/* Right Symbol */}
        {showSymbol && symbolPosition === 'right' && (
          <Text
            variant="bodyMedium"
            color="muted"
            style={styles.symbolRight}
          >
            {symbol}
          </Text>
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
    paddingHorizontal: spacing[3],
  },
  input: {
    flex: 1,
    fontSize: fontSize.base,
    paddingVertical: spacing[3],
    fontVariant: ['tabular-nums'],
  },
  inputNoSymbol: {
    paddingHorizontal: spacing[1],
  },
  symbolLeft: {
    marginRight: spacing[2],
  },
  symbolRight: {
    marginLeft: spacing[2],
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

export default CurrencyInput;
