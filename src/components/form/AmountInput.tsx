/**
 * AmountInput Component
 * Large centered amount display for expense entry
 */

import React, { useMemo, useEffect, useRef } from 'react';
import {
  View,
  StyleSheet,
  ViewStyle,
  Animated,
  Easing,
} from 'react-native';
import { useThemeColors } from '../../theme';
import { spacing, fontSize as fontSizeTokens } from '../../theme/tokens';
import { Text } from '../ui/Text';

// =============================================================================
// TYPES
// =============================================================================

export type AmountInputSize = 'md' | 'lg' | 'xl';

export interface AmountInputProps {
  /**
   * Current value in minor units (paise/cents)
   */
  value: number;

  /**
   * Currency symbol
   * @default '₹'
   */
  symbol?: string;

  /**
   * Display size
   * @default 'lg'
   */
  size?: AmountInputSize;

  /**
   * Show cursor animation
   * @default true
   */
  showCursor?: boolean;

  /**
   * Use Indian number system
   * @default true
   */
  useIndianNumberSystem?: boolean;

  /**
   * Color variant
   * @default 'primary'
   */
  color?: 'primary' | 'income' | 'expense';

  /**
   * Label text above amount
   */
  label?: string;

  /**
   * Container style override
   */
  style?: ViewStyle;
}

// =============================================================================
// SIZE CONFIGURATIONS
// =============================================================================

const sizeConfig: Record<AmountInputSize, { fontSize: number; symbolSize: number }> = {
  md: {
    fontSize: fontSizeTokens['2xl'],
    symbolSize: fontSizeTokens.lg,
  },
  lg: {
    fontSize: fontSizeTokens['5xl'],
    symbolSize: fontSizeTokens['2xl'],
  },
  xl: {
    fontSize: fontSizeTokens['6xl'],
    symbolSize: fontSizeTokens['3xl'],
  },
};

// =============================================================================
// HELPER FUNCTIONS
// =============================================================================

const formatAmount = (
  valueInMinorUnits: number,
  useIndianSystem: boolean
): { integer: string; decimal: string } => {
  const majorUnits = valueInMinorUnits / 100;
  const isNegative = majorUnits < 0;
  const absoluteValue = Math.abs(majorUnits);

  const [integerPart, decimalPart = '00'] = absoluteValue.toFixed(2).split('.');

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

    formattedInteger = groups.reverse().join(',');
  } else {
    formattedInteger = integerPart.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  }

  return {
    integer: isNegative ? `-${formattedInteger}` : formattedInteger,
    decimal: decimalPart,
  };
};

// =============================================================================
// CURSOR COMPONENT
// =============================================================================

const BlinkingCursor: React.FC<{ color: string; height: number }> = ({ color, height }) => {
  const opacity = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, {
          toValue: 0,
          duration: 500,
          easing: Easing.ease,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 1,
          duration: 500,
          easing: Easing.ease,
          useNativeDriver: true,
        }),
      ])
    );

    animation.start();

    return () => {
      animation.stop();
    };
  }, [opacity]);

  return (
    <Animated.View
      style={[
        styles.cursor,
        {
          backgroundColor: color,
          height: height * 0.8,
          opacity,
        },
      ]}
    />
  );
};

// =============================================================================
// COMPONENT
// =============================================================================

export const AmountInput: React.FC<AmountInputProps> = ({
  value,
  symbol = '₹',
  size = 'lg',
  showCursor = true,
  useIndianNumberSystem = true,
  color = 'primary',
  label,
  style,
}) => {
  const colors = useThemeColors();
  const config = sizeConfig[size];

  const { integer, decimal } = useMemo(
    () => formatAmount(value, useIndianNumberSystem),
    [value, useIndianNumberSystem]
  );

  const textColor = useMemo(() => {
    switch (color) {
      case 'income':
        return colors.income;
      case 'expense':
        return colors.expense;
      default:
        return colors.text;
    }
  }, [color, colors]);

  const isZero = value === 0;

  return (
    <View style={[styles.container, style]}>
      {/* Label */}
      {label && (
        <Text
          variant="label"
          color="muted"
          align="center"
          style={styles.label}
        >
          {label}
        </Text>
      )}

      {/* Amount Display */}
      <View style={styles.amountContainer}>
        {/* Currency Symbol */}
        <Text
          style={[
            styles.symbol,
            {
              fontSize: config.symbolSize,
              color: isZero ? colors.textMuted : textColor,
            },
          ]}
          weight="medium"
        >
          {symbol}
        </Text>

        {/* Integer Part */}
        <Text
          style={[
            styles.amount,
            {
              fontSize: config.fontSize,
              color: isZero ? colors.textMuted : textColor,
            },
          ]}
          weight="bold"
        >
          {integer}
        </Text>

        {/* Decimal Part */}
        <Text
          style={[
            styles.decimal,
            {
              fontSize: config.fontSize * 0.6,
              color: isZero ? colors.textMuted : textColor,
            },
          ]}
          weight="semiBold"
        >
          .{decimal}
        </Text>

        {/* Blinking Cursor */}
        {showCursor && (
          <BlinkingCursor color={colors.primary} height={config.fontSize} />
        )}
      </View>

      {/* Placeholder hint for zero value */}
      {isZero && (
        <Text
          variant="caption"
          color="muted"
          align="center"
          style={styles.hint}
        >
          Enter amount
        </Text>
      )}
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
    paddingVertical: spacing[6],
  },
  label: {
    marginBottom: spacing[2],
  },
  amountContainer: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'center',
  },
  symbol: {
    marginRight: spacing[1],
    fontVariant: ['tabular-nums'],
  },
  amount: {
    fontVariant: ['tabular-nums'],
    letterSpacing: -1,
  },
  decimal: {
    fontVariant: ['tabular-nums'],
    marginBottom: 0,
  },
  cursor: {
    width: 2,
    marginLeft: spacing[1],
    borderRadius: 1,
  },
  hint: {
    marginTop: spacing[2],
  },
});

// =============================================================================
// CONVENIENCE COMPONENTS
// =============================================================================

export const ExpenseAmountInput: React.FC<Omit<AmountInputProps, 'color'>> = (props) => (
  <AmountInput color="expense" {...props} />
);

export const IncomeAmountInput: React.FC<Omit<AmountInputProps, 'color'>> = (props) => (
  <AmountInput color="income" {...props} />
);

// =============================================================================
// DEFAULT EXPORT
// =============================================================================

export default AmountInput;
