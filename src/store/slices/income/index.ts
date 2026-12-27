/**
 * Income Store Module.
 * Central export point for income functionality.
 */

// Types
export type {
  IncomeFilters,
  CreateIncomeDTO,
  UpdateIncomeDTO,
  IncomeWithMeta,
  SourceTotal,
  IncomeCategoryTotal,
  MonthlyIncomeTotal,
  IncomeStats,
  IncomeSummary,
  IncomeSortField,
  IncomeSortConfig,
} from './types';

export {
  DEFAULT_INCOME_FILTERS,
  DEFAULT_INCOME_SORT,
  generateIncomeId,
  calculateDaysUntilNext,
  formatIncomeAmount,
  normalizeSource,
  validateIncomeData,
} from './types';

// Store
export {
  useIncomeStore,
  type IncomeState,
  type IncomeActions,
  type IncomeStore,
} from './useIncomeStore';

// Selectors
export {
  // Basic selectors
  selectIncomes,
  selectIncomeIds,
  selectIncomeIsLoading,
  selectIncomeFilters,
  selectIncomeSort,
  selectSelectedIncomeId,
  selectIncomeHasHydrated,
  // Computed selectors
  selectAllIncome,
  selectIncomeCount,
  selectFilteredIncome,
  selectSelectedIncome,
  selectIncomeById,
  selectRecentIncome,
  selectIncomeByAccount,
  selectIncomeByCategory,
  selectIncomeBySource,
  // Time-based selectors
  selectThisMonthIncome,
  selectLastMonthIncome,
  selectThisYearIncome,
  selectRecurringIncome,
  selectIncomeByDateRange,
  // Total selectors
  selectTotalIncomeAmount,
  selectThisMonthTotal as selectThisMonthIncomeTotal,
  selectLastMonthTotal as selectLastMonthIncomeTotal,
  selectThisYearTotal as selectThisYearIncomeTotal,
  selectRecurringTotal,
  // Filter state selectors
  selectHasActiveIncomeFilters,
  selectActiveIncomeFilterCount,
  // Summary selectors
  selectIncomeSummary,
  selectCurrentMonthStats,
  // Hooks
  useSelectAllIncome,
  useSelectIncomeCount,
  useSelectFilteredIncome,
  useSelectSelectedIncome,
  useSelectIncomeById,
  useSelectRecentIncome,
  useSelectThisMonthIncome,
  useSelectLastMonthIncome,
  useSelectRecurringIncome,
  useSelectTotalIncomeAmount,
  useSelectThisMonthIncomeTotal,
  useSelectLastMonthIncomeTotal,
  useSelectThisYearIncomeTotal,
  useSelectRecurringTotal,
  useSelectHasActiveIncomeFilters,
  useSelectIncomeFilters,
  useSelectIncomeLoading,
  useSelectIncomeHydrated,
  useSelectIncomeByAccount,
  useSelectIncomeByCategory,
  useSelectIncomeSummary,
} from './selectors';
