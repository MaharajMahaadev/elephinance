/**
 * SubscriptionTotalCard Component
 * Displays monthly/yearly subscription totals
 */

import React from 'react';
import { View, StyleSheet, Pressable } from 'react-native';
import { useThemeColors } from '../../theme';
import { spacing, borderRadius } from '../../theme/tokens';
import { Text } from '../ui/Text';
import { Card } from '../ui/Card';

// =============================================================================
// TYPES
// =============================================================================

export interface SubscriptionTotalCardProps {
  /** Monthly total cost */
  monthlyTotal: number;
  /** Yearly total cost */
  yearlyTotal: number;
  /** Number of active subscriptions */
  activeCount: number;
  /** Number of upcoming renewals (within 7 days) */
  upcomingRenewals?: number;
  /** Currency symbol */
  currencySymbol: string;
  /** Callback when card is pressed */
  onPress?: () => void;
  /** Compact variant */
  compact?: boolean;
}

// =============================================================================
// HELPERS
// =============================================================================

/**
 * Format amount with currency
 */
function formatAmount(amount: number, symbol: string, compact: boolean = false): string {
  if (amount >= 10000000) {
    return `${symbol}${(amount / 10000000).toFixed(compact ? 1 : 2)}Cr`;
  }
  if (amount >= 100000) {
    return `${symbol}${(amount / 100000).toFixed(compact ? 1 : 2)}L`;
  }
  return `${symbol}${amount.toLocaleString('en-IN', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  })}`;
}

// =============================================================================
// COMPONENT
// =============================================================================

export const SubscriptionTotalCard: React.FC<SubscriptionTotalCardProps> = ({
  monthlyTotal,
  yearlyTotal,
  activeCount,
  upcomingRenewals = 0,
  currencySymbol,
  onPress,
  compact = false,
}) => {
  const colors = useThemeColors();

  if (compact) {
    return (
      <Pressable
        onPress={onPress}
        style={({ pressed }) => [
          styles.compactCard,
          {
            backgroundColor: colors.primary,
            opacity: pressed ? 0.9 : 1,
          },
        ]}
      >
        <View style={styles.compactContent}>
          <View style={styles.compactMain}>
            <Text variant="caption" style={{ color: 'rgba(255,255,255,0.8)' }}>
              Monthly Total
            </Text>
            <Text style={[styles.compactAmount, { color: '#FFFFFF' }]}>
              {formatAmount(monthlyTotal, currencySymbol, true)}
            </Text>
          </View>
          <View style={styles.compactDivider} />
          <View style={styles.compactSecondary}>
            <Text variant="caption" style={{ color: 'rgba(255,255,255,0.8)' }}>
              {activeCount} active
            </Text>
            {upcomingRenewals > 0 && (
              <Text variant="caption" style={{ color: 'rgba(255,255,255,0.8)' }}>
                {upcomingRenewals} due soon
              </Text>
            )}
          </View>
        </View>
      </Pressable>
    );
  }

  return (
    <Card
      variant="default"
      padding="none"
      style={[styles.card, { backgroundColor: colors.primary }]}
      onPress={onPress}
    >
      <View style={styles.content}>
        {/* Monthly Total */}
        <View style={styles.mainSection}>
          <Text variant="bodySmall" style={{ color: 'rgba(255,255,255,0.8)' }}>
            Monthly Subscriptions
          </Text>
          <Text style={[styles.amount, { color: '#FFFFFF' }]}>
            {formatAmount(monthlyTotal, currencySymbol)}
            <Text style={styles.period}>/mo</Text>
          </Text>
        </View>

        {/* Stats Row */}
        <View style={[styles.statsRow, { borderTopColor: 'rgba(255,255,255,0.2)' }]}>
          <View style={styles.stat}>
            <Text style={[styles.statValue, { color: '#FFFFFF' }]}>
              {formatAmount(yearlyTotal, currencySymbol)}
            </Text>
            <Text variant="caption" style={{ color: 'rgba(255,255,255,0.8)' }}>
              Yearly
            </Text>
          </View>

          <View style={[styles.statDivider, { backgroundColor: 'rgba(255,255,255,0.2)' }]} />

          <View style={styles.stat}>
            <Text style={[styles.statValue, { color: '#FFFFFF' }]}>
              {activeCount}
            </Text>
            <Text variant="caption" style={{ color: 'rgba(255,255,255,0.8)' }}>
              Active
            </Text>
          </View>

          {upcomingRenewals > 0 && (
            <>
              <View style={[styles.statDivider, { backgroundColor: 'rgba(255,255,255,0.2)' }]} />
              <View style={styles.stat}>
                <Text style={[styles.statValue, { color: '#FFFFFF' }]}>
                  {upcomingRenewals}
                </Text>
                <Text variant="caption" style={{ color: 'rgba(255,255,255,0.8)' }}>
                  Due Soon
                </Text>
              </View>
            </>
          )}
        </View>
      </View>
    </Card>
  );
};

// =============================================================================
// ALTERNATE VARIANT - Outlined
// =============================================================================

export interface SubscriptionTotalOutlinedProps {
  monthlyTotal: number;
  yearlyTotal: number;
  currencySymbol: string;
}

export const SubscriptionTotalOutlined: React.FC<SubscriptionTotalOutlinedProps> = ({
  monthlyTotal,
  yearlyTotal,
  currencySymbol,
}) => {
  const colors = useThemeColors();

  return (
    <View style={[styles.outlinedContainer, { borderColor: colors.border }]}>
      <View style={styles.outlinedItem}>
        <Text variant="caption" color="muted">
          Monthly Total
        </Text>
        <Text variant="h4" weight="semiBold">
          {formatAmount(monthlyTotal, currencySymbol)}
        </Text>
      </View>

      <View style={[styles.outlinedDivider, { backgroundColor: colors.border }]} />

      <View style={styles.outlinedItem}>
        <Text variant="caption" color="muted">
          Yearly Total
        </Text>
        <Text variant="h4" weight="semiBold">
          {formatAmount(yearlyTotal, currencySymbol)}
        </Text>
      </View>
    </View>
  );
};

// =============================================================================
// STYLES
// =============================================================================

const styles = StyleSheet.create({
  card: {
    marginHorizontal: spacing[4],
    marginBottom: spacing[4],
    borderRadius: borderRadius.xl,
  },
  content: {
    padding: spacing[4],
  },
  mainSection: {
    marginBottom: spacing[4],
  },
  amount: {
    fontSize: 36,
    fontWeight: '700',
    marginTop: spacing[1],
  },
  period: {
    fontSize: 18,
    fontWeight: '400',
  },
  statsRow: {
    flexDirection: 'row',
    paddingTop: spacing[4],
    borderTopWidth: 1,
  },
  stat: {
    flex: 1,
    alignItems: 'center',
  },
  statValue: {
    fontSize: 20,
    fontWeight: '600',
    marginBottom: 2,
  },
  statDivider: {
    width: 1,
  },
  // Compact variant
  compactCard: {
    marginHorizontal: spacing[4],
    marginBottom: spacing[4],
    borderRadius: borderRadius.lg,
    padding: spacing[4],
  },
  compactContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  compactMain: {
    flex: 1,
  },
  compactAmount: {
    fontSize: 24,
    fontWeight: '700',
  },
  compactDivider: {
    width: 1,
    height: 40,
    backgroundColor: 'rgba(255,255,255,0.2)',
    marginHorizontal: spacing[4],
  },
  compactSecondary: {
    alignItems: 'flex-end',
  },
  // Outlined variant
  outlinedContainer: {
    flexDirection: 'row',
    borderWidth: 1,
    borderRadius: borderRadius.lg,
    marginHorizontal: spacing[4],
    marginBottom: spacing[4],
  },
  outlinedItem: {
    flex: 1,
    padding: spacing[4],
    alignItems: 'center',
  },
  outlinedDivider: {
    width: 1,
  },
});

// =============================================================================
// DEFAULT EXPORT
// =============================================================================

export default SubscriptionTotalCard;
