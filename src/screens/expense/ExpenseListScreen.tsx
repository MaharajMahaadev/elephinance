/**
 * ExpenseListScreen
 * Redesigned expense list with tabs, balance summary, and enhanced filtering
 */

import React, { useState, useCallback, useMemo } from 'react';
import { View, StyleSheet, Pressable } from 'react-native';
import { IconFilter, IconPlus } from '@tabler/icons-react-native';
import { useThemeColors } from '../../theme';
import { spacing } from '../../theme/tokens';
import { ScreenContainer } from '../../components/layout/ScreenContainer';
import { Header } from '../../components/layout/Header';
import { Text } from '../../components/ui/Text';
import {
  AccountTabBar,
  BalanceSummaryCard,
  FlowSummaryCards,
  TransactionList,
  FilterSidebar,
  type AccountTabType,
  type ViewMode,
  BANK_ACCOUNT_TYPES,
  CREDIT_CARD_ACCOUNT_TYPES,
} from '../../components/expense';
import {
  useFilteredTransactions,
  DEFAULT_TRANSACTION_FILTERS,
  type TransactionFilters,
} from '../../hooks/useFilteredTransactions';
import { useExpenseStore } from '../../store/slices/expenses/useExpenseStore';
import { useAccountStore } from '../../store/slices/accounts/useAccountStore';
import { useSettingsStore } from '../../store/slices/settings/useSettingsStore';
import type { Expense, Account } from '../../types';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../../navigation/types';

// =============================================================================
// TYPES
// =============================================================================

type Props = NativeStackScreenProps<RootStackParamList, 'ExpenseList'>;

// =============================================================================
// COMPONENT
// =============================================================================

export const ExpenseListScreen: React.FC<Props> = ({ navigation }) => {
  const colors = useThemeColors();

  // Store hooks
  const { getAllExpenses, deleteExpense } = useExpenseStore();
  const { getAllAccounts } = useAccountStore();
  const { currencySymbol } = useSettingsStore();

  // Get data from stores
  const expenses = getAllExpenses();
  const allAccounts = getAllAccounts();

  // Create accounts map
  const accountsMap = useMemo(() => {
    const map: Record<string, Account> = {};
    allAccounts.forEach((account) => {
      map[account.id] = account;
    });
    return map;
  }, [allAccounts]);

  // Local state
  const [activeTab, setActiveTab] = useState<AccountTabType>('banks');
  const [isBalanceExpanded, setIsBalanceExpanded] = useState(false);
  const [hideBalance, setHideBalance] = useState(false);
  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [showFilterSidebar, setShowFilterSidebar] = useState(false);
  const [filters, setFilters] = useState<TransactionFilters>(DEFAULT_TRANSACTION_FILTERS);
  const [refreshing, setRefreshing] = useState(false);

  // Get filtered transactions using the hook
  const {
    transactions,
    filteredAccounts,
    totalInflow,
    totalOutflow,
    totalBalance,
    isFiltered,
    filterCount,
  } = useFilteredTransactions({
    expenses,
    accounts: allAccounts,
    filters,
    tabFilter: activeTab,
  });

  // Count accounts by type
  const bankCount = useMemo(
    () =>
      allAccounts.filter(
        (a) => BANK_ACCOUNT_TYPES.includes(a.type) && a.isActive
      ).length,
    [allAccounts]
  );

  const creditCardCount = useMemo(
    () =>
      allAccounts.filter(
        (a) => CREDIT_CARD_ACCOUNT_TYPES.includes(a.type) && a.isActive
      ).length,
    [allAccounts]
  );

  // Handlers
  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    await new Promise((resolve) => setTimeout(resolve, 1000));
    setRefreshing(false);
  }, []);

  const handleTransactionPress = useCallback(
    (expense: Expense) => {
      navigation.navigate('ExpenseDetail', { expenseId: expense.id });
    },
    [navigation]
  );

  const handleDeleteTransaction = useCallback(
    (expense: Expense) => {
      deleteExpense(expense.id);
    },
    [deleteExpense]
  );

  const handleEditTransaction = useCallback(
    (expense: Expense) => {
      navigation.navigate('EditExpense', { expenseId: expense.id });
    },
    [navigation]
  );

  const handleAddExpense = useCallback(() => {
    navigation.navigate('AddExpense');
  }, [navigation]);

  const handleOpenFilters = useCallback(() => {
    setShowFilterSidebar(true);
  }, []);

  const handleAccountPress = useCallback(
    (account: Account) => {
      // Could navigate to account details or filter by account
      setFilters((prev) => ({
        ...prev,
        accountTypes: [account.type],
      }));
    },
    []
  );

  // List header component with all the summary sections
  const ListHeader = useMemo(
    () => (
      <View style={styles.headerContent}>
        {/* Balance Summary Card */}
        <BalanceSummaryCard
          variant={activeTab}
          totalAmount={Math.abs(totalBalance)}
          accounts={filteredAccounts}
          currencySymbol={currencySymbol}
          isExpanded={isBalanceExpanded}
          onToggleExpand={() => setIsBalanceExpanded(!isBalanceExpanded)}
          hideBalance={hideBalance}
          onToggleHideBalance={() => setHideBalance(!hideBalance)}
          onAccountPress={handleAccountPress}
        />

        {/* Flow Summary Cards */}
        <FlowSummaryCards
          inflow={totalInflow}
          outflow={totalOutflow}
          currencySymbol={currencySymbol}
          hideAmounts={hideBalance}
          onInflowPress={() => {
            // Could filter to show only income
          }}
          onOutflowPress={() => {
            // Could filter to show only expenses
          }}
        />
      </View>
    ),
    [
      activeTab,
      totalBalance,
      filteredAccounts,
      currencySymbol,
      isBalanceExpanded,
      hideBalance,
      totalInflow,
      totalOutflow,
      handleAccountPress,
    ]
  );

  return (
    <ScreenContainer>
      {/* Header */}
      <Header
        title="Expenses"
        showMenu
        rightActions={[
          {
            icon: IconFilter,
            onPress: handleOpenFilters,
            accessibilityLabel: 'Open filters',
            badge: filterCount > 0 ? filterCount : undefined,
          },
        ]}
      />

      {/* Tab Bar */}
      <AccountTabBar
        activeTab={activeTab}
        onTabChange={setActiveTab}
        bankCount={bankCount}
        creditCardCount={creditCardCount}
      />

      {/* Transaction List with Header */}
      <TransactionList
        transactions={transactions}
        accounts={accountsMap}
        currencySymbol={currencySymbol}
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        onTransactionPress={handleTransactionPress}
        onEditTransaction={handleEditTransaction}
        onDeleteTransaction={handleDeleteTransaction}
        enableSwipe
        refreshing={refreshing}
        onRefresh={handleRefresh}
        ListHeaderComponent={ListHeader}
        emptyTitle={isFiltered ? 'No matching transactions' : 'No transactions yet'}
        emptyDescription={
          isFiltered
            ? 'Try adjusting your filters to see more results'
            : 'Start tracking your expenses by adding your first transaction'
        }
        emptyAction={
          isFiltered
            ? {
                label: 'Clear Filters',
                onPress: () => setFilters(DEFAULT_TRANSACTION_FILTERS),
              }
            : {
                label: 'Add Expense',
                onPress: handleAddExpense,
              }
        }
      />

      {/* Floating Add Button */}
      <Pressable
        style={[styles.fab, { backgroundColor: colors.primary }]}
        onPress={handleAddExpense}
        accessibilityRole="button"
        accessibilityLabel="Add expense"
      >
        <IconPlus size={24} color="#FFFFFF" strokeWidth={2.5} />
      </Pressable>

      {/* Filter Sidebar */}
      <FilterSidebar
        visible={showFilterSidebar}
        onClose={() => setShowFilterSidebar(false)}
        filters={filters}
        onFiltersChange={setFilters}
        accounts={filteredAccounts}
        currencySymbol={currencySymbol}
        filterCount={filterCount}
      />
    </ScreenContainer>
  );
};

// =============================================================================
// STYLES
// =============================================================================

const styles = StyleSheet.create({
  headerContent: {
    paddingBottom: spacing[2],
  },
  fab: {
    position: 'absolute',
    right: spacing[4],
    bottom: spacing[4],
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
});

// =============================================================================
// DEFAULT EXPORT
// =============================================================================

export default ExpenseListScreen;
