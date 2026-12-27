/**
 * AddExpenseScreen (now AddTransactionScreen)
 * Unified screen for adding expenses (debit) and income (credit)
 */

import React, { useCallback, useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import { IconMicrophone, IconBuildingBank } from '@tabler/icons-react-native';
import { ScreenContainer } from '../../components/layout/ScreenContainer';
import { Header } from '../../components/layout/Header';
import { Text } from '../../components/ui/Text';
import { Button } from '../../components/ui/Button';
import { TransactionForm, TransactionFormData, EntryType } from '../../components/expense/TransactionForm';
import { useThemeColors } from '../../theme';
import { spacing } from '../../theme/tokens';
import {
  DEFAULT_EXPENSE_CATEGORIES,
  DEFAULT_INCOME_CATEGORIES,
} from '../../components/expense/CategoryPicker';
import { useExpenseStore } from '../../store/slices/expenses/useExpenseStore';
import { useIncomeStore } from '../../store/slices/income/useIncomeStore';
import { useAccountStore } from '../../store/slices/accounts/useAccountStore';
import { useSettingsStore } from '../../store/slices/settings/useSettingsStore';
import { useToast } from '../../components/feedback/ToastProvider';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../../navigation/types';
import type { ISODateString, PaymentMethod } from '../../types';

// =============================================================================
// TYPES
// =============================================================================

type Props = NativeStackScreenProps<RootStackParamList, 'AddExpense'>;

// =============================================================================
// COMPONENT
// =============================================================================

export const AddExpenseScreen: React.FC<Props> = ({ navigation, route }) => {
  const toast = useToast();
  const colors = useThemeColors();

  // Store hooks
  const { addExpense } = useExpenseStore();
  const { addIncome } = useIncomeStore();
  const { getActiveAccounts, getAccountById } = useAccountStore();
  const { currencySymbol } = useSettingsStore();

  // Get active accounts
  const activeAccounts = useMemo(() => getActiveAccounts(), [getActiveAccounts]);

  // Debug logging
  console.log('[AddExpenseScreen] Active accounts count:', activeAccounts.length);

  // Initial values from route params (if duplicating)
  const initialValues = useMemo((): Partial<TransactionFormData> | undefined => {
    if (route.params?.duplicateFrom) {
      const dup = route.params.duplicateFrom;
      return {
        transactionType: 'debit',
        amount: dup.amount,
        category: dup.category,
        accountId: dup.accountId,
        paymentMethod: dup.paymentMethod as PaymentMethod | undefined,
        notes: dup.notes,
        counterparty: dup.merchant,
      };
    }
    return undefined;
  }, [route.params]);

  // Handle form submit - routes to expense or income store
  const handleSubmit = useCallback(
    async (data: TransactionFormData) => {
      console.log('[AddExpenseScreen] handleSubmit called with:', data);
      try {
        if (data.transactionType === 'debit') {
          console.log('[AddExpenseScreen] Adding expense...');

          // Get current account balance and calculate balance after this expense
          const account = getAccountById(data.accountId);
          const currentBalance = account?.balance ?? 0;
          const balanceAfter = currentBalance - data.amount;

          // Create expense object
          const expenseId = addExpense({
            amount: data.amount,
            balanceAfter,
            merchant: data.counterparty || 'Unknown',
            category: data.category,
            date: data.date as ISODateString,
            time: data.time,
            accountId: data.accountId,
            paymentMethod: data.paymentMethod,
            notes: data.notes || undefined,
            currency: 'INR',
            isRecurring: false,
          });
          console.log('[AddExpenseScreen] Expense added with ID:', expenseId);
          toast.success('Expense added successfully');
        } else {
          console.log('[AddExpenseScreen] Adding income...');
          // Create income object
          const incomeId = addIncome({
            amount: data.amount,
            source: data.counterparty || 'Unknown',
            categoryId: data.category,
            accountId: data.accountId,
            date: data.date as ISODateString,
            currency: 'INR',
            isRecurring: false,
            notes: data.notes || undefined,
          });
          console.log('[AddExpenseScreen] Income added with ID:', incomeId);
          toast.success('Income added successfully');
        }

        // Navigate back
        console.log('[AddExpenseScreen] Navigating back...');
        navigation.goBack();
      } catch (error) {
        console.error('[AddExpenseScreen] Failed to add transaction:', error);
        toast.error('Failed to add transaction');
      }
    },
    [addExpense, addIncome, getAccountById, toast, navigation]
  );

  // Handle cancel
  const handleCancel = useCallback(() => {
    navigation.goBack();
  }, [navigation]);

  // Handle add new account - navigate to Accounts screen
  const handleAddNewAccount = useCallback(() => {
    navigation.navigate('Accounts');
  }, [navigation]);

  // Handle voice input (future feature)
  const handleVoiceInput = useCallback(() => {
    toast.info('Voice input coming soon!');
  }, [toast]);

  // Handle entry type change - navigate to appropriate screen
  const handleEntryTypeChange = useCallback((entryType: EntryType) => {
    if (entryType === 'subscription') {
      navigation.replace('AddSubscription', {});
    }
  }, [navigation]);

  // Show empty state if no accounts
  if (activeAccounts.length === 0) {
    return (
      <ScreenContainer>
        <Header
          title="Add Transaction"
          onBack={handleCancel}
        />
        <View style={styles.emptyState}>
          <IconBuildingBank size={64} color={colors.textMuted} strokeWidth={1} />
          <Text variant="h4" weight="semiBold" align="center" style={styles.emptyTitle}>
            No Accounts Found
          </Text>
          <Text variant="body" color="muted" align="center" style={styles.emptyText}>
            You need to add at least one account before recording transactions.
          </Text>
          <Button
            variant="primary"
            onPress={handleAddNewAccount}
            style={styles.addAccountButton}
          >
            Add Account
          </Button>
        </View>
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer>
      <Header
        title="Add Transaction"
        onBack={handleCancel}
        rightActions={[
          {
            icon: IconMicrophone,
            onPress: handleVoiceInput,
            accessibilityLabel: 'Voice input',
          },
        ]}
      />

      <TransactionForm
        onSubmit={handleSubmit}
        onCancel={handleCancel}
        accounts={activeAccounts}
        expenseCategories={DEFAULT_EXPENSE_CATEGORIES}
        incomeCategories={DEFAULT_INCOME_CATEGORIES}
        onAddNewAccount={handleAddNewAccount}
        onEntryTypeChange={handleEntryTypeChange}
        currencySymbol={currencySymbol}
        mode="add"
        initialValues={initialValues}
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
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing[6],
  },
  emptyTitle: {
    marginTop: spacing[4],
    marginBottom: spacing[2],
  },
  emptyText: {
    marginBottom: spacing[6],
    paddingHorizontal: spacing[4],
  },
  addAccountButton: {
    minWidth: 160,
  },
});

// =============================================================================
// DEFAULT EXPORT
// =============================================================================

export default AddExpenseScreen;
