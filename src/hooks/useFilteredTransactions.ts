/**
 * useFilteredTransactions Hook
 * Encapsulates transaction filtering logic with computed totals
 */

import { useMemo } from 'react';
import type { Expense, Account, AccountType, PaymentMethod } from '../types';
import type { AccountTabType } from '../components/expense/AccountTabBar';

// =============================================================================
// TYPES
// =============================================================================

export interface TransactionFilters {
  /** Search query for merchant, notes, category */
  searchQuery: string;
  /** Date range filter */
  dateRange: {
    start: string | null;
    end: string | null;
  };
  /** Time range filter (optional) */
  timeRange?: {
    start: string;
    end: string;
  };
  /** Account type filter (for multi-select) */
  accountTypes: AccountType[];
  /** Category IDs to include */
  categories: string[];
  /** Payment methods to include */
  paymentMethods: PaymentMethod[];
  /** Amount range filter */
  amountRange: {
    min: number | null;
    max: number | null;
  };
  /** Tags to include */
  tags: string[];
}

export interface UseFilteredTransactionsOptions {
  /** All expenses from store */
  expenses: Expense[];
  /** All accounts from store */
  accounts: Account[];
  /** Current filters to apply */
  filters: TransactionFilters;
  /** Which tab is active (banks or credit_cards) */
  tabFilter: AccountTabType;
}

export interface UseFilteredTransactionsResult {
  /** Filtered transactions */
  transactions: Expense[];
  /** Filtered accounts based on tab */
  filteredAccounts: Account[];
  /** Total inflow (income) for the period */
  totalInflow: number;
  /** Total outflow (expenses) for the period */
  totalOutflow: number;
  /** Total balance across filtered accounts */
  totalBalance: number;
  /** Whether any filters are active */
  isFiltered: boolean;
  /** Number of active filters */
  filterCount: number;
  /** Account IDs included in current filter */
  accountIds: string[];
}

// =============================================================================
// DEFAULT FILTERS
// =============================================================================

export const DEFAULT_TRANSACTION_FILTERS: TransactionFilters = {
  searchQuery: '',
  dateRange: {
    start: null,
    end: null,
  },
  accountTypes: [],
  categories: [],
  paymentMethods: [],
  amountRange: {
    min: null,
    max: null,
  },
  tags: [],
};

// =============================================================================
// ACCOUNT TYPE MAPPING
// =============================================================================

const BANK_ACCOUNT_TYPES: readonly AccountType[] = [
  'savings',
  'current',
  'cash',
  'wallet',
] as const;

const CREDIT_CARD_ACCOUNT_TYPES: readonly AccountType[] = [
  'credit_card',
] as const;

// =============================================================================
// HELPER FUNCTIONS
// =============================================================================

/**
 * Get account types for a given tab
 */
const getAccountTypesForTab = (tab: AccountTabType): readonly AccountType[] => {
  return tab === 'credit_cards' ? CREDIT_CARD_ACCOUNT_TYPES : BANK_ACCOUNT_TYPES;
};

/**
 * Filter accounts by tab
 */
const filterAccountsByTab = (
  accounts: Account[],
  tab: AccountTabType
): Account[] => {
  const types = getAccountTypesForTab(tab);
  return accounts.filter(
    (account) => types.includes(account.type) && account.isActive
  );
};

/**
 * Check if a string matches search query
 */
const matchesSearch = (
  value: string | null | undefined,
  query: string
): boolean => {
  if (!value || !query) return true;
  return value.toLowerCase().includes(query.toLowerCase());
};

/**
 * Count active filters
 */
const countActiveFilters = (filters: TransactionFilters): number => {
  let count = 0;

  if (filters.searchQuery) count++;
  if (filters.dateRange.start || filters.dateRange.end) count++;
  if (filters.categories.length > 0) count++;
  if (filters.paymentMethods.length > 0) count++;
  if (filters.accountTypes.length > 0) count++;
  if (filters.amountRange.min !== null || filters.amountRange.max !== null) count++;
  if (filters.tags.length > 0) count++;

  return count;
};

// =============================================================================
// MAIN HOOK
// =============================================================================

export const useFilteredTransactions = ({
  expenses,
  accounts,
  filters,
  tabFilter,
}: UseFilteredTransactionsOptions): UseFilteredTransactionsResult => {
  // Filter accounts based on tab
  const filteredAccounts = useMemo(
    () => filterAccountsByTab(accounts, tabFilter),
    [accounts, tabFilter]
  );

  // Get account IDs for current tab
  const accountIds = useMemo(
    () => filteredAccounts.map((a) => a.id),
    [filteredAccounts]
  );

  // Calculate total balance for filtered accounts
  const totalBalance = useMemo(
    () => filteredAccounts.reduce((sum, account) => sum + account.balance, 0),
    [filteredAccounts]
  );

  // Filter transactions
  const transactions = useMemo(() => {
    let filtered = [...expenses];

    // Filter by account IDs (based on tab)
    filtered = filtered.filter((expense) => accountIds.includes(expense.accountId));

    // Filter by additional account types (if specified)
    if (filters.accountTypes.length > 0) {
      const accountTypeIds = accounts
        .filter((a) => filters.accountTypes.includes(a.type))
        .map((a) => a.id);
      filtered = filtered.filter((expense) =>
        accountTypeIds.includes(expense.accountId)
      );
    }

    // Filter by date range
    if (filters.dateRange.start) {
      filtered = filtered.filter((expense) => expense.date >= filters.dateRange.start!);
    }
    if (filters.dateRange.end) {
      filtered = filtered.filter((expense) => expense.date <= filters.dateRange.end!);
    }

    // Filter by time range
    if (filters.timeRange?.start) {
      filtered = filtered.filter(
        (expense) => expense.time && expense.time >= filters.timeRange!.start
      );
    }
    if (filters.timeRange?.end) {
      filtered = filtered.filter(
        (expense) => expense.time && expense.time <= filters.timeRange!.end
      );
    }

    // Filter by categories
    if (filters.categories.length > 0) {
      filtered = filtered.filter((expense) =>
        filters.categories.includes(expense.category)
      );
    }

    // Filter by payment methods
    if (filters.paymentMethods.length > 0) {
      filtered = filtered.filter(
        (expense) =>
          expense.paymentMethod &&
          filters.paymentMethods.includes(expense.paymentMethod)
      );
    }

    // Filter by amount range
    if (filters.amountRange.min !== null) {
      filtered = filtered.filter((expense) => expense.amount >= filters.amountRange.min!);
    }
    if (filters.amountRange.max !== null) {
      filtered = filtered.filter((expense) => expense.amount <= filters.amountRange.max!);
    }

    // Filter by search query
    if (filters.searchQuery) {
      const query = filters.searchQuery.toLowerCase();
      filtered = filtered.filter(
        (expense) =>
          matchesSearch(expense.merchant, query) ||
          matchesSearch(expense.category, query) ||
          matchesSearch(expense.notes, query)
      );
    }

    // Filter by tags
    if (filters.tags.length > 0) {
      filtered = filtered.filter(
        (expense) =>
          expense.tags && expense.tags.some((tag) => filters.tags.includes(tag))
      );
    }

    // Sort by date (newest first), then by time
    filtered.sort((a, b) => {
      const dateCompare = new Date(b.date).getTime() - new Date(a.date).getTime();
      if (dateCompare !== 0) return dateCompare;
      if (a.time && b.time) {
        return b.time.localeCompare(a.time);
      }
      return 0;
    });

    return filtered;
  }, [expenses, accounts, accountIds, filters]);

  // Calculate totals
  const totals = useMemo(() => {
    const outflow = transactions.reduce((sum, t) => sum + t.amount, 0);
    // Note: Inflow would come from Income store, for now we return 0
    // This can be extended when income is integrated
    const inflow = 0;

    return { inflow, outflow };
  }, [transactions]);

  // Check if filtered
  const filterCount = useMemo(() => countActiveFilters(filters), [filters]);
  const isFiltered = filterCount > 0;

  return {
    transactions,
    filteredAccounts,
    totalInflow: totals.inflow,
    totalOutflow: totals.outflow,
    totalBalance,
    isFiltered,
    filterCount,
    accountIds,
  };
};

// =============================================================================
// DEFAULT EXPORT
// =============================================================================

export default useFilteredTransactions;
