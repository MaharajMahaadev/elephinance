/**
 * BalanceCard Component
 * Displays total balance with income/expense breakdown
 */

import React, { useState, useMemo, useCallback } from 'react';
import {
  View,
  Pressable,
  StyleSheet,
  Animated,
} from 'react-native';
import { IconEye, IconEyeOff } from '@tabler/icons-react-native';
import { useThemeColors } from '../../theme';
import { spacing, borderRadius } from '../../theme/tokens';
import { Text } from '../ui/Text';
import { Card } from '../ui/Card';

// =============================================================================
// TYPES
// =============================================================================

export interface BalanceCardProps {
  /** Total balance amount */
  totalBalance: number;
  /** Currency symbol */
  currencySymbol: string;
  /** Total income for the period */
  income: number;
  /** Total expenses for the period */
  expenses: number;
  /** Whether to initially hide the balance */
  hideBalance?: boolean;
  /** Period label (e.g., "This Month") */
  periodLabel?: string;
  /** Callback when card is pressed */
  onPress?: () => void;
  /** Callback when income section is pressed */
  onIncomePress?: () => void;
  /** Callback when expenses section is pressed */
  onExpensesPress?: () => void;
}

// =============================================================================
// HELPERS
// =============================================================================

/**
 * Format currency with Indian number system
 */
function formatCurrency(amount: number, symbol: string): string {
  const absAmount = Math.abs(amount);

  if (absAmount >= 10000000) {
    return `${symbol}${(amount / 10000000).toFixed(2)}Cr`;
  }
  if (absAmount >= 100000) {
    return `${symbol}${(amount / 100000).toFixed(2)}L`;
  }
  if (absAmount >= 1000) {
    return `${symbol}${amount.toLocaleString('en-IN')}`;
  }
  return `${symbol}${amount.toFixed(2)}`;
}

/**
 * Format compact currency for smaller displays
 */
function formatCompactCurrency(amount: number, symbol: string): string {
  const absAmount = Math.abs(amount);
  const sign = amount < 0 ? '-' : '';

  if (absAmount >= 10000000) {
    return `${sign}${symbol}${(absAmount / 10000000).toFixed(1)}Cr`;
  }
  if (absAmount >= 100000) {
    return `${sign}${symbol}${(absAmount / 100000).toFixed(1)}L`;
  }
  if (absAmount >= 1000) {
    return `${sign}${symbol}${(absAmount / 1000).toFixed(1)}K`;
  }
  return `${sign}${symbol}${absAmount.toFixed(0)}`;
}

// =============================================================================
// COMPONENT
// =============================================================================

export const BalanceCard: React.FC<BalanceCardProps> = ({
  totalBalance,
  currencySymbol,
  income,
  expenses,
  hideBalance: initialHideBalance = false,
  periodLabel = 'This Month',
  onPress,
  onIncomePress,
  onExpensesPress,
}) => {
  const colors = useThemeColors();
  const [hideBalance, setHideBalance] = useState(initialHideBalance);
  const [scaleAnim] = useState(new Animated.Value(1));

  // Toggle balance visibility
  const toggleBalanceVisibility = useCallback(() => {
    setHideBalance((prev) => !prev);
  }, []);

  // Animate press
  const handlePressIn = useCallback(() => {
    Animated.spring(scaleAnim, {
      toValue: 0.98,
      useNativeDriver: true,
    }).start();
  }, [scaleAnim]);

  const handlePressOut = useCallback(() => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      friction: 3,
      useNativeDriver: true,
    }).start();
  }, [scaleAnim]);

  // Formatted values
  const formattedBalance = useMemo(() => {
    if (hideBalance) return '••••••';
    return formatCurrency(totalBalance, currencySymbol);
  }, [totalBalance, currencySymbol, hideBalance]);

  const formattedIncome = useMemo(() => {
    if (hideBalance) return '••••';
    return `+${formatCompactCurrency(income, currencySymbol)}`;
  }, [income, currencySymbol, hideBalance]);

  const formattedExpenses = useMemo(() => {
    if (hideBalance) return '••••';
    return `-${formatCompactCurrency(expenses, currencySymbol)}`;
  }, [expenses, currencySymbol, hideBalance]);

  return (
    <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
      <Pressable
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        onLongPress={toggleBalanceVisibility}
        delayLongPress={500}
      >
        <Card
          variant="filled"
          padding="lg"
          style={[
            styles.container,
            { backgroundColor: colors.primary },
          ]}
        >
          {/* Header */}
          <View style={styles.header}>
            <Text
              variant="caption"
              style={[styles.periodLabel, { color: colors.primaryForeground }]}
            >
              {periodLabel}
            </Text>
            <Pressable
              onPress={toggleBalanceVisibility}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              {hideBalance ? (
                <IconEyeOff size={18} color={colors.primaryForeground} strokeWidth={1.5} />
              ) : (
                <IconEye size={18} color={colors.primaryForeground} strokeWidth={1.5} />
              )}
            </Pressable>
          </View>

          {/* Total Balance */}
          <View style={styles.balanceSection}>
            <Text
              variant="caption"
              style={[styles.balanceLabel, { color: colors.primaryForeground }]}
            >
              Total Balance
            </Text>
            <Text
              variant="h1"
              weight="bold"
              style={[styles.balanceAmount, { color: colors.textOnPrimary }]}
              numberOfLines={1}
              adjustsFontSizeToFit
            >
              {formattedBalance}
            </Text>
          </View>

          {/* Income / Expenses Breakdown */}
          <View style={styles.breakdown}>
            <Pressable
              style={[styles.breakdownItem, styles.incomeItem]}
              onPress={onIncomePress}
            >
              <View style={styles.breakdownIcon}>
                <Text style={styles.arrowIcon}>↑</Text>
              </View>
              <View style={styles.breakdownContent}>
                <Text
                  variant="caption"
                  style={[styles.breakdownLabel, { color: colors.primaryForeground }]}
                >
                  Income
                </Text>
                <Text
                  variant="bodyLarge"
                  weight="semiBold"
                  style={[styles.incomeAmount, { color: colors.textOnPrimary }]}
                >
                  {formattedIncome}
                </Text>
              </View>
            </Pressable>

            <View style={[styles.divider, { backgroundColor: colors.primaryForeground }]} />

            <Pressable
              style={[styles.breakdownItem, styles.expenseItem]}
              onPress={onExpensesPress}
            >
              <View style={styles.breakdownIcon}>
                <Text style={styles.arrowIcon}>↓</Text>
              </View>
              <View style={styles.breakdownContent}>
                <Text
                  variant="caption"
                  style={[styles.breakdownLabel, { color: colors.primaryForeground }]}
                >
                  Expenses
                </Text>
                <Text
                  variant="bodyLarge"
                  weight="semiBold"
                  style={[styles.expenseAmount, { color: colors.textOnPrimary }]}
                >
                  {formattedExpenses}
                </Text>
              </View>
            </Pressable>
          </View>
        </Card>
      </Pressable>
    </Animated.View>
  );
};

// =============================================================================
// STYLES
// =============================================================================

const styles = StyleSheet.create({
  container: {
    borderRadius: borderRadius.xl,
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing[2],
  },
  periodLabel: {
    opacity: 0.8,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  balanceSection: {
    marginBottom: spacing[6],
  },
  balanceLabel: {
    opacity: 0.8,
    marginBottom: spacing[1],
  },
  balanceAmount: {
    fontSize: 36,
    lineHeight: 44,
  },
  breakdown: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: spacing[4],
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.2)',
  },
  breakdownItem: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  incomeItem: {
    paddingRight: spacing[3],
  },
  expenseItem: {
    paddingLeft: spacing[3],
  },
  breakdownIcon: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing[2],
  },
  arrowIcon: {
    fontSize: 14,
    color: '#fff',
    fontWeight: '600',
  },
  breakdownContent: {
    flex: 1,
  },
  breakdownLabel: {
    opacity: 0.7,
    marginBottom: 2,
  },
  incomeAmount: {
    color: '#fff',
  },
  expenseAmount: {
    color: '#fff',
  },
  divider: {
    width: 1,
    height: 40,
    opacity: 0.2,
  },
});

// =============================================================================
// DEFAULT EXPORT
// =============================================================================

export default BalanceCard;
