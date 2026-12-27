/**
 * TransactionListItem Component
 * Uses global ListItem for consistent styling
 * Supports list and card view modes with proper balance display
 */

import React, { useMemo } from 'react';
import { View, StyleSheet } from 'react-native';
import { IconPencil, IconTrash } from '@tabler/icons-react-native';
import { useThemeColors } from '../../theme';
import { spacing, borderRadius } from '../../theme/tokens';
import { Text } from '../ui/Text';
import { ListItem } from '../ui/ListItem';
import { Badge } from '../ui/Badge';
import type { Expense, Account, TransactionType, PaymentMethod } from '../../types';

// =============================================================================
// TYPES
// =============================================================================

export interface TransactionListItemProps {
  transaction: Expense;
  type: TransactionType;
  account: Account | null;
  currencySymbol: string;
  balanceAfter?: number;
  viewMode?: 'list' | 'card';
  onPress?: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
  enableSwipe?: boolean;
  showAccountBalance?: boolean;
}

// =============================================================================
// HELPERS
// =============================================================================

const formatCurrency = (amount: number, symbol: string): string => {
  const absAmount = Math.abs(amount);
  if (absAmount >= 10000000) {
    return `${symbol}${(absAmount / 10000000).toFixed(2)}Cr`;
  }
  if (absAmount >= 100000) {
    return `${symbol}${(absAmount / 100000).toFixed(2)}L`;
  }
  return `${symbol}${absAmount.toLocaleString('en-IN', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  })}`;
};

const formatDate = (dateStr: string): string => {
  const date = new Date(dateStr);
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);

  if (dateStr === today.toISOString().split('T')[0]) return 'Today';
  if (dateStr === yesterday.toISOString().split('T')[0]) return 'Yesterday';

  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: date.getFullYear() !== today.getFullYear() ? 'numeric' : undefined,
  });
};

const formatTime = (timeStr: string): string => {
  if (!timeStr) return '';
  const [hours, minutes] = timeStr.split(':');
  const hour = parseInt(hours, 10);
  const ampm = hour >= 12 ? 'PM' : 'AM';
  const hour12 = hour % 12 || 12;
  return `${hour12}:${minutes} ${ampm}`;
};

const getPaymentBadgeColor = (method: PaymentMethod): string => {
  const methodColors: Record<string, string> = {
    upi: 'purple',
    card: 'info',
    credit_card: 'pink',
    debit_card: 'info',
    cash: 'success',
    bank_transfer: 'cyan',
    wallet: 'warning',
    cheque: 'default',
  };
  return methodColors[method] || 'default';
};

const getPaymentLabel = (method: PaymentMethod): string => {
  const labels: Record<string, string> = {
    upi: 'UPI',
    card: 'Card',
    credit_card: 'Credit',
    debit_card: 'Debit',
    cash: 'Cash',
    bank_transfer: 'Bank',
    wallet: 'Wallet',
    cheque: 'Cheque',
    net_banking: 'NetBank',
    other: 'Other',
  };
  return labels[method] || method;
};

// =============================================================================
// COMPONENT
// =============================================================================

export const TransactionListItem: React.FC<TransactionListItemProps> = ({
  transaction,
  type,
  account,
  currencySymbol,
  balanceAfter,
  viewMode = 'list',
  onPress,
  onEdit,
  onDelete,
  enableSwipe = true,
  showAccountBalance = true,
}) => {
  const colors = useThemeColors();

  const isExpense = type === 'expense';
  const amountColor = isExpense ? colors.expense : colors.income;
  const amountPrefix = isExpense ? '-' : '+';
  const formattedAmount = formatCurrency(transaction.amount, currencySymbol);
  const formattedDate = formatDate(transaction.date);
  const formattedTime = transaction.time ? formatTime(transaction.time) : '';

  const paymentLabel = transaction.paymentMethod
    ? getPaymentLabel(transaction.paymentMethod as PaymentMethod)
    : null;

  // ==========================================================================
  // CARD VIEW - Custom compact layout
  // ==========================================================================
  if (viewMode === 'card') {
    return (
      <View
        style={[
          styles.card,
          {
            backgroundColor: colors.card,
            shadowColor: '#000',
          },
        ]}
        onTouchEnd={onPress}
      >
        {/* Top row: Badge + Amount */}
        <View style={styles.cardTopRow}>
          {paymentLabel && (
            <Badge
              color={getPaymentBadgeColor(transaction.paymentMethod as PaymentMethod) as any}
              size="xs"
            >
              {paymentLabel}
            </Badge>
          )}
          <View style={styles.cardAmount}>
            <Text
              variant="body"
              weight="semiBold"
              style={{ color: amountColor, fontSize: 14 }}
            >
              {amountPrefix}{formattedAmount}
            </Text>
          </View>
        </View>

        {/* Merchant name */}
        <Text
          variant="body"
          weight="medium"
          numberOfLines={1}
          style={styles.cardMerchant}
        >
          {transaction.merchant || 'Unknown'}
        </Text>

        {/* Category */}
        <Text variant="caption" color="secondary" numberOfLines={1}>
          {transaction.category}
        </Text>

        {/* Date & Time on separate lines */}
        <View style={styles.cardMeta}>
          <Text variant="caption" color="muted" style={{ fontSize: 11 }}>
            {formattedDate}
          </Text>
          {formattedTime && (
            <Text variant="caption" color="muted" style={{ fontSize: 11 }}>
              {formattedTime}
            </Text>
          )}
        </View>

        {/* Account & Balance */}
        {(account || (showAccountBalance && balanceAfter !== undefined)) && (
          <View style={[styles.cardFooter, { borderTopColor: colors.border }]}>
            {account && (
              <Text variant="caption" color="muted" numberOfLines={1} style={{ flex: 1, fontSize: 10 }}>
                {account.name}
              </Text>
            )}
            {showAccountBalance && balanceAfter !== undefined && (
              <Text variant="caption" color="muted" style={{ fontSize: 10 }}>
                Bal: {formatCurrency(balanceAfter, currencySymbol)}
              </Text>
            )}
          </View>
        )}
      </View>
    );
  }

  // ==========================================================================
  // LIST VIEW - Uses ListItem component
  // ==========================================================================

  // Subtitle with category and payment badge inline
  const subtitle = useMemo(() => (
    <View style={styles.subtitleRow}>
      <Text variant="bodySmall" color="secondary" numberOfLines={1}>
        {transaction.category}
      </Text>
      {paymentLabel && (
        <Badge
          color={getPaymentBadgeColor(transaction.paymentMethod as PaymentMethod) as any}
          size="xs"
        >
          {paymentLabel}
        </Badge>
      )}
    </View>
  ), [transaction.category, paymentLabel]);

  // Trailing amount
  const trailing = useMemo(() => (
    <Text
      variant="body"
      weight="semiBold"
      style={{ color: amountColor, fontSize: 15 }}
    >
      {amountPrefix}{formattedAmount}
    </Text>
  ), [amountColor, amountPrefix, formattedAmount]);

  // Account name as trailing subtext
  const trailingSubtext = account?.name;

  // Balance after transaction
  const trailingMeta = useMemo(() => {
    if (!showAccountBalance || balanceAfter === undefined) return undefined;
    return `Bal: ${formatCurrency(balanceAfter, currencySymbol)}`;
  }, [balanceAfter, currencySymbol, showAccountBalance]);

  // Meta line with date and time
  const meta = formattedTime ? `${formattedDate} • ${formattedTime}` : formattedDate;

  // Swipe actions
  const swipeRightAction = enableSwipe && onEdit ? {
    icon: <IconPencil size={18} color="#fff" strokeWidth={2} />,
    label: 'Edit',
    color: colors.primary,
    onPress: onEdit,
  } : undefined;

  const swipeLeftAction = enableSwipe && onDelete ? {
    icon: <IconTrash size={18} color="#fff" strokeWidth={2} />,
    label: 'Delete',
    color: colors.error,
    onPress: onDelete,
  } : undefined;

  return (
    <ListItem
      variant="default"
      size="md"
      title={transaction.merchant || 'Unknown'}
      subtitleElement={subtitle}
      meta={meta}
      trailing={trailing}
      trailingSubtext={trailingSubtext}
      trailingMeta={trailingMeta}
      onPress={onPress}
      swipeRightAction={swipeRightAction}
      swipeLeftAction={swipeLeftAction}
      disableSwipe={!enableSwipe}
      showSeparator
      compact
    />
  );
};

// =============================================================================
// STYLES
// =============================================================================

const styles = StyleSheet.create({
  subtitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[2],
  },
  // Card view styles
  card: {
    padding: spacing[3],
    borderRadius: borderRadius.lg,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  cardTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing[2],
  },
  cardAmount: {
    marginLeft: 'auto',
  },
  cardMerchant: {
    marginBottom: spacing[1],
  },
  cardMeta: {
    flexDirection: 'column',
    gap: 2,
    marginTop: spacing[2],
  },
  cardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing[2],
    paddingTop: spacing[2],
    borderTopWidth: StyleSheet.hairlineWidth,
  },
});

// =============================================================================
// EXPORTS
// =============================================================================

export default React.memo(TransactionListItem);
