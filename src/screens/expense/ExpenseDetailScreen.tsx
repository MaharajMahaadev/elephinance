/**
 * ExpenseDetailScreen
 * Screen displaying details of a single expense
 */

import React, { useMemo, useCallback } from 'react';
import { View, ScrollView, StyleSheet, Pressable, Alert } from 'react-native';
import { IconPencil, IconTrash } from '@tabler/icons-react-native';
import { useThemeColors } from '../../theme';
import { CategoryIcon, getCategoryColor, getCategoryName } from '../../utils/categoryIcons';
import { spacing, borderRadius } from '../../theme/tokens';
import { ScreenContainer } from '../../components/layout/ScreenContainer';
import { Header } from '../../components/layout/Header';
import { Text } from '../../components/ui/Text';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Divider } from '../../components/ui/Divider';
import { DEFAULT_EXPENSE_CATEGORIES } from '../../components/expense/CategoryPicker';
import { useExpenseStore } from '../../store/slices/expenses/useExpenseStore';
import { useAccountStore } from '../../store/slices/accounts/useAccountStore';
import { useSettingsStore } from '../../store/slices/settings/useSettingsStore';
import { useToast } from '../../components/feedback/ToastProvider';
import type { PaymentMethod } from '../../types';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../../navigation/types';

// =============================================================================
// TYPES
// =============================================================================

type Props = NativeStackScreenProps<RootStackParamList, 'ExpenseDetail'>;

// =============================================================================
// HELPERS
// =============================================================================

/**
 * Format amount with currency
 */
function formatAmount(amount: number, symbol: string): string {
  return `${symbol}${amount.toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

/**
 * Format date for display
 */
function formatDate(dateStr: string): string {
  const date = new Date(dateStr);
  return date.toLocaleDateString('en-US', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

/**
 * Format time for display
 */
function formatTime(timeStr: string): string {
  const [hours, minutes] = timeStr.split(':').map(Number);
  const ampm = hours >= 12 ? 'PM' : 'AM';
  const hour12 = hours % 12 || 12;
  return `${hour12}:${minutes.toString().padStart(2, '0')} ${ampm}`;
}

/**
 * Get payment method label
 */
function getPaymentMethodLabel(method: PaymentMethod): string {
  const labels: Record<PaymentMethod, string> = {
    cash: 'Cash',
    upi: 'UPI',
    card: 'Card',
    debit_card: 'Debit Card',
    credit_card: 'Credit Card',
    bank_transfer: 'Bank Transfer',
    neft: 'NEFT',
    rtgs: 'RTGS',
    imps: 'IMPS',
    wallet: 'Wallet',
    cheque: 'Cheque',
    auto_debit: 'Auto Debit',
    other: 'Other',
  };
  return labels[method] || method;
}

/**
 * Get category info
 */
function getCategoryInfo(categoryId: string): { name: string; color: string } {
  return {
    name: getCategoryName(categoryId),
    color: getCategoryColor(categoryId),
  };
}

// =============================================================================
// DETAIL ROW
// =============================================================================

interface DetailRowProps {
  label: string;
  value: string;
  valueColor?: string;
}

const DetailRow: React.FC<DetailRowProps> = ({ label, value, valueColor }) => {
  const colors = useThemeColors();

  return (
    <View style={styles.detailRow}>
      <Text variant="body" color="muted">
        {label}
      </Text>
      <Text variant="body" weight="medium" style={valueColor ? { color: valueColor } : undefined}>
        {value}
      </Text>
    </View>
  );
};

// =============================================================================
// COMPONENT
// =============================================================================

export const ExpenseDetailScreen: React.FC<Props> = ({ navigation, route }) => {
  const colors = useThemeColors();
  const toast = useToast();

  const { expenseId } = route.params;

  // Store hooks
  const { getExpenseById, deleteExpense } = useExpenseStore();
  const { getAccountById } = useAccountStore();
  const { currencySymbol } = useSettingsStore();

  // Get expense data
  const expense = useMemo(() => getExpenseById(expenseId), [expenseId, getExpenseById]);

  // Get account data
  const account = useMemo(
    () => (expense ? getAccountById(expense.accountId) : null),
    [expense, getAccountById]
  );

  // Get category info
  const categoryInfo = useMemo(
    () => (expense ? getCategoryInfo(expense.category) : null),
    [expense]
  );

  // Handle edit
  const handleEdit = useCallback(() => {
    navigation.navigate('EditExpense', { expenseId });
  }, [navigation, expenseId]);

  // Handle delete
  const handleDelete = useCallback(() => {
    Alert.alert(
      'Delete Expense',
      'Are you sure you want to delete this expense? This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            deleteExpense(expenseId);
            toast.success('Expense deleted');
            navigation.goBack();
          },
        },
      ]
    );
  }, [deleteExpense, expenseId, toast, navigation]);

  // Handle duplicate
  const handleDuplicate = useCallback(() => {
    if (expense) {
      navigation.navigate('AddExpense', {
        duplicateFrom: {
          amount: expense.amount,
          merchant: expense.merchant,
          category: expense.category,
          accountId: expense.accountId,
          paymentMethod: expense.paymentMethod,
          notes: expense.notes,
          tags: expense.tags,
        },
      });
    }
  }, [expense, navigation]);

  // Not found state
  if (!expense) {
    return (
      <ScreenContainer>
        <Header title="Expense" onBack={() => navigation.goBack()} />
        <View style={styles.notFound}>
          <Text variant="h3" align="center">
            Expense not found
          </Text>
          <Text variant="body" color="muted" align="center" style={styles.notFoundText}>
            This expense may have been deleted.
          </Text>
          <Button variant="primary" onPress={() => navigation.goBack()}>
            Go Back
          </Button>
        </View>
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer>
      <Header
        title="Expense"
        onBack={() => navigation.goBack()}
        rightActions={[
          {
            icon: IconPencil,
            onPress: handleEdit,
            accessibilityLabel: 'Edit expense',
          },
          {
            icon: IconTrash,
            onPress: handleDelete,
            accessibilityLabel: 'Delete expense',
          },
        ]}
      />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Hero Section */}
        <View style={styles.heroSection}>
          <View
            style={[
              styles.categoryIcon,
              { backgroundColor: colors.backgroundSecondary },
            ]}
          >
            <CategoryIcon
              categoryId={expense.category}
              size={40}
              color={categoryInfo?.color || colors.primary}
              strokeWidth={1.5}
            />
          </View>

          <Text variant="h4" weight="semiBold" align="center" style={styles.merchant}>
            {expense.merchant}
          </Text>

          <Text
            style={[styles.amount, { color: colors.error }]}
          >
            -{formatAmount(expense.amount, currencySymbol)}
          </Text>

          <Text variant="body" color="muted" align="center">
            {categoryInfo?.name} • {formatDate(expense.date)}
            {expense.time && `, ${formatTime(expense.time)}`}
          </Text>
        </View>

        {/* Details Card */}
        <Card variant="default" padding="none" style={styles.detailsCard}>
          <View style={styles.detailsHeader}>
            <Text variant="body" weight="semiBold">
              Details
            </Text>
          </View>

          <Divider spacing={0} />

          <View style={styles.detailsContent}>
            <DetailRow label="Account" value={account?.name || 'Unknown'} />
            <DetailRow
              label="Payment"
              value={expense.paymentMethod ? getPaymentMethodLabel(expense.paymentMethod) : '-'}
            />
            <DetailRow label="Category" value={categoryInfo?.name || expense.category} />
            <DetailRow label="Date" value={formatDate(expense.date)} />
            {expense.time && <DetailRow label="Time" value={formatTime(expense.time)} />}
          </View>
        </Card>

        {/* Notes Section */}
        {expense.notes && (
          <Card variant="default" padding="none" style={styles.notesCard}>
            <View style={styles.detailsHeader}>
              <Text variant="body" weight="semiBold">
                Notes
              </Text>
            </View>

            <Divider spacing={0} />

            <View style={styles.notesContent}>
              <Text variant="body" color="secondary">
                {expense.notes}
              </Text>
            </View>
          </Card>
        )}

        {/* Tags Section */}
        {expense.tags && expense.tags.length > 0 && (
          <Card variant="default" padding="none" style={styles.tagsCard}>
            <View style={styles.detailsHeader}>
              <Text variant="body" weight="semiBold">
                Tags
              </Text>
            </View>

            <Divider spacing={0} />

            <View style={styles.tagsContent}>
              {expense.tags.map((tag) => (
                <View
                  key={tag}
                  style={[styles.tag, { backgroundColor: colors.backgroundSecondary }]}
                >
                  <Text variant="bodySmall">#{tag}</Text>
                </View>
              ))}
            </View>
          </Card>
        )}

        {/* Actions */}
        <Button
          variant="outline"
          onPress={handleDuplicate}
          style={styles.duplicateButton}
        >
          Duplicate Expense
        </Button>
      </ScrollView>
    </ScreenContainer>
  );
};

// =============================================================================
// STYLES
// =============================================================================

const styles = StyleSheet.create({
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[4],
  },
  // Hero section
  heroSection: {
    alignItems: 'center',
    paddingVertical: spacing[6],
  },
  categoryIcon: {
    width: 80,
    height: 80,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing[4],
  },
  merchant: {
    marginBottom: spacing[2],
  },
  amount: {
    fontSize: 36,
    fontWeight: '700',
    marginBottom: spacing[2],
  },
  // Details card
  detailsCard: {
    marginBottom: spacing[4],
  },
  detailsHeader: {
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[3],
  },
  detailsContent: {
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[3],
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing[2],
  },
  // Notes card
  notesCard: {
    marginBottom: spacing[4],
  },
  notesContent: {
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[3],
  },
  // Tags card
  tagsCard: {
    marginBottom: spacing[4],
  },
  tagsContent: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[3],
    gap: spacing[2],
  },
  tag: {
    paddingHorizontal: spacing[3],
    paddingVertical: spacing[1.5],
    borderRadius: borderRadius.full,
  },
  // Actions
  duplicateButton: {
    marginBottom: spacing[8],
  },
  // Not found
  notFound: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing[4],
  },
  notFoundText: {
    marginVertical: spacing[4],
  },
});

// =============================================================================
// DEFAULT EXPORT
// =============================================================================

export default ExpenseDetailScreen;
