/**
 * Expense Store Module.
 * Central export point for expense functionality.
 */

// Types
export type {
  ExpenseFilters,
  CreateExpenseDTO,
  UpdateExpenseDTO,
  ExpenseWithMeta,
  DailyTotal,
  MerchantTotal,
  CategorySpending,
  MonthlySummary,
  ExpenseStats,
  ExpenseSortField,
  SortDirection,
  ExpenseSortConfig,
} from './types';

export {
  DEFAULT_EXPENSE_FILTERS,
  DEFAULT_EXPENSE_SORT,
  normalizeMerchant,
  generateExpenseId,
  getCurrentTime,
  getTodayDate,
  isToday,
  isThisWeek,
  isThisMonth,
  daysAgo,
  getStartOfMonth,
  getEndOfMonth,
} from './types';

// Store
export {
  useExpenseStore,
  type ExpenseState,
  type ExpenseActions,
  type ExpenseStore,
} from './useExpenseStore';

// Selectors
export {
  // Basic selectors
  selectExpenses,
  selectExpenseIds,
  selectExpenseIsLoading,
  selectFilters,
  selectSort,
  selectSelectedExpenseId,
  selectExpenseHasHydrated,
  // Computed selectors
  selectAllExpenses,
  selectExpenseCount,
  selectFilteredExpenses,
  selectSelectedExpense,
  selectExpenseById,
  selectRecentExpenses,
  selectExpensesByAccount,
  selectExpensesByCategory,
  // Time-based selectors
  selectTodayExpenses,
  selectThisWeekExpenses,
  selectThisMonthExpenses,
  selectExpensesByDateRange,
  // Total selectors
  selectTotalExpenseAmount,
  selectTodayTotal,
  selectThisWeekTotal,
  selectThisMonthTotal,
  // Filter state selectors
  selectHasActiveFilters,
  selectActiveFilterCount,
  // Soft-deleted selectors
  selectDeletedExpenses,
  selectDeletedExpenseCount,
  // Hooks
  useSelectAllExpenses,
  useSelectExpenseCount,
  useSelectFilteredExpenses,
  useSelectSelectedExpense,
  useSelectExpenseById,
  useSelectRecentExpenses,
  useSelectTodayExpenses,
  useSelectThisWeekExpenses,
  useSelectThisMonthExpenses,
  useSelectTodayTotal,
  useSelectThisWeekTotal,
  useSelectThisMonthTotal,
  useSelectHasActiveFilters,
  useSelectFilters,
  useSelectExpenseLoading,
  useSelectExpenseHydrated,
  useSelectExpensesByAccount,
  useSelectExpensesByCategory,
} from './selectors';
