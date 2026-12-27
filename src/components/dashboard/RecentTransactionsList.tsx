/**
 * RecentTransactionsList Component
 * Displays a list of recent transactions with category icons
 */

import React, { useCallback, useMemo } from 'react';
import {
  View,
  Pressable,
  StyleSheet,
  FlatList,
  ListRenderItem,
} from 'react-native';
import { IconBox } from '@tabler/icons-react-native';
import { useThemeColors } from '../../theme';
import { spacing, borderRadius } from '../../theme/tokens';
import { Text } from '../ui/Text';
import { Card } from '../ui/Card';
import { Divider } from '../ui/Divider';
import { CategoryIcon, getCategoryColor } from '../../utils/categoryIcons';

// =============================================================================
// TYPES
// =============================================================================

export interface Transaction {
  /** Unique identifier */
  id: string;
  /** Merchant/payee name */
  merchant: string;
  /** Transaction amount (negative for expenses, positive for income) */
  amount: number;
  /** Category ID */
  category: string;
  /** Category name for display */
  categoryName?: string;
  /** Transaction date (ISO string) */
  date: string;
  /** Payment method */
  paymentMethod?: string;
  /** Transaction type */
  type: 'expense' | 'income';
}

export interface RecentTransactionsListProps {
  /** Array of transactions to display */
  transactions: Transaction[];
  /** Currency symbol */
  currencySymbol: string;
  /** Maximum number of transactions to show */
  limit?: number;
  /** Callback when a transaction is pressed */
  onTransactionPress?: (transactionId: string) => void;
  /** Callback when "See All" is pressed */
  onSeeAllPress?: () => void;
  /** Whether to show the header */
  showHeader?: boolean;
  /** Custom header title */
  headerTitle?: string;
  /** Loading state */
  isLoading?: boolean;
  /** Empty state component */
  emptyComponent?: React.ReactNode;
}

// =============================================================================
// HELPERS
// =============================================================================

/**
 * Format currency amount
 */
function formatAmount(amount: number, symbol: string, type: 'expense' | 'income'): string {
  const absAmount = Math.abs(amount);
  const sign = type === 'expense' ? '-' : '+';

  if (absAmount >= 100000) {
    return `${sign}${symbol}${(absAmount / 100000).toFixed(1)}L`;
  }
  if (absAmount >= 1000) {
    return `${sign}${symbol}${absAmount.toLocaleString('en-IN', { maximumFractionDigits: 0 })}`;
  }
  return `${sign}${symbol}${absAmount.toFixed(2)}`;
}

/**
 * Format relative date
 */
function formatRelativeDate(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);
  const transactionDate = new Date(date.getFullYear(), date.getMonth(), date.getDate());

  if (transactionDate.getTime() === today.getTime()) {
    return 'Today';
  }
  if (transactionDate.getTime() === yesterday.getTime()) {
    return 'Yesterday';
  }

  const diffDays = Math.floor((today.getTime() - transactionDate.getTime()) / (1000 * 60 * 60 * 24));
  if (diffDays < 7) {
    return date.toLocaleDateString('en-US', { weekday: 'short' });
  }

  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}


// =============================================================================
// SUB-COMPONENTS
// =============================================================================

interface TransactionItemProps {
  transaction: Transaction;
  currencySymbol: string;
  onPress?: () => void;
  isLast?: boolean;
}

const TransactionItem: React.FC<TransactionItemProps> = ({
  transaction,
  currencySymbol,
  onPress,
  isLast,
}) => {
  const colors = useThemeColors();
  const amountColor = transaction.type === 'expense' ? colors.error : colors.success;
  const categoryColor = getCategoryColor(transaction.category);

  return (
    <>
      <Pressable
        onPress={onPress}
        style={({ pressed }) => [
          styles.transactionItem,
          { opacity: pressed ? 0.7 : 1 },
        ]}
      >
        {/* Category Icon */}
        <View
          style={[
            styles.iconContainer,
            { backgroundColor: `${categoryColor}20` },
          ]}
        >
          <CategoryIcon
            categoryId={transaction.category}
            size={20}
            color={categoryColor}
            strokeWidth={1.5}
          />
        </View>

        {/* Transaction Details */}
        <View style={styles.detailsContainer}>
          <Text
            variant="body"
            weight="medium"
            numberOfLines={1}
            style={styles.merchant}
          >
            {transaction.merchant}
          </Text>
          <Text variant="caption" color="muted" numberOfLines={1}>
            {transaction.categoryName || transaction.category}
            {transaction.paymentMethod && ` • ${transaction.paymentMethod}`}
          </Text>
        </View>

        {/* Amount & Date */}
        <View style={styles.amountContainer}>
          <Text
            variant="body"
            weight="semiBold"
            style={{ color: amountColor }}
          >
            {formatAmount(transaction.amount, currencySymbol, transaction.type)}
          </Text>
          <Text variant="caption" color="muted">
            {formatRelativeDate(transaction.date)}
          </Text>
        </View>
      </Pressable>

      {!isLast && <Divider spacing={0} style={styles.divider} />}
    </>
  );
};

// =============================================================================
// EMPTY STATE
// =============================================================================

interface EmptyStateProps {
  onAddPress?: () => void;
}

const DefaultEmptyState: React.FC<EmptyStateProps> = ({ onAddPress }) => {
  const colors = useThemeColors();

  return (
    <View style={styles.emptyContainer}>
      <View style={[styles.emptyIconContainer, { backgroundColor: colors.backgroundSecondary }]}>
        <IconBox size={32} color={colors.textMuted} strokeWidth={1.5} />
      </View>
      <Text variant="body" color="muted" align="center" style={styles.emptyText}>
        No transactions yet.{'\n'}Start tracking your expenses!
      </Text>
      {onAddPress && (
        <Pressable
          onPress={onAddPress}
          style={[styles.addButton, { backgroundColor: colors.primary }]}
        >
          <Text variant="bodySmall" weight="semiBold" style={{ color: colors.textOnPrimary }}>
            Add First Expense
          </Text>
        </Pressable>
      )}
    </View>
  );
};

// =============================================================================
// MAIN COMPONENT
// =============================================================================

export const RecentTransactionsList: React.FC<RecentTransactionsListProps> = ({
  transactions,
  currencySymbol,
  limit = 5,
  onTransactionPress,
  onSeeAllPress,
  showHeader = true,
  headerTitle = 'Recent Transactions',
  isLoading = false,
  emptyComponent,
}) => {
  const colors = useThemeColors();

  // Limit transactions
  const displayedTransactions = useMemo(
    () => transactions.slice(0, limit),
    [transactions, limit]
  );

  const hasMore = transactions.length > limit;

  // Render transaction item
  const renderItem: ListRenderItem<Transaction> = useCallback(
    ({ item, index }) => (
      <TransactionItem
        transaction={item}
        currencySymbol={currencySymbol}
        onPress={() => onTransactionPress?.(item.id)}
        isLast={index === displayedTransactions.length - 1}
      />
    ),
    [currencySymbol, onTransactionPress, displayedTransactions.length]
  );

  const keyExtractor = useCallback((item: Transaction) => item.id, []);

  // Empty state
  if (!isLoading && transactions.length === 0) {
    return (
      <Card variant="default" padding="none">
        {showHeader && (
          <View style={styles.header}>
            <Text variant="body" weight="semiBold">
              {headerTitle}
            </Text>
          </View>
        )}
        {emptyComponent || <DefaultEmptyState />}
      </Card>
    );
  }

  return (
    <Card variant="default" padding="none">
      {/* Header */}
      {showHeader && (
        <View style={styles.header}>
          <Text variant="body" weight="semiBold">
            {headerTitle}
          </Text>
          {onSeeAllPress && hasMore && (
            <Pressable onPress={onSeeAllPress}>
              <Text
                variant="bodySmall"
                weight="medium"
                style={{ color: colors.primary }}
              >
                See All
              </Text>
            </Pressable>
          )}
        </View>
      )}

      {/* Transaction List */}
      <View style={styles.listContainer}>
        {displayedTransactions.map((transaction, index) => (
          <TransactionItem
            key={transaction.id}
            transaction={transaction}
            currencySymbol={currencySymbol}
            onPress={() => onTransactionPress?.(transaction.id)}
            isLast={index === displayedTransactions.length - 1}
          />
        ))}
      </View>

      {/* See All Footer */}
      {onSeeAllPress && hasMore && (
        <Pressable
          onPress={onSeeAllPress}
          style={[styles.seeAllFooter, { borderTopColor: colors.border }]}
        >
          <Text
            variant="bodySmall"
            weight="medium"
            style={{ color: colors.primary }}
          >
            View All {transactions.length} Transactions
          </Text>
        </Pressable>
      )}
    </Card>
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
    paddingHorizontal: spacing[4],
    paddingTop: spacing[4],
    paddingBottom: spacing[3],
  },
  listContainer: {
    paddingHorizontal: spacing[4],
  },
  transactionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing[3],
  },
  iconContainer: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing[3],
  },
  detailsContainer: {
    flex: 1,
    marginRight: spacing[3],
  },
  merchant: {
    marginBottom: 2,
  },
  amountContainer: {
    alignItems: 'flex-end',
  },
  divider: {
    marginLeft: 44 + spacing[3],
  },
  seeAllFooter: {
    paddingVertical: spacing[3],
    alignItems: 'center',
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  // Empty state
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: spacing[8],
    paddingHorizontal: spacing[4],
  },
  emptyIconContainer: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing[3],
  },
  emptyText: {
    marginBottom: spacing[4],
  },
  addButton: {
    paddingVertical: spacing[2.5],
    paddingHorizontal: spacing[4],
    borderRadius: borderRadius.full,
  },
});

// =============================================================================
// DEFAULT EXPORT
// =============================================================================

export default RecentTransactionsList;
