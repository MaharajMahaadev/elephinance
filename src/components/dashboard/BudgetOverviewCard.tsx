/**
 * BudgetOverviewCard Component
 * Displays overall budget progress with visual indicator
 */

import React, { useMemo } from 'react';
import {
  View,
  Pressable,
  StyleSheet,
} from 'react-native';
import { IconChartBar } from '@tabler/icons-react-native';
import { useThemeColors } from '../../theme';
import { spacing, borderRadius } from '../../theme/tokens';
import { Text } from '../ui/Text';
import { Card } from '../ui/Card';
import { ProgressBar } from '../feedback/ProgressBar';

// =============================================================================
// TYPES
// =============================================================================

export interface BudgetOverviewCardProps {
  /** Amount spent so far */
  spent: number;
  /** Total budget amount */
  budget: number;
  /** Currency symbol */
  currencySymbol: string;
  /** Period label (e.g., "This Month") */
  periodLabel?: string;
  /** Callback when card is pressed */
  onPress?: () => void;
  /** Whether budget is not set */
  noBudget?: boolean;
  /** Callback when "Set Budget" is pressed */
  onSetBudget?: () => void;
}

// =============================================================================
// HELPERS
// =============================================================================

/**
 * Format currency with Indian number system
 */
function formatCurrency(amount: number, symbol: string): string {
  if (amount >= 10000000) {
    return `${symbol}${(amount / 10000000).toFixed(1)}Cr`;
  }
  if (amount >= 100000) {
    return `${symbol}${(amount / 100000).toFixed(1)}L`;
  }
  if (amount >= 1000) {
    return `${symbol}${amount.toLocaleString('en-IN', { maximumFractionDigits: 0 })}`;
  }
  return `${symbol}${amount.toFixed(0)}`;
}

/**
 * Get color based on budget percentage
 */
function getBudgetColor(percentage: number, colors: ReturnType<typeof useThemeColors>): string {
  if (percentage >= 100) return colors.error;
  if (percentage >= 80) return colors.warning;
  if (percentage >= 60) return colors.warningLight || colors.warning;
  return colors.success;
}

/**
 * Get status message based on percentage
 */
function getStatusMessage(percentage: number, remaining: number, symbol: string): string {
  if (percentage >= 100) {
    const over = Math.abs(remaining);
    return `Over budget by ${formatCurrency(over, symbol)}`;
  }
  if (percentage >= 90) {
    return `Almost at limit! ${formatCurrency(remaining, symbol)} left`;
  }
  if (percentage >= 75) {
    return `${formatCurrency(remaining, symbol)} remaining`;
  }
  return `${formatCurrency(remaining, symbol)} left to spend`;
}

// =============================================================================
// COMPONENT
// =============================================================================

export const BudgetOverviewCard: React.FC<BudgetOverviewCardProps> = ({
  spent,
  budget,
  currencySymbol,
  periodLabel = 'This Month',
  onPress,
  noBudget = false,
  onSetBudget,
}) => {
  const colors = useThemeColors();

  // Calculate budget metrics
  const { percentage, remaining, budgetColor, statusMessage } = useMemo(() => {
    if (noBudget || budget <= 0) {
      return {
        percentage: 0,
        remaining: 0,
        budgetColor: colors.textMuted,
        statusMessage: 'No budget set',
      };
    }

    const pct = Math.min((spent / budget) * 100, 120); // Cap at 120% for display
    const rem = budget - spent;
    const color = getBudgetColor(pct, colors);
    const message = getStatusMessage(pct, rem, currencySymbol);

    return {
      percentage: pct,
      remaining: rem,
      budgetColor: color,
      statusMessage: message,
    };
  }, [spent, budget, currencySymbol, noBudget, colors]);

  // No budget set state
  if (noBudget) {
    return (
      <Card variant="default" padding="md" onPress={onSetBudget}>
        <View style={styles.noBudgetContainer}>
          <View style={[styles.noBudgetIcon, { backgroundColor: colors.primaryLight }]}>
            <IconChartBar size={24} color={colors.primary} strokeWidth={1.5} />
          </View>
          <View style={styles.noBudgetContent}>
            <Text variant="body" weight="semiBold">
              Set a Monthly Budget
            </Text>
            <Text variant="bodySmall" color="muted">
              Track your spending against a goal
            </Text>
          </View>
          <Text style={[styles.chevron, { color: colors.textMuted }]}>›</Text>
        </View>
      </Card>
    );
  }

  return (
    <Card variant="default" padding="md" onPress={onPress}>
      {/* Header */}
      <View style={styles.header}>
        <Text variant="bodySmall" color="muted">
          {periodLabel} Budget
        </Text>
        <Text variant="caption" style={{ color: budgetColor }}>
          {percentage.toFixed(0)}%
        </Text>
      </View>

      {/* Amount Display */}
      <View style={styles.amountRow}>
        <Text variant="h3" weight="bold">
          {formatCurrency(spent, currencySymbol)}
        </Text>
        <Text variant="body" color="muted">
          {' / '}
          {formatCurrency(budget, currencySymbol)}
        </Text>
      </View>

      {/* Progress Bar */}
      <View style={styles.progressContainer}>
        <ProgressBar
          value={Math.min(percentage, 100)}
          color={
            percentage >= 100
              ? 'error'
              : percentage >= 80
              ? 'warning'
              : 'success'
          }
          size="md"
          animated
        />
      </View>

      {/* Status Message */}
      <View style={styles.statusRow}>
        <Text
          variant="caption"
          style={{ color: budgetColor }}
        >
          {statusMessage}
        </Text>
        {percentage >= 80 && percentage < 100 && (
          <Text style={styles.warningIcon}>⚠️</Text>
        )}
        {percentage >= 100 && (
          <Text style={styles.warningIcon}>🚨</Text>
        )}
      </View>
    </Card>
  );
};

// =============================================================================
// COMPACT VARIANT
// =============================================================================

export interface BudgetOverviewCompactProps {
  spent: number;
  budget: number;
  currencySymbol: string;
  onPress?: () => void;
}

export const BudgetOverviewCompact: React.FC<BudgetOverviewCompactProps> = ({
  spent,
  budget,
  currencySymbol,
  onPress,
}) => {
  const colors = useThemeColors();
  const percentage = budget > 0 ? Math.min((spent / budget) * 100, 100) : 0;
  const budgetColor = getBudgetColor(percentage, colors);

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.compactContainer,
        {
          backgroundColor: colors.card,
          opacity: pressed ? 0.8 : 1,
        },
      ]}
    >
      <View style={styles.compactContent}>
        <Text variant="caption" color="muted">
          Budget
        </Text>
        <Text variant="bodySmall" weight="semiBold">
          {formatCurrency(spent, currencySymbol)} / {formatCurrency(budget, currencySymbol)}
        </Text>
      </View>
      <View style={styles.compactProgress}>
        <View
          style={[
            styles.compactProgressFill,
            {
              width: `${percentage}%`,
              backgroundColor: budgetColor,
            },
          ]}
        />
      </View>
    </Pressable>
  );
};

// =============================================================================
// STYLES
// =============================================================================

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing[2],
  },
  amountRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginBottom: spacing[3],
  },
  progressContainer: {
    marginBottom: spacing[2],
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  warningIcon: {
    fontSize: 12,
    marginLeft: spacing[1],
  },
  // No budget state
  noBudgetContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  noBudgetIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing[3],
  },
  noBudgetContent: {
    flex: 1,
  },
  chevron: {
    fontSize: 24,
    fontWeight: '300',
  },
  // Compact variant
  compactContainer: {
    padding: spacing[3],
    borderRadius: borderRadius.lg,
  },
  compactContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing[2],
  },
  compactProgress: {
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(0,0,0,0.1)',
    overflow: 'hidden',
  },
  compactProgressFill: {
    height: '100%',
    borderRadius: 2,
  },
});

// =============================================================================
// DEFAULT EXPORT
// =============================================================================

export default BudgetOverviewCard;
