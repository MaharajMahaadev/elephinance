/**
 * FlowSummaryCards Component
 * Compact inline display for inflow (income) and outflow (expenses)
 */

import React from 'react';
import { View, Pressable, StyleSheet } from 'react-native';
import {
  IconArrowDownLeft,
  IconArrowUpRight,
} from '@tabler/icons-react-native';
import { useThemeColors } from '../../theme';
import { spacing, borderRadius } from '../../theme/tokens';
import { Text } from '../ui/Text';

// =============================================================================
// TYPES
// =============================================================================

export interface FlowSummaryCardsProps {
  /** Total money received (income) */
  inflow: number;
  /** Total money spent (expenses) */
  outflow: number;
  /** Currency symbol for display */
  currencySymbol: string;
  /** Optional period label (e.g., "This Month") */
  periodLabel?: string;
  /** Whether to hide amounts */
  hideAmounts?: boolean;
  /** Callback when inflow card is pressed */
  onInflowPress?: () => void;
  /** Callback when outflow card is pressed */
  onOutflowPress?: () => void;
  /** Show trend indicators */
  showTrend?: boolean;
  /** Previous period inflow for trend comparison */
  previousInflow?: number;
  /** Previous period outflow for trend comparison */
  previousOutflow?: number;
}

// =============================================================================
// HELPERS
// =============================================================================

/**
 * Format currency with compact notation
 */
const formatCompactCurrency = (amount: number, symbol: string): string => {
  const absAmount = Math.abs(amount);

  if (absAmount >= 10000000) {
    return `${symbol}${(absAmount / 10000000).toFixed(1)}Cr`;
  }
  if (absAmount >= 100000) {
    return `${symbol}${(absAmount / 100000).toFixed(1)}L`;
  }
  if (absAmount >= 1000) {
    return `${symbol}${(absAmount / 1000).toFixed(1)}K`;
  }
  return `${symbol}${absAmount.toLocaleString('en-IN', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  })}`;
};

// =============================================================================
// MAIN COMPONENT
// =============================================================================

export const FlowSummaryCards: React.FC<FlowSummaryCardsProps> = ({
  inflow,
  outflow,
  currencySymbol,
  hideAmounts = false,
  onInflowPress,
  onOutflowPress,
}) => {
  const colors = useThemeColors();

  const formattedInflow = hideAmounts
    ? '••••'
    : formatCompactCurrency(inflow, currencySymbol);
  const formattedOutflow = hideAmounts
    ? '••••'
    : formatCompactCurrency(outflow, currencySymbol);

  return (
    <View style={styles.container}>
      {/* Inflow */}
      <Pressable
        style={styles.flowItem}
        onPress={onInflowPress}
        disabled={!onInflowPress}
      >
        <View style={[styles.iconCircle, { backgroundColor: colors.income + '20' }]}>
          <IconArrowDownLeft size={14} color={colors.income} strokeWidth={2.5} />
        </View>
        <View style={styles.flowContent}>
          <Text variant="caption" color="muted">
            Inflow
          </Text>
          <Text variant="bodyMedium" weight="semiBold" style={{ color: colors.income }}>
            +{formattedInflow}
          </Text>
        </View>
      </Pressable>

      {/* Divider */}
      <View style={[styles.divider, { backgroundColor: colors.border }]} />

      {/* Outflow */}
      <Pressable
        style={styles.flowItem}
        onPress={onOutflowPress}
        disabled={!onOutflowPress}
      >
        <View style={[styles.iconCircle, { backgroundColor: colors.expense + '20' }]}>
          <IconArrowUpRight size={14} color={colors.expense} strokeWidth={2.5} />
        </View>
        <View style={styles.flowContent}>
          <Text variant="caption" color="muted">
            Outflow
          </Text>
          <Text variant="bodyMedium" weight="semiBold" style={{ color: colors.expense }}>
            -{formattedOutflow}
          </Text>
        </View>
      </Pressable>
    </View>
  );
};

// =============================================================================
// STYLES
// =============================================================================

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: spacing[4],
    marginBottom: spacing[3],
    paddingVertical: spacing[2],
    paddingHorizontal: spacing[1],
  },
  flowItem: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[2],
  },
  iconCircle: {
    width: 28,
    height: 28,
    borderRadius: borderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  flowContent: {
    flex: 1,
  },
  divider: {
    width: 1,
    height: 32,
    marginHorizontal: spacing[3],
  },
});

// =============================================================================
// DEFAULT EXPORT
// =============================================================================

export default FlowSummaryCards;
