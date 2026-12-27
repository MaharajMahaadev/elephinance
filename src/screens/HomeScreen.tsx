/**
 * HomeScreen
 * Main dashboard screen with balance, transactions, and quick actions
 */

import React, { useMemo, useCallback } from 'react';
import {
  View,
  ScrollView,
  StyleSheet,
  RefreshControl,
  StatusBar,
  Pressable,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, DrawerActions } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { IconBell, IconMenu2 } from '@tabler/icons-react-native';

// Theme
import { useThemeContext, useThemeColors } from '../theme';
import { spacing } from '../theme/tokens';

// Components
import { Text } from '../components/ui/Text';

// Utils
import { getCategoryName } from '../utils/categoryIcons';
import {
  BalanceCard,
  QuickActionGrid,
  BudgetOverviewCard,
  RecentTransactionsList,
  UpcomingCard,
  DEFAULT_QUICK_ACTIONS,
  type Transaction,
  type UpcomingItem,
} from '../components/dashboard';

// Stores
import { useExpenseStore } from '../store/slices/expenses';
import { useAccountStore } from '../store/slices/accounts';
import { useIncomeStore } from '../store/slices/income';
import { useSubscriptionStore } from '../store/slices/subscriptions';
import { useSettingsStore } from '../store/slices/settings';

// Navigation types
import type { RootStackParamList, BottomTabParamList } from '../navigation/types';

// =============================================================================
// TYPES
// =============================================================================

type HomeScreenNavigationProp = NativeStackNavigationProp<RootStackParamList>;

// =============================================================================
// COMPONENT
// =============================================================================

export default function HomeScreen() {
  console.log('[HomeScreen] Start render');
  const navigation = useNavigation<HomeScreenNavigationProp>();
  const { isDark: isDarkMode } = useThemeContext();
  const colors = useThemeColors();

  // Store data
  const { currencySymbol } = useSettingsStore();
  const { getTotalBalance, getActiveAccounts } = useAccountStore();
  const {
    getThisMonthExpenses,
    getRecentExpenses,
    getMonthlyTotal: getExpenseMonthlyTotal,
  } = useExpenseStore();
  const { getIncomeSummary, getMonthlyTotal: getIncomeMonthlyTotal } = useIncomeStore();
  const { getUpcomingRenewals, getActiveSubscriptions } = useSubscriptionStore();

  // Refresh state
  const [refreshing, setRefreshing] = React.useState(false);

  // Debug: log when component mounts
  React.useEffect(() => {
    console.log('[HomeScreen] Mounted');
    return () => console.log('[HomeScreen] Unmounted');
  }, []);

  // ==========================================================================
  // COMPUTED VALUES (wired to stores)
  // ==========================================================================

  // Total balance from accounts
  const totalBalance = useMemo(() => getTotalBalance(), [getTotalBalance]);

  // This month's income and expenses
  const thisMonthData = useMemo(() => {
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth();

    const expenses = getExpenseMonthlyTotal(year, month + 1); // Store uses 1-12
    const income = getIncomeMonthlyTotal(year, month);

    return { income, expenses };
  }, [getExpenseMonthlyTotal, getIncomeMonthlyTotal]);

  // Recent transactions (convert from expense format to transaction format)
  const recentTransactions: Transaction[] = useMemo(() => {
    const expenses = getRecentExpenses(5);
    return expenses.map((expense) => ({
      id: expense.id,
      merchant: expense.merchant,
      amount: expense.amount,
      category: expense.category,
      categoryName: getCategoryName(expense.category),
      date: expense.date,
      paymentMethod: formatPaymentMethod(expense.paymentMethod),
      type: 'expense' as const,
    }));
  }, [getRecentExpenses]);

  // Upcoming subscriptions/bills
  const upcomingItems: UpcomingItem[] = useMemo(() => {
    const renewals = getUpcomingRenewals(7);
    return renewals.map((renewal) => ({
      id: renewal.subscriptionId,
      name: renewal.name,
      amount: renewal.amount,
      dueDate: renewal.renewalDate,
      type: 'subscription' as const,
      category: 'entertainment',
    }));
  }, [getUpcomingRenewals]);

  // Budget data (placeholder - would come from budget store)
  const budgetData = useMemo(() => {
    // TODO: Wire to actual budget store when implemented
    const monthlyBudget = 50000; // Placeholder
    const spent = thisMonthData.expenses;
    return { spent, budget: monthlyBudget, hasBudget: false };
  }, [thisMonthData.expenses]);

  // ==========================================================================
  // HANDLERS
  // ==========================================================================

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    // Simulate refresh - in real app would sync/reload stores
    await new Promise((resolve) => setTimeout(resolve, 1000));
    setRefreshing(false);
  }, []);

  const handleQuickAction = useCallback(
    (actionId: string) => {
      switch (actionId) {
        case 'add_expense':
          navigation.navigate('AddExpense', {});
          break;
        case 'add_income':
          navigation.navigate('AddIncome');
          break;
        case 'transfer':
          // TODO: Navigate to transfer screen
          break;
        case 'analytics':
          // TODO: Navigate to analytics
          break;
      }
    },
    [navigation]
  );

  const handleTransactionPress = useCallback(
    (transactionId: string) => {
      navigation.navigate('ExpenseDetail', { expenseId: transactionId });
    },
    [navigation]
  );

  const handleSeeAllTransactions = useCallback(() => {
    // Navigate to Expenses tab
    navigation.navigate('Main', {
      screen: 'Expenses',
      params: { initialFilter: 'all' },
    });
  }, [navigation]);

  const handleUpcomingItemPress = useCallback(
    (itemId: string, itemType: 'subscription' | 'bill') => {
      if (itemType === 'subscription') {
        navigation.navigate('SubscriptionDetail', { subscriptionId: itemId });
      }
    },
    [navigation]
  );

  const handleSeeAllUpcoming = useCallback(() => {
    navigation.navigate('Main', { screen: 'Subscriptions' });
  }, [navigation]);

  const handleBalancePress = useCallback(() => {
    // TODO: Navigate to accounts overview
  }, []);

  const handleBudgetPress = useCallback(() => {
    // TODO: Navigate to budget detail
  }, []);

  const handleSetBudget = useCallback(() => {
    // TODO: Navigate to budget creation
  }, []);

  // ==========================================================================
  // RENDER
  // ==========================================================================

  console.log('[HomeScreen] Rendering JSX');
  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: colors.background }]}
      edges={['top']}
    >
      <StatusBar
        barStyle={isDarkMode ? 'light-content' : 'dark-content'}
        backgroundColor={colors.background}
      />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={colors.primary}
            colors={[colors.primary]}
          />
        }
      >
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerLeftWithMenu}>
            <Pressable
              style={[styles.menuButton, { backgroundColor: colors.backgroundSecondary }]}
              onPress={() => navigation.dispatch(DrawerActions.openDrawer())}
              accessibilityLabel="Open menu"
            >
              <IconMenu2 size={20} color={colors.text} strokeWidth={1.5} />
            </Pressable>
            <View style={styles.headerTitle}>
              <Text variant="h2" weight="bold">
                Elephinance
              </Text>
              <Text variant="bodySmall" color="muted">
                Your money never forgets
              </Text>
            </View>
          </View>
          <View style={styles.headerRight}>
            <Pressable
              style={[styles.headerButton, { backgroundColor: colors.backgroundSecondary }]}
              onPress={() => {/* TODO: Notifications */}}
            >
              <IconBell size={20} color={colors.text} strokeWidth={1.5} />
            </Pressable>
          </View>
        </View>

        {/* Balance Card */}
        <View style={styles.section}>
          <BalanceCard
            totalBalance={totalBalance}
            currencySymbol={currencySymbol}
            income={thisMonthData.income}
            expenses={thisMonthData.expenses}
            periodLabel="This Month"
            onPress={handleBalancePress}
          />
        </View>

        {/* Quick Actions */}
        <View style={styles.section}>
          <Text variant="body" weight="semiBold" style={styles.sectionTitle}>
            Quick Actions
          </Text>
          <QuickActionGrid
            actions={DEFAULT_QUICK_ACTIONS}
            onActionPress={handleQuickAction}
            columns={4}
          />
        </View>

        {/* Budget Overview */}
        <View style={styles.section}>
          <BudgetOverviewCard
            spent={budgetData.spent}
            budget={budgetData.budget}
            currencySymbol={currencySymbol}
            periodLabel="This Month"
            onPress={handleBudgetPress}
            noBudget={!budgetData.hasBudget}
            onSetBudget={handleSetBudget}
          />
        </View>

        {/* Recent Transactions */}
        <View style={styles.section}>
          <RecentTransactionsList
            transactions={recentTransactions}
            currencySymbol={currencySymbol}
            limit={5}
            onTransactionPress={handleTransactionPress}
            onSeeAllPress={handleSeeAllTransactions}
            headerTitle="Recent Transactions"
          />
        </View>

        {/* Upcoming */}
        {upcomingItems.length > 0 && (
          <View style={styles.section}>
            <UpcomingCard
              items={upcomingItems}
              currencySymbol={currencySymbol}
              limit={3}
              onItemPress={handleUpcomingItemPress}
              onSeeAllPress={handleSeeAllUpcoming}
              title="Upcoming"
            />
          </View>
        )}

        {/* Bottom Spacing */}
        <View style={styles.bottomSpacer} />
      </ScrollView>
    </SafeAreaView>
  );
}

// =============================================================================
// HELPERS
// =============================================================================

/**
 * Format payment method for display
 */
function formatPaymentMethod(method: string): string {
  const methods: Record<string, string> = {
    cash: 'Cash',
    upi: 'UPI',
    card: 'Card',
    credit_card: 'Credit Card',
    debit_card: 'Debit Card',
    bank_transfer: 'Bank Transfer',
    wallet: 'Wallet',
    netbanking: 'Net Banking',
  };
  return methods[method.toLowerCase()] || method;
}

// =============================================================================
// STYLES
// =============================================================================

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: spacing[4],
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingTop: spacing[2],
    paddingBottom: spacing[4],
  },
  headerLeftWithMenu: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  menuButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing[3],
  },
  headerTitle: {
    flex: 1,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  section: {
    marginBottom: spacing[5],
  },
  sectionTitle: {
    marginBottom: spacing[3],
  },
  bottomSpacer: {
    height: spacing[8],
  },
});
