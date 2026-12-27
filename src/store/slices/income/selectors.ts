/**
 * Income Selectors for Elephinance.
 * Memoized selectors for accessing income state.
 */

import type { Income, ISODateString, BaseStoreState } from '../../../types';
import {
  useIncomeStore,
  type IncomeState,
  type IncomeActions,
} from './useIncomeStore';
import type { IncomeFilters, IncomeSortConfig, IncomeSummary, IncomeStats } from './types';
import { isThisMonth, isLastMonth, isThisYear } from './types';

// ============================================================================
// Types
// ============================================================================

type IncomeStoreState = IncomeState & IncomeActions & BaseStoreState;
type Selector<T> = (state: IncomeStoreState) => T;

// ============================================================================
// Basic State Selectors
// ============================================================================

/**
 * Select all incomes record.
 */
export const selectIncomes: Selector<Record<string, Income>> = (state) => state.incomes;

/**
 * Select income IDs array.
 */
export const selectIncomeIds: Selector<readonly string[]> = (state) => state.incomeIds;

/**
 * Select loading state.
 */
export const selectIncomeIsLoading: Selector<boolean> = (state) => state.isLoading;

/**
 * Select current filters.
 */
export const selectIncomeFilters: Selector<IncomeFilters> = (state) => state.filters;

/**
 * Select current sort configuration.
 */
export const selectIncomeSort: Selector<IncomeSortConfig> = (state) => state.sort;

/**
 * Select selected income ID.
 */
export const selectSelectedIncomeId: Selector<string | null> = (state) => state.selectedIncomeId;

/**
 * Select hydration status.
 */
export const selectIncomeHasHydrated: Selector<boolean> = (state) => state._hasHydrated;

// ============================================================================
// Computed Selectors
// ============================================================================

/**
 * Select all income entries as array.
 */
export const selectAllIncome: Selector<Income[]> = (state) => {
  return state.incomeIds
    .map((id) => state.incomes[id])
    .filter((inc): inc is Income => inc !== undefined);
};

/**
 * Select total income count.
 */
export const selectIncomeCount: Selector<number> = (state) => {
  return state.incomeIds.length;
};

/**
 * Select filtered income entries.
 */
export const selectFilteredIncome: Selector<Income[]> = (state) => {
  return state.getFilteredIncome();
};

/**
 * Select selected income.
 */
export const selectSelectedIncome: Selector<Income | null> = (state) => {
  if (!state.selectedIncomeId) return null;
  return state.incomes[state.selectedIncomeId] ?? null;
};

/**
 * Create selector for income by ID.
 */
export function selectIncomeById(id: string): Selector<Income | undefined> {
  return (state) => state.incomes[id];
}

/**
 * Select recent income entries.
 */
export function selectRecentIncome(limit: number): Selector<Income[]> {
  return (state) => {
    return state.incomeIds
      .map((id) => state.incomes[id])
      .filter((inc): inc is Income => inc !== undefined)
      .slice(0, limit);
  };
}

/**
 * Select income by account.
 */
export function selectIncomeByAccount(accountId: string): Selector<Income[]> {
  return (state) => {
    return state.incomeIds
      .map((id) => state.incomes[id])
      .filter(
        (inc): inc is Income =>
          inc !== undefined && inc.accountId === accountId
      );
  };
}

/**
 * Select income by category.
 */
export function selectIncomeByCategory(categoryId: string): Selector<Income[]> {
  return (state) => {
    return state.incomeIds
      .map((id) => state.incomes[id])
      .filter(
        (inc): inc is Income =>
          inc !== undefined && inc.categoryId === categoryId
      );
  };
}

/**
 * Select income by source.
 */
export function selectIncomeBySource(source: string): Selector<Income[]> {
  return (state) => {
    const normalizedSource = source.toLowerCase();
    return state.incomeIds
      .map((id) => state.incomes[id])
      .filter(
        (inc): inc is Income =>
          inc !== undefined && inc.source.toLowerCase().includes(normalizedSource)
      );
  };
}

// ============================================================================
// Time-based Selectors
// ============================================================================

/**
 * Select this month's income.
 */
export const selectThisMonthIncome: Selector<Income[]> = (state) => {
  return state.incomeIds
    .map((id) => state.incomes[id])
    .filter(
      (inc): inc is Income =>
        inc !== undefined && isThisMonth(inc.date)
    );
};

/**
 * Select last month's income.
 */
export const selectLastMonthIncome: Selector<Income[]> = (state) => {
  return state.incomeIds
    .map((id) => state.incomes[id])
    .filter(
      (inc): inc is Income =>
        inc !== undefined && isLastMonth(inc.date)
    );
};

/**
 * Select this year's income.
 */
export const selectThisYearIncome: Selector<Income[]> = (state) => {
  return state.incomeIds
    .map((id) => state.incomes[id])
    .filter(
      (inc): inc is Income =>
        inc !== undefined && isThisYear(inc.date)
    );
};

/**
 * Select recurring income.
 */
export const selectRecurringIncome: Selector<Income[]> = (state) => {
  return state.incomeIds
    .map((id) => state.incomes[id])
    .filter(
      (inc): inc is Income =>
        inc !== undefined && inc.isRecurring
    );
};

/**
 * Select income by date range.
 */
export function selectIncomeByDateRange(
  start: ISODateString,
  end: ISODateString
): Selector<Income[]> {
  return (state) => {
    return state.incomeIds
      .map((id) => state.incomes[id])
      .filter(
        (inc): inc is Income =>
          inc !== undefined &&
          inc.date >= start &&
          inc.date <= end
      );
  };
}

// ============================================================================
// Total Selectors
// ============================================================================

/**
 * Select total income amount.
 */
export const selectTotalIncomeAmount: Selector<number> = (state) => {
  return state.incomeIds
    .map((id) => state.incomes[id])
    .filter((inc): inc is Income => inc !== undefined)
    .reduce((sum, inc) => sum + inc.amount, 0);
};

/**
 * Select this month's total.
 */
export const selectThisMonthTotal: Selector<number> = (state) => {
  return state.incomeIds
    .map((id) => state.incomes[id])
    .filter(
      (inc): inc is Income =>
        inc !== undefined && isThisMonth(inc.date)
    )
    .reduce((sum, inc) => sum + inc.amount, 0);
};

/**
 * Select last month's total.
 */
export const selectLastMonthTotal: Selector<number> = (state) => {
  return state.incomeIds
    .map((id) => state.incomes[id])
    .filter(
      (inc): inc is Income =>
        inc !== undefined && isLastMonth(inc.date)
    )
    .reduce((sum, inc) => sum + inc.amount, 0);
};

/**
 * Select this year's total.
 */
export const selectThisYearTotal: Selector<number> = (state) => {
  return state.incomeIds
    .map((id) => state.incomes[id])
    .filter(
      (inc): inc is Income =>
        inc !== undefined && isThisYear(inc.date)
    )
    .reduce((sum, inc) => sum + inc.amount, 0);
};

/**
 * Select recurring income total.
 */
export const selectRecurringTotal: Selector<number> = (state) => {
  return state.incomeIds
    .map((id) => state.incomes[id])
    .filter(
      (inc): inc is Income =>
        inc !== undefined && inc.isRecurring
    )
    .reduce((sum, inc) => sum + inc.amount, 0);
};

// ============================================================================
// Filter State Selectors
// ============================================================================

/**
 * Select whether any filters are active.
 */
export const selectHasActiveIncomeFilters: Selector<boolean> = (state) => {
  const filters = state.filters;
  return !!(
    filters.dateRange ||
    (filters.sources && filters.sources.length > 0) ||
    (filters.categories && filters.categories.length > 0) ||
    (filters.accounts && filters.accounts.length > 0) ||
    filters.minAmount !== undefined ||
    filters.maxAmount !== undefined ||
    filters.recurringOnly ||
    filters.searchQuery
  );
};

/**
 * Select active filter count.
 */
export const selectActiveIncomeFilterCount: Selector<number> = (state) => {
  const filters = state.filters;
  let count = 0;
  if (filters.dateRange) count++;
  if (filters.sources && filters.sources.length > 0) count++;
  if (filters.categories && filters.categories.length > 0) count++;
  if (filters.accounts && filters.accounts.length > 0) count++;
  if (filters.minAmount !== undefined || filters.maxAmount !== undefined) count++;
  if (filters.recurringOnly) count++;
  if (filters.searchQuery) count++;
  return count;
};

// ============================================================================
// Summary Selectors
// ============================================================================

/**
 * Select income summary.
 */
export const selectIncomeSummary: Selector<IncomeSummary> = (state) => {
  return state.getIncomeSummary();
};

/**
 * Select income stats for current month.
 */
export const selectCurrentMonthStats: Selector<IncomeStats> = (state) => {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();
  const start = new Date(year, month, 1).toISOString().split('T')[0] as ISODateString;
  const end = new Date(year, month + 1, 0).toISOString().split('T')[0] as ISODateString;
  return state.getIncomeStats(start, end);
};

// ============================================================================
// Selector Hooks
// ============================================================================

/**
 * Hook to select all income.
 */
export function useSelectAllIncome(): Income[] {
  return useIncomeStore(selectAllIncome);
}

/**
 * Hook to select income count.
 */
export function useSelectIncomeCount(): number {
  return useIncomeStore(selectIncomeCount);
}

/**
 * Hook to select filtered income.
 */
export function useSelectFilteredIncome(): Income[] {
  return useIncomeStore(selectFilteredIncome);
}

/**
 * Hook to select selected income.
 */
export function useSelectSelectedIncome(): Income | null {
  return useIncomeStore(selectSelectedIncome);
}

/**
 * Hook to select income by ID.
 */
export function useSelectIncomeById(id: string): Income | undefined {
  return useIncomeStore(selectIncomeById(id));
}

/**
 * Hook to select recent income.
 */
export function useSelectRecentIncome(limit: number): Income[] {
  return useIncomeStore(selectRecentIncome(limit));
}

/**
 * Hook to select this month's income.
 */
export function useSelectThisMonthIncome(): Income[] {
  return useIncomeStore(selectThisMonthIncome);
}

/**
 * Hook to select last month's income.
 */
export function useSelectLastMonthIncome(): Income[] {
  return useIncomeStore(selectLastMonthIncome);
}

/**
 * Hook to select recurring income.
 */
export function useSelectRecurringIncome(): Income[] {
  return useIncomeStore(selectRecurringIncome);
}

/**
 * Hook to select total income amount.
 */
export function useSelectTotalIncomeAmount(): number {
  return useIncomeStore(selectTotalIncomeAmount);
}

/**
 * Hook to select this month's total.
 */
export function useSelectThisMonthIncomeTotal(): number {
  return useIncomeStore(selectThisMonthTotal);
}

/**
 * Hook to select last month's total.
 */
export function useSelectLastMonthIncomeTotal(): number {
  return useIncomeStore(selectLastMonthTotal);
}

/**
 * Hook to select this year's total.
 */
export function useSelectThisYearIncomeTotal(): number {
  return useIncomeStore(selectThisYearTotal);
}

/**
 * Hook to select recurring total.
 */
export function useSelectRecurringTotal(): number {
  return useIncomeStore(selectRecurringTotal);
}

/**
 * Hook to check if filters are active.
 */
export function useSelectHasActiveIncomeFilters(): boolean {
  return useIncomeStore(selectHasActiveIncomeFilters);
}

/**
 * Hook to select income filters.
 */
export function useSelectIncomeFilters(): IncomeFilters {
  return useIncomeStore(selectIncomeFilters);
}

/**
 * Hook to select loading state.
 */
export function useSelectIncomeLoading(): boolean {
  return useIncomeStore(selectIncomeIsLoading);
}

/**
 * Hook to select hydration status.
 */
export function useSelectIncomeHydrated(): boolean {
  return useIncomeStore(selectIncomeHasHydrated);
}

/**
 * Hook to select income by account.
 */
export function useSelectIncomeByAccount(accountId: string): Income[] {
  return useIncomeStore(selectIncomeByAccount(accountId));
}

/**
 * Hook to select income by category.
 */
export function useSelectIncomeByCategory(categoryId: string): Income[] {
  return useIncomeStore(selectIncomeByCategory(categoryId));
}

/**
 * Hook to select income summary.
 */
export function useSelectIncomeSummary(): IncomeSummary {
  return useIncomeStore(selectIncomeSummary);
}
