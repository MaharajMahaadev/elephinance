/**
 * EditExpenseScreen
 * Screen for editing an existing expense
 */

import React, { useCallback, useMemo } from 'react';
import { StyleSheet, Alert } from 'react-native';
import { IconTrash } from '@tabler/icons-react-native';
import { ScreenContainer } from '../../components/layout/ScreenContainer';
import { Header } from '../../components/layout/Header';
import { ExpenseForm, ExpenseFormData } from '../../components/expense/ExpenseForm';
import { DEFAULT_EXPENSE_CATEGORIES } from '../../components/expense/CategoryPicker';
import { DEFAULT_PAYMENT_METHODS } from '../../components/expense/PaymentMethodPicker';
import { useExpenseStore } from '../../store/slices/expenses/useExpenseStore';
import { useAccountStore } from '../../store/slices/accounts/useAccountStore';
import { useSettingsStore } from '../../store/slices/settings/useSettingsStore';
import { useToast } from '../../components/feedback/ToastProvider';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../../navigation/types';

// =============================================================================
// TYPES
// =============================================================================

type Props = NativeStackScreenProps<RootStackParamList, 'EditExpense'>;

// =============================================================================
// COMPONENT
// =============================================================================

export const EditExpenseScreen: React.FC<Props> = ({ navigation, route }) => {
  const toast = useToast();

  const { expenseId } = route.params;

  // Store hooks
  const { getExpenseById, updateExpense, deleteExpense, getTopMerchants } = useExpenseStore();
  const { getActiveAccounts, getAccountById } = useAccountStore();
  const { currencySymbol } = useSettingsStore();

  // Get expense data
  const expense = useMemo(() => getExpenseById(expenseId), [expenseId, getExpenseById]);

  // Get active accounts
  const activeAccounts = useMemo(() => getActiveAccounts(), [getActiveAccounts]);

  // Get recent merchants
  const recentMerchants = useMemo(() => {
    const merchants = getTopMerchants(20);
    return merchants.map((m) => ({
      name: m.merchant,
      normalizedName: m.merchant.toLowerCase(),
      useCount: m.count,
      lastUsed: new Date().toISOString(),
    }));
  }, [getTopMerchants]);

  // Initial values from expense
  const initialValues = useMemo((): Partial<ExpenseFormData> | undefined => {
    if (!expense) return undefined;

    return {
      amount: expense.amount,
      merchant: expense.merchant,
      category: expense.category,
      date: expense.date,
      time: expense.time || '00:00',
      accountId: expense.accountId,
      paymentMethod: expense.paymentMethod,
      notes: expense.notes || '',
      tags: expense.tags || [],
    };
  }, [expense]);

  // Handle form submit
  const handleSubmit = useCallback(
    async (data: ExpenseFormData) => {
      if (!expense) return;

      try {
        // Calculate new balanceAfter if amount or account changed
        let balanceAfter = expense.balanceAfter;

        if (data.accountId !== expense.accountId) {
          // Account changed - calculate based on new account's current balance
          const newAccount = getAccountById(data.accountId);
          balanceAfter = (newAccount?.balance ?? 0) - data.amount;
        } else if (data.amount !== expense.amount) {
          // Same account but amount changed - adjust the balance
          // If expense increased, balance after would be lower
          // If expense decreased, balance after would be higher
          const amountDiff = expense.amount - data.amount;
          balanceAfter = expense.balanceAfter + amountDiff;
        }

        // Update expense
        updateExpense(expenseId, {
          amount: data.amount,
          balanceAfter,
          merchant: data.merchant,
          category: data.category,
          date: data.date,
          time: data.time,
          accountId: data.accountId,
          paymentMethod: data.paymentMethod,
          notes: data.notes,
          tags: data.tags,
        });

        // Show success toast
        toast.success('Expense updated successfully');

        // Navigate back
        navigation.goBack();
      } catch (error) {
        console.error('Failed to update expense:', error);
        toast.error('Failed to update expense');
      }
    },
    [expense, expenseId, updateExpense, getAccountById, toast, navigation]
  );

  // Handle cancel
  const handleCancel = useCallback(() => {
    // Check if there are unsaved changes
    // For now, just go back
    navigation.goBack();
  }, [navigation]);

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
            // Navigate to expense list (pop to root of stack or specific screen)
            navigation.navigate('ExpenseList');
          },
        },
      ]
    );
  }, [deleteExpense, expenseId, toast, navigation]);

  // Not found state
  if (!expense || !initialValues) {
    return (
      <ScreenContainer>
        <Header title="Edit Expense" onBack={handleCancel} />
        {/* The form will show empty state */}
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer>
      <Header
        title="Edit Expense"
        onBack={handleCancel}
        rightActions={[
          {
            icon: IconTrash,
            onPress: handleDelete,
            accessibilityLabel: 'Delete expense',
          },
        ]}
      />

      <ExpenseForm
        initialValues={initialValues}
        onSubmit={handleSubmit}
        onCancel={handleCancel}
        accounts={activeAccounts}
        categories={DEFAULT_EXPENSE_CATEGORIES}
        paymentMethods={DEFAULT_PAYMENT_METHODS}
        recentMerchants={recentMerchants}
        currencySymbol={currencySymbol}
        submitLabel="Update Expense"
        mode="edit"
      />
    </ScreenContainer>
  );
};

// =============================================================================
// STYLES
// =============================================================================

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});

// =============================================================================
// DEFAULT EXPORT
// =============================================================================

export default EditExpenseScreen;
