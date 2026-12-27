/**
 * Expense Selectors for Elephinance.
 * Memoized selectors for accessing expense state.
 */

import type { Expense, ISODateString, BaseStoreState } from '../../../types';
import {
  useExpenseStore,
  type ExpenseState,
  type ExpenseActions,
} from './useExpenseStore';
import type { ExpenseFilters, ExpenseSortConfig, DailyTotal, MerchantTotal, CategorySpending, ExpenseStats } from './types';
import { isToday, isThisWeek, isThisMonth, daysAgo } from './types';

// ============================================================================
// Types
// ============================================================================

type ExpenseStoreState = ExpenseState & ExpenseActions & BaseStoreState;
type Selector<T> = (state: ExpenseStoreState) => T;

// ============================================================================
// Basic State Selectors
// ============================================================================

/**
 * Select all expenses record.
 */
export const selectExpenses: Selector<Record<string, Expense>> = (state) => state.expenses;

/**
 * Select expense IDs array.
 */
export const selectExpenseIds: Selector<readonly string[]> = (state) => state.expenseIds;

/**
 * Select loading state.
 */
export const selectExpenseIsLoading: Selector<boolean> = (state) => state.isLoading;

/**
 * Select current filters.
 */
export const selectFilters: Selector<ExpenseFilters> = (state) => state.filters;

/**
 * Select current sort configuration.
 */
export const selectSort: Selector<ExpenseSortConfig> = (state) => state.sort;

/**
 * Select selected expense ID.
 */
export const selectSelectedExpenseId: Selector<string | null> = (state) => state.selectedExpenseId;

/**
 * Select hydration status.
 */
export const selectExpenseHasHydrated: Selector<boolean> = (state) => state._hasHydrated;

// ============================================================================
// Computed Selectors
// ============================================================================

/**
 * Select all expenses as array (excluding deleted).
 */
export const selectAllExpenses: Selector<Expense[]> = (state) => {
  return state.expenseIds
    .map((id) => state.expenses[id])
    .filter((exp): exp is Expense => exp !== undefined && !exp.deletedAt);
};

/**
 * Select total expense count.
 */
export const selectExpenseCount: Selector<number> = (state) => {
  return state.expenseIds.filter((id) => {
    const exp = state.expenses[id];
    return exp && !exp.deletedAt;
  }).length;
};

/**
 * Select filtered expenses.
 */
export const selectFilteredExpenses: Selector<Expense[]> = (state) => {
  return state.getFilteredExpenses();
};

/**
 * Select selected expense.
 */
export const selectSelectedExpense: Selector<Expense | null> = (state) => {
  if (!state.selectedExpenseId) return null;
  const expense = state.expenses[state.selectedExpenseId];
  return expense && !expense.deletedAt ? expense : null;
};

/**
 * Create selector for expense by ID.
 */
export function selectExpenseById(id: string): Selector<Expense | undefined> {
  return (state) => {
    const expense = state.expenses[id];
    return expense && !expense.deletedAt ? expense : undefined;
  };
}

/**
 * Select recent expenses.
 */
export function selectRecentExpenses(limit: number): Selector<Expense[]> {
  return (state) => {
    return state.expenseIds
      .map((id) => state.expenses[id])
      .filter((exp): exp is Expense => exp !== undefined && !exp.deletedAt)
      .slice(0, limit);
  };
}

/**
 * Select expenses by account.
 */
export function selectExpensesByAccount(accountId: string): Selector<Expense[]> {
  return (state) => {
    return state.expenseIds
      .map((id) => state.expenses[id])
      .filter(
        (exp): exp is Expense =>
          exp !== undefined && !exp.deletedAt && exp.accountId === accountId
      );
  };
}

/**
 * Select expenses by category.
 */
export function selectExpensesByCategory(categoryId: string): Selector<Expense[]> {
  return (state) => {
    return state.expenseIds
      .map((id) => state.expenses[id])
      .filter(
        (exp): exp is Expense =>
          exp !== undefined && !exp.deletedAt && exp.category === categoryId
      );
  };
}

// ============================================================================
// Time-based Selectors
// ============================================================================

/**
 * Select today's expenses.
 */
export const selectTodayExpenses: Selector<Expense[]> = (state) => {
  return state.expenseIds
    .map((id) => state.expenses[id])
    .filter(
      (exp): exp is Expense =>
        exp !== undefined && !exp.deletedAt && isToday(exp.date)
    );
};

/**
 * Select this week's expenses.
 */
export const selectThisWeekExpenses: Selector<Expense[]> = (state) => {
  return state.expenseIds
    .map((id) => state.expenses[id])
    .filter(
      (exp): exp is Expense =>
        exp !== undefined && !exp.deletedAt && isThisWeek(exp.date)
    );
};

/**
 * Select this month's expenses.
 */
export const selectThisMonthExpenses: Selector<Expense[]> = (state) => {
  return state.expenseIds
    .map((id) => state.expenses[id])
    .filter(
      (exp): exp is Expense =>
        exp !== undefined && !exp.deletedAt && isThisMonth(exp.date)
    );
};

/**
 * Select expenses by date range.
 */
export function selectExpensesByDateRange(
  start: ISODateString,
  end: ISODateString
): Selector<Expense[]> {
  return (state) => {
    return state.expenseIds
      .map((id) => state.expenses[id])
      .filter(
        (exp): exp is Expense =>
          exp !== undefined &&
          !exp.deletedAt &&
          exp.date >= start &&
          exp.date <= end
      );
  };
}

// ============================================================================
// Total Selectors
// ============================================================================

/**
 * Select total amount for all expenses.
 */
export const selectTotalExpenseAmount: Selector<number> = (state) => {
  return state.expenseIds
    .map((id) => state.expenses[id])
    .filter((exp): exp is Expense => exp !== undefined && !exp.deletedAt)
    .reduce((sum, exp) => sum + exp.amount, 0);
};

/**
 * Select today's total.
 */
export const selectTodayTotal: Selector<number> = (state) => {
  return state.expenseIds
    .map((id) => state.expenses[id])
    .filter(
      (exp): exp is Expense =>
        exp !== undefined && !exp.deletedAt && isToday(exp.date)
    )
    .reduce((sum, exp) => sum + exp.amount, 0);
};

/**
 * Select this week's total.
 */
export const selectThisWeekTotal: Selector<number> = (state) => {
  return state.expenseIds
    .map((id) => state.expenses[id])
    .filter(
      (exp): exp is Expense =>
        exp !== undefined && !exp.deletedAt && isThisWeek(exp.date)
    )
    .reduce((sum, exp) => sum + exp.amount, 0);
};

/**
 * Select this month's total.
 */
export const selectThisMonthTotal: Selector<number> = (state) => {
  return state.expenseIds
    .map((id) => state.expenses[id])
    .filter(
      (exp): exp is Expense =>
        exp !== undefined && !exp.deletedAt && isThisMonth(exp.date)
    )
    .reduce((sum, exp) => sum + exp.amount, 0);
};

// ============================================================================
// Filter State Selectors
// ============================================================================

/**
 * Select whether any filters are active.
 */
export const selectHasActiveFilters: Selector<boolean> = (state) => {
  const filters = state.filters;
  return !!(
    filters.dateRange ||
    (filters.categories && filters.categories.length > 0) ||
    (filters.accounts && filters.accounts.length > 0) ||
    (filters.paymentMethods && filters.paymentMethods.length > 0) ||
    filters.minAmount !== undefined ||
    filters.maxAmount !== undefined ||
    (filters.tags && filters.tags.length > 0) ||
    filters.searchQuery ||
    (filters.sources && filters.sources.length > 0) ||
    filters.includeRecurring === false ||
    filters.groupId !== undefined ||
    filters.isShared !== undefined
  );
};

/**
 * Select active filter count.
 */
export const selectActiveFilterCount: Selector<number> = (state) => {
  const filters = state.filters;
  let count = 0;
  if (filters.dateRange) count++;
  if (filters.categories && filters.categories.length > 0) count++;
  if (filters.accounts && filters.accounts.length > 0) count++;
  if (filters.paymentMethods && filters.paymentMethods.length > 0) count++;
  if (filters.minAmount !== undefined || filters.maxAmount !== undefined) count++;
  if (filters.tags && filters.tags.length > 0) count++;
  if (filters.searchQuery) count++;
  if (filters.sources && filters.sources.length > 0) count++;
  if (filters.includeRecurring === false) count++;
  if (filters.groupId !== undefined) count++;
  if (filters.isShared !== undefined) count++;
  return count;
};

// ============================================================================
// Soft-Deleted Selectors
// ============================================================================

/**
 * Select soft-deleted expenses.
 */
export const selectDeletedExpenses: Selector<Expense[]> = (state) => {
  return state.expenseIds
    .map((id) => state.expenses[id])
    .filter((exp): exp is Expense => exp !== undefined && exp.deletedAt !== null);
};

/**
 * Select soft-deleted expense count.
 */
export const selectDeletedExpenseCount: Selector<number> = (state) => {
  return state.expenseIds.filter((id) => {
    const exp = state.expenses[id];
    return exp && exp.deletedAt !== null;
  }).length;
};

// ============================================================================
// Selector Hooks
// ============================================================================

/**
 * Hook to select all expenses.
 */
export function useSelectAllExpenses(): Expense[] {
  return useExpenseStore(selectAllExpenses);
}

/**
 * Hook to select expense count.
 */
export function useSelectExpenseCount(): number {
  return useExpenseStore(selectExpenseCount);
}

/**
 * Hook to select filtered expenses.
 */
export function useSelectFilteredExpenses(): Expense[] {
  return useExpenseStore(selectFilteredExpenses);
}

/**
 * Hook to select selected expense.
 */
export function useSelectSelectedExpense(): Expense | null {
  return useExpenseStore(selectSelectedExpense);
}

/**
 * Hook to select expense by ID.
 */
export function useSelectExpenseById(id: string): Expense | undefined {
  return useExpenseStore(selectExpenseById(id));
}

/**
 * Hook to select recent expenses.
 */
export function useSelectRecentExpenses(limit: number): Expense[] {
  return useExpenseStore(selectRecentExpenses(limit));
}

/**
 * Hook to select today's expenses.
 */
export function useSelectTodayExpenses(): Expense[] {
  return useExpenseStore(selectTodayExpenses);
}

/**
 * Hook to select this week's expenses.
 */
export function useSelectThisWeekExpenses(): Expense[] {
  return useExpenseStore(selectThisWeekExpenses);
}

/**
 * Hook to select this month's expenses.
 */
export function useSelectThisMonthExpenses(): Expense[] {
  return useExpenseStore(selectThisMonthExpenses);
}

/**
 * Hook to select today's total.
 */
export function useSelectTodayTotal(): number {
  return useExpenseStore(selectTodayTotal);
}

/**
 * Hook to select this week's total.
 */
export function useSelectThisWeekTotal(): number {
  return useExpenseStore(selectThisWeekTotal);
}

/**
 * Hook to select this month's total.
 */
export function useSelectThisMonthTotal(): number {
  return useExpenseStore(selectThisMonthTotal);
}

/**
 * Hook to check if filters are active.
 */
export function useSelectHasActiveFilters(): boolean {
  return useExpenseStore(selectHasActiveFilters);
}

/**
 * Hook to select filters.
 */
export function useSelectFilters(): ExpenseFilters {
  return useExpenseStore(selectFilters);
}

/**
 * Hook to select loading state.
 */
export function useSelectExpenseLoading(): boolean {
  return useExpenseStore(selectExpenseIsLoading);
}

/**
 * Hook to select hydration status.
 */
export function useSelectExpenseHydrated(): boolean {
  return useExpenseStore(selectExpenseHasHydrated);
}

/**
 * Hook to select expenses by account.
 */
export function useSelectExpensesByAccount(accountId: string): Expense[] {
  return useExpenseStore(selectExpensesByAccount(accountId));
}

/**
 * Hook to select expenses by category.
 */
export function useSelectExpensesByCategory(categoryId: string): Expense[] {
  return useExpenseStore(selectExpensesByCategory(categoryId));
}
