/**
 * ExpenseListItem Component
 * Individual expense row for lists with swipe actions
 */

import React, { useCallback, useRef } from 'react';
import {
  View,
  Pressable,
  StyleSheet,
  Animated,
  PanResponder,
  Dimensions,
} from 'react-native';
import { useThemeColors } from '../../theme';
import { spacing, borderRadius } from '../../theme/tokens';
import { Text } from '../ui/Text';
import { CategoryIcon, getCategoryColor, getCategoryName } from '../../utils/categoryIcons';
import type { Expense, PaymentMethod } from '../../types';

// =============================================================================
// TYPES
// =============================================================================

export interface ExpenseListItemProps {
  /** Expense data */
  expense: Expense;
  /** Currency symbol */
  currencySymbol: string;
  /** Callback when item is pressed */
  onPress?: (expense: Expense) => void;
  /** Callback for swipe to delete */
  onDelete?: (expense: Expense) => void;
  /** Callback for swipe to edit */
  onEdit?: (expense: Expense) => void;
  /** Whether swipe actions are enabled */
  enableSwipe?: boolean;
  /** Show time alongside date */
  showTime?: boolean;
  /** Compact mode */
  compact?: boolean;
}

// =============================================================================
// HELPERS
// =============================================================================

const SCREEN_WIDTH = Dimensions.get('window').width;
const SWIPE_THRESHOLD = SCREEN_WIDTH * 0.25;

/**
 * Format currency amount with Indian number system
 */
function formatAmount(amount: number, symbol: string): string {
  if (amount >= 10000000) {
    return `${symbol}${(amount / 10000000).toFixed(2)}Cr`;
  }
  if (amount >= 100000) {
    return `${symbol}${(amount / 100000).toFixed(2)}L`;
  }
  return `${symbol}${amount.toLocaleString('en-IN', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  })}`;
}

/**
 * Format relative date
 */
function formatDate(dateString: string, showTime: boolean, time?: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);
  const transactionDate = new Date(date.getFullYear(), date.getMonth(), date.getDate());

  let dateLabel: string;

  if (transactionDate.getTime() === today.getTime()) {
    dateLabel = 'Today';
  } else if (transactionDate.getTime() === yesterday.getTime()) {
    dateLabel = 'Yesterday';
  } else {
    const diffDays = Math.floor((today.getTime() - transactionDate.getTime()) / (1000 * 60 * 60 * 24));
    if (diffDays < 7) {
      dateLabel = date.toLocaleDateString('en-US', { weekday: 'short' });
    } else {
      dateLabel = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    }
  }

  if (showTime && time) {
    const [hours, minutes] = time.split(':').map(Number);
    const ampm = hours >= 12 ? 'PM' : 'AM';
    const hour12 = hours % 12 || 12;
    return `${dateLabel}, ${hour12}:${minutes.toString().padStart(2, '0')} ${ampm}`;
  }

  return dateLabel;
}

/**
 * Get payment method label
 */
function getPaymentMethodLabel(method: PaymentMethod): string {
  const labels: Record<PaymentMethod, string> = {
    cash: 'Cash',
    upi: 'UPI',
    card: 'Card',
    debit_card: 'Debit',
    credit_card: 'Credit',
    bank_transfer: 'Bank',
    neft: 'NEFT',
    rtgs: 'RTGS',
    imps: 'IMPS',
    wallet: 'Wallet',
    cheque: 'Cheque',
    auto_debit: 'Auto',
    other: 'Other',
  };
  return labels[method] || method;
}

// =============================================================================
// COMPONENT
// =============================================================================

export const ExpenseListItem: React.FC<ExpenseListItemProps> = ({
  expense,
  currencySymbol,
  onPress,
  onDelete,
  onEdit,
  enableSwipe = true,
  showTime = false,
  compact = false,
}) => {
  const colors = useThemeColors();
  const translateX = useRef(new Animated.Value(0)).current;
  const isSwipingRef = useRef(false);

  const categoryColor = getCategoryColor(expense.category);
  const displayCategoryName = getCategoryName(expense.category);

  // Pan responder for swipe actions
  const panResponder = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, gestureState) => {
        return enableSwipe && Math.abs(gestureState.dx) > 10 && Math.abs(gestureState.dy) < 10;
      },
      onPanResponderGrant: () => {
        isSwipingRef.current = true;
      },
      onPanResponderMove: (_, gestureState) => {
        // Allow both left and right swipe
        const newX = Math.max(-SWIPE_THRESHOLD * 2, Math.min(SWIPE_THRESHOLD * 2, gestureState.dx));
        translateX.setValue(newX);
      },
      onPanResponderRelease: (_, gestureState) => {
        isSwipingRef.current = false;

        if (gestureState.dx < -SWIPE_THRESHOLD && onDelete) {
          // Swipe left - delete
          Animated.timing(translateX, {
            toValue: -SCREEN_WIDTH,
            duration: 200,
            useNativeDriver: true,
          }).start(() => {
            onDelete(expense);
            translateX.setValue(0);
          });
        } else if (gestureState.dx > SWIPE_THRESHOLD && onEdit) {
          // Swipe right - edit
          Animated.timing(translateX, {
            toValue: SCREEN_WIDTH,
            duration: 200,
            useNativeDriver: true,
          }).start(() => {
            onEdit(expense);
            translateX.setValue(0);
          });
        } else {
          // Reset position
          Animated.spring(translateX, {
            toValue: 0,
            useNativeDriver: true,
            friction: 8,
          }).start();
        }
      },
    })
  ).current;

  const handlePress = useCallback(() => {
    if (!isSwipingRef.current) {
      onPress?.(expense);
    }
  }, [expense, onPress]);

  const itemHeight = compact ? 56 : 64;
  const iconSize = compact ? 36 : 44;

  return (
    <View style={styles.container}>
      {/* Background actions */}
      {enableSwipe && (
        <>
          {/* Left action (Edit) */}
          <View style={[styles.actionContainer, styles.leftAction, { backgroundColor: colors.primary }]}>
            <Text style={styles.actionText}>Edit</Text>
          </View>
          {/* Right action (Delete) */}
          <View style={[styles.actionContainer, styles.rightAction, { backgroundColor: colors.error }]}>
            <Text style={styles.actionText}>Delete</Text>
          </View>
        </>
      )}

      {/* Main content */}
      <Animated.View
        {...(enableSwipe ? panResponder.panHandlers : {})}
        style={[
          styles.content,
          { backgroundColor: colors.surface, transform: [{ translateX }] },
        ]}
      >
        <Pressable
          onPress={handlePress}
          style={({ pressed }) => [
            styles.pressable,
            { height: itemHeight, opacity: pressed ? 0.7 : 1 },
          ]}
        >
          {/* Category Icon */}
          <View
            style={[
              styles.iconContainer,
              {
                width: iconSize,
                height: iconSize,
                backgroundColor: `${categoryColor}20`,
              },
            ]}
          >
            <CategoryIcon
              categoryId={expense.category}
              size={compact ? 16 : 20}
              color={categoryColor}
              strokeWidth={1.5}
            />
          </View>

          {/* Details */}
          <View style={styles.details}>
            <Text
              variant={compact ? 'bodySmall' : 'body'}
              weight="medium"
              numberOfLines={1}
            >
              {expense.merchant}
            </Text>
            {!compact && (
              <Text variant="caption" color="muted" numberOfLines={1}>
                {displayCategoryName}
                {expense.paymentMethod && ` • ${getPaymentMethodLabel(expense.paymentMethod)}`}
              </Text>
            )}
          </View>

          {/* Amount & Date */}
          <View style={styles.amountContainer}>
            <Text
              variant={compact ? 'bodySmall' : 'body'}
              weight="semiBold"
              style={{ color: colors.error }}
            >
              -{formatAmount(expense.amount, currencySymbol)}
            </Text>
            <Text variant="caption" color="muted">
              {formatDate(expense.date, showTime, expense.time)}
            </Text>
          </View>
        </Pressable>
      </Animated.View>
    </View>
  );
};

// =============================================================================
// STYLES
// =============================================================================

const styles = StyleSheet.create({
  container: {
    position: 'relative',
    overflow: 'hidden',
  },
  actionContainer: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    justifyContent: 'center',
    paddingHorizontal: spacing[6],
  },
  leftAction: {
    left: 0,
    right: '50%',
    alignItems: 'flex-start',
  },
  rightAction: {
    right: 0,
    left: '50%',
    alignItems: 'flex-end',
  },
  actionText: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: 14,
  },
  content: {
    zIndex: 1,
  },
  pressable: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing[4],
  },
  iconContainer: {
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing[3],
  },
  details: {
    flex: 1,
    marginRight: spacing[3],
  },
  amountContainer: {
    alignItems: 'flex-end',
  },
});

// =============================================================================
// DEFAULT EXPORT
// =============================================================================

export default ExpenseListItem;
