/**
 * BalanceSummaryCard Component
 * Expandable card showing total balance with individual account breakdown
 */

import React, { useRef, useCallback, useMemo } from 'react';
import {
  View,
  Pressable,
  StyleSheet,
  Animated,
  FlatList,
} from 'react-native';
import {
  IconChevronDown,
  IconEye,
  IconEyeOff,
  IconBuildingBank,
  IconCreditCard,
  IconCash,
  IconWallet,
} from '@tabler/icons-react-native';
import { useThemeColors } from '../../theme';
import { spacing, borderRadius } from '../../theme/tokens';
import { Text } from '../ui/Text';
import { Card } from '../ui/Card';
import type { Account, AccountType } from '../../types';
import type { AccountTabType } from './AccountTabBar';

// =============================================================================
// TYPES
// =============================================================================

export interface BalanceSummaryCardProps {
  /** Card variant - affects labels and colors */
  variant: AccountTabType;
  /** Total amount to display */
  totalAmount: number;
  /** List of accounts to show when expanded */
  accounts: Account[];
  /** Currency symbol for display */
  currencySymbol: string;
  /** Whether the card is expanded */
  isExpanded: boolean;
  /** Callback when expand/collapse is toggled */
  onToggleExpand: () => void;
  /** Whether balance is hidden */
  hideBalance?: boolean;
  /** Callback when hide/show balance is toggled */
  onToggleHideBalance?: () => void;
  /** Callback when an account is pressed */
  onAccountPress?: (account: Account) => void;
}

// =============================================================================
// HELPERS
// =============================================================================

/**
 * Format currency with Indian number system
 */
const formatCurrency = (amount: number, symbol: string): string => {
  const absAmount = Math.abs(amount);

  if (absAmount >= 10000000) {
    return `${symbol}${(amount / 10000000).toFixed(2)}Cr`;
  }
  if (absAmount >= 100000) {
    return `${symbol}${(amount / 100000).toFixed(2)}L`;
  }
  return `${symbol}${amount.toLocaleString('en-IN', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  })}`;
};

/**
 * Get icon for account type
 */
const getAccountIcon = (type: AccountType) => {
  switch (type) {
    case 'savings':
    case 'current':
      return IconBuildingBank;
    case 'credit_card':
      return IconCreditCard;
    case 'cash':
      return IconCash;
    case 'wallet':
      return IconWallet;
    default:
      return IconBuildingBank;
  }
};

// =============================================================================
// ACCOUNT ROW COMPONENT
// =============================================================================

interface AccountRowProps {
  account: Account;
  currencySymbol: string;
  hideBalance: boolean;
  onPress?: () => void;
}

const AccountRow: React.FC<AccountRowProps> = ({
  account,
  currencySymbol,
  hideBalance,
  onPress,
}) => {
  const colors = useThemeColors();
  const IconComponent = getAccountIcon(account.type);

  return (
    <Pressable
      style={[styles.accountRow, { borderBottomColor: colors.border }]}
      onPress={onPress}
      disabled={!onPress}
    >
      <View style={styles.accountInfo}>
        <View
          style={[
            styles.accountIcon,
            { backgroundColor: account.color + '20' },
          ]}
        >
          <IconComponent size={16} color={account.color} strokeWidth={1.5} />
        </View>
        <View style={styles.accountDetails}>
          <Text variant="body" weight="medium" numberOfLines={1}>
            {account.name}
          </Text>
          {account.bankName && (
            <Text variant="caption" color="muted" numberOfLines={1}>
              {account.bankName}
              {account.last4Digits && ` •••• ${account.last4Digits}`}
            </Text>
          )}
        </View>
      </View>
      <Text
        variant="body"
        weight="semiBold"
        style={{
          color: account.balance < 0 ? colors.expense : colors.text,
        }}
      >
        {hideBalance ? '••••••' : formatCurrency(account.balance, currencySymbol)}
      </Text>
    </Pressable>
  );
};

// =============================================================================
// MAIN COMPONENT
// =============================================================================

export const BalanceSummaryCard: React.FC<BalanceSummaryCardProps> = ({
  variant,
  totalAmount,
  accounts,
  currencySymbol,
  isExpanded,
  onToggleExpand,
  hideBalance = false,
  onToggleHideBalance,
  onAccountPress,
}) => {
  const colors = useThemeColors();
  const rotateAnim = useRef(new Animated.Value(0)).current;
  const expandAnim = useRef(new Animated.Value(0)).current;

  // Animate on expand/collapse
  React.useEffect(() => {
    Animated.parallel([
      Animated.spring(rotateAnim, {
        toValue: isExpanded ? 1 : 0,
        useNativeDriver: true,
        friction: 8,
        tension: 60,
      }),
      Animated.spring(expandAnim, {
        toValue: isExpanded ? 1 : 0,
        useNativeDriver: false,
        friction: 8,
        tension: 60,
      }),
    ]).start();
  }, [isExpanded, rotateAnim, expandAnim]);

  const rotateInterpolate = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '180deg'],
  });

  // Calculate max height for expanded list
  const maxExpandedHeight = Math.min(accounts.length * 64, 256);
  const expandedHeight = expandAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, maxExpandedHeight],
  });

  // Memoize labels based on variant
  const labels = useMemo(() => {
    if (variant === 'credit_cards') {
      return {
        title: 'Outstanding',
        subtitle: 'Total pending on credit cards',
      };
    }
    return {
      title: 'Total Balance',
      subtitle: 'Across all bank accounts',
    };
  }, [variant]);

  // Card colors based on variant
  const cardColors = useMemo(() => {
    if (variant === 'credit_cards') {
      return {
        background: colors.expenseMuted,
        accent: colors.expense,
      };
    }
    return {
      background: colors.primaryMuted,
      accent: colors.primary,
    };
  }, [variant, colors]);

  const renderAccount = useCallback(
    ({ item }: { item: Account }) => (
      <AccountRow
        account={item}
        currencySymbol={currencySymbol}
        hideBalance={hideBalance}
        onPress={onAccountPress ? () => onAccountPress(item) : undefined}
      />
    ),
    [currencySymbol, hideBalance, onAccountPress]
  );

  const keyExtractor = useCallback((item: Account) => item.id, []);

  return (
    <Card
      variant="filled"
      padding="none"
      style={[styles.card, { backgroundColor: cardColors.background }]}
    >
      {/* Header Section */}
      <Pressable style={styles.header} onPress={onToggleExpand}>
        <View style={styles.headerContent}>
          <View style={styles.titleRow}>
            <Text variant="caption" color="muted" style={styles.label}>
              {labels.title}
            </Text>
            {onToggleHideBalance && (
              <Pressable
                onPress={onToggleHideBalance}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                style={styles.eyeButton}
              >
                {hideBalance ? (
                  <IconEyeOff size={16} color={colors.textMuted} strokeWidth={1.5} />
                ) : (
                  <IconEye size={16} color={colors.textMuted} strokeWidth={1.5} />
                )}
              </Pressable>
            )}
          </View>
          <Text
            variant="h2"
            weight="bold"
            style={{
              color: variant === 'credit_cards' && totalAmount > 0
                ? colors.expense
                : colors.text,
            }}
          >
            {hideBalance
              ? '••••••'
              : formatCurrency(
                  variant === 'credit_cards' ? -totalAmount : totalAmount,
                  currencySymbol
                )}
          </Text>
          <Text variant="caption" color="muted" style={styles.subtitle}>
            {labels.subtitle}
          </Text>
        </View>

        {/* Expand Arrow */}
        {accounts.length > 0 && (
          <Animated.View
            style={[
              styles.expandButton,
              { transform: [{ rotate: rotateInterpolate }] },
            ]}
          >
            <IconChevronDown
              size={24}
              color={cardColors.accent}
              strokeWidth={2}
            />
          </Animated.View>
        )}
      </Pressable>

      {/* Expandable Account List */}
      {accounts.length > 0 && (
        <Animated.View
          style={[
            styles.accountsList,
            {
              height: expandedHeight,
              opacity: expandAnim,
              borderTopColor: colors.border,
            },
          ]}
        >
          <FlatList
            data={accounts}
            renderItem={renderAccount}
            keyExtractor={keyExtractor}
            scrollEnabled={accounts.length > 4}
            showsVerticalScrollIndicator={false}
          />
        </Animated.View>
      )}
    </Card>
  );
};

// =============================================================================
// STYLES
// =============================================================================

const styles = StyleSheet.create({
  card: {
    marginHorizontal: spacing[4],
    borderRadius: borderRadius.xl,
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing[4],
  },
  headerContent: {
    flex: 1,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing[1],
  },
  label: {
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  eyeButton: {
    marginLeft: spacing[2],
    padding: spacing[1],
  },
  subtitle: {
    marginTop: spacing[1],
  },
  expandButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: borderRadius.full,
  },
  accountsList: {
    overflow: 'hidden',
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  accountRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing[3],
    paddingHorizontal: spacing[4],
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  accountInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: spacing[3],
  },
  accountIcon: {
    width: 32,
    height: 32,
    borderRadius: borderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing[3],
  },
  accountDetails: {
    flex: 1,
  },
});

// =============================================================================
// DEFAULT EXPORT
// =============================================================================

export default BalanceSummaryCard;
