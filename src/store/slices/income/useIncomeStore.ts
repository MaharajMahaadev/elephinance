/**
 * Income Store for Elephinance.
 * Manages income entries with filtering, analytics, and cross-store sync.
 */

import type {
  Income,
  Currency,
  ISODateString,
  Timestamp,
  StoreSubscription,
  CurrencyChangedPayload,
} from '../../../types';
import { DEFAULT_SETTINGS } from '../../../types';
import { createAppStore, createPersistConfig } from '../../core/createStore';
import { STORE_KEYS } from '../../storage/storageKeys';
import type {
  IncomeFilters,
  CreateIncomeDTO,
  UpdateIncomeDTO,
  IncomeSortConfig,
  SourceTotal,
  IncomeCategoryTotal,
  MonthlyIncomeTotal,
  IncomeStats,
  IncomeSummary,
} from './types';
import {
  DEFAULT_INCOME_FILTERS,
  DEFAULT_INCOME_SORT,
  generateIncomeId,
  normalizeSource,
  isThisMonth,
  isLastMonth,
  isThisYear,
  getStartOfMonth,
  getEndOfMonth,
} from './types';

// ============================================================================
// Types
// ============================================================================

/**
 * Income store state.
 */
export interface IncomeState {
  /** All income entries indexed by ID */
  readonly incomes: Record<string, Income>;
  /** Ordered list of income IDs */
  readonly incomeIds: readonly string[];
  /** Whether income data is being loaded */
  readonly isLoading: boolean;
  /** Current filters */
  readonly filters: IncomeFilters;
  /** Current sort configuration */
  readonly sort: IncomeSortConfig;
  /** Selected income ID */
  readonly selectedIncomeId: string | null;
  /** Last modified timestamp */
  readonly lastModified: Timestamp | null;
}

/**
 * Income store actions.
 */
export interface IncomeActions {
  // CRUD Operations
  /**
   * Add a new income entry.
   * @param data - Income data
   * @returns The new income ID
   */
  addIncome: (data: CreateIncomeDTO) => string;

  /**
   * Update an existing income entry.
   * @param id - Income ID
   * @param data - Updated data
   */
  updateIncome: (id: string, data: UpdateIncomeDTO) => void;

  /**
   * Delete an income entry.
   * @param id - Income ID
   */
  deleteIncome: (id: string) => void;

  /**
   * Add multiple income entries at once.
   * @param incomes - Array of income data
   * @returns Array of new income IDs
   */
  addIncomes: (incomes: CreateIncomeDTO[]) => string[];

  /**
   * Delete multiple income entries.
   * @param ids - Array of income IDs
   */
  deleteIncomes: (ids: string[]) => void;

  // Selection & Filtering
  /**
   * Select an income entry.
   * @param id - Income ID or null to clear
   */
  selectIncome: (id: string | null) => void;

  /**
   * Set income filters.
   * @param filters - Partial filters to merge
   */
  setFilters: (filters: Partial<IncomeFilters>) => void;

  /**
   * Clear all filters.
   */
  clearFilters: () => void;

  /**
   * Set sort configuration.
   * @param sort - Sort config
   */
  setSort: (sort: IncomeSortConfig) => void;

  // Getters
  /**
   * Get income by ID.
   * @param id - Income ID
   * @returns Income or undefined
   */
  getIncomeById: (id: string) => Income | undefined;

  /**
   * Get all income entries.
   * @returns Array of income entries
   */
  getAllIncome: () => Income[];

  /**
   * Get filtered income entries.
   * @returns Array of filtered income entries
   */
  getFilteredIncome: () => Income[];

  /**
   * Get income by date range.
   * @param start - Start date
   * @param end - End date
   * @returns Array of income entries
   */
  getIncomeByDateRange: (start: ISODateString, end: ISODateString) => Income[];

  /**
   * Get income by category.
   * @param categoryId - Category ID
   * @returns Array of income entries
   */
  getIncomeByCategory: (categoryId: string) => Income[];

  /**
   * Get income by account.
   * @param accountId - Account ID
   * @returns Array of income entries
   */
  getIncomeByAccount: (accountId: string) => Income[];

  /**
   * Get income by source.
   * @param source - Source name
   * @returns Array of income entries
   */
  getIncomeBySource: (source: string) => Income[];

  /**
   * Get recurring income entries.
   * @returns Array of recurring income entries
   */
  getRecurringIncome: () => Income[];

  /**
   * Get this month's income entries.
   * @returns Array of income entries
   */
  getThisMonthIncome: () => Income[];

  /**
   * Get recent income entries.
   * @param limit - Maximum entries
   * @returns Array of income entries
   */
  getRecentIncome: (limit: number) => Income[];

  // Analytics
  /**
   * Get total income by category.
   * @param categoryId - Category ID
   * @param start - Optional start date
   * @param end - Optional end date
   * @returns Total amount
   */
  getTotalByCategory: (categoryId: string, start?: ISODateString, end?: ISODateString) => number;

  /**
   * Get monthly total.
   * @param year - Year
   * @param month - Month (0-11)
   * @returns Total amount
   */
  getMonthlyTotal: (year: number, month: number) => number;

  /**
   * Get income by source totals.
   * @param start - Optional start date
   * @param end - Optional end date
   * @returns Array of source totals
   */
  getSourceTotals: (start?: ISODateString, end?: ISODateString) => SourceTotal[];

  /**
   * Get income by category totals.
   * @param start - Optional start date
   * @param end - Optional end date
   * @returns Array of category totals
   */
  getCategoryTotals: (start?: ISODateString, end?: ISODateString) => IncomeCategoryTotal[];

  /**
   * Get monthly income totals for a year.
   * @param year - Year
   * @returns Array of monthly totals
   */
  getMonthlyTotals: (year: number) => MonthlyIncomeTotal[];

  /**
   * Get income statistics.
   * @param start - Optional start date
   * @param end - Optional end date
   * @returns Income stats
   */
  getIncomeStats: (start?: ISODateString, end?: ISODateString) => IncomeStats;

  /**
   * Get income summary for dashboard.
   * @returns Income summary
   */
  getIncomeSummary: () => IncomeSummary;

  // State
  /**
   * Set loading state.
   */
  setLoading: (isLoading: boolean) => void;

  /**
   * Reset store to initial state.
   */
  reset: () => void;
}

/**
 * Initial state.
 */
const initialState: IncomeState = {
  incomes: {},
  incomeIds: [],
  isLoading: false,
  filters: DEFAULT_INCOME_FILTERS,
  sort: DEFAULT_INCOME_SORT,
  selectedIncomeId: null,
  lastModified: null,
};

// ============================================================================
// Store Subscriptions
// ============================================================================

const subscriptions: readonly StoreSubscription[] = [
  // Handle currency changes - clear selection
  {
    event: 'CURRENCY_CHANGED',
    handler: (_payload, _get, set) => {
      set({ selectedIncomeId: null });
    },
  },
];

// ============================================================================
// Helper Functions
// ============================================================================

/**
 * Sort income entries based on config.
 */
function sortIncome(incomes: Income[], sort: IncomeSortConfig): Income[] {
  return [...incomes].sort((a, b) => {
    let comparison = 0;

    switch (sort.field) {
      case 'date':
        comparison = a.date.localeCompare(b.date);
        break;
      case 'amount':
        comparison = a.amount - b.amount;
        break;
      case 'source':
        comparison = a.source.localeCompare(b.source);
        break;
      case 'createdAt':
        comparison = a.createdAt.localeCompare(b.createdAt);
        break;
      default:
        comparison = 0;
    }

    return sort.direction === 'desc' ? -comparison : comparison;
  });
}

/**
 * Apply filters to income entries.
 */
function applyFilters(incomes: Income[], filters: IncomeFilters): Income[] {
  return incomes.filter((income) => {
    // Date range filter
    if (filters.dateRange) {
      if (income.date < filters.dateRange.start || income.date > filters.dateRange.end) {
        return false;
      }
    }

    // Sources filter
    if (filters.sources && filters.sources.length > 0) {
      const normalizedSource = normalizeSource(income.source);
      if (!filters.sources.some((s) => normalizedSource.includes(normalizeSource(s)))) {
        return false;
      }
    }

    // Categories filter
    if (filters.categories && filters.categories.length > 0) {
      if (!filters.categories.includes(income.categoryId)) {
        return false;
      }
    }

    // Accounts filter
    if (filters.accounts && filters.accounts.length > 0) {
      if (!filters.accounts.includes(income.accountId)) {
        return false;
      }
    }

    // Amount range filter
    if (filters.minAmount !== undefined && income.amount < filters.minAmount) {
      return false;
    }
    if (filters.maxAmount !== undefined && income.amount > filters.maxAmount) {
      return false;
    }

    // Recurring only filter
    if (filters.recurringOnly && !income.isRecurring) {
      return false;
    }

    // Search query filter
    if (filters.searchQuery) {
      const query = filters.searchQuery.toLowerCase();
      const sourceMatch = income.source.toLowerCase().includes(query);
      const notesMatch = income.notes?.toLowerCase().includes(query);
      if (!sourceMatch && !notesMatch) {
        return false;
      }
    }

    return true;
  });
}

// ============================================================================
// Store Creation
// ============================================================================

/**
 * Income store hook.
 *
 * @example
 * ```tsx
 * const { incomes, addIncome, getMonthlyTotal } = useIncomeStore();
 *
 * // Add income
 * const id = addIncome({
 *   amount: 50000,
 *   source: 'Employer',
 *   categoryId: 'salary',
 *   accountId: 'acc_123',
 *   date: '2024-01-15'
 * });
 *
 * // Get monthly total
 * const total = getMonthlyTotal(2024, 0); // January 2024
 * ```
 */
export const useIncomeStore = createAppStore<IncomeState, IncomeActions>({
  name: 'income',
  initialState,
  actions: (set, get, emit) => ({
    // CRUD Operations
    addIncome: (data: CreateIncomeDTO): string => {
      const id = generateIncomeId();
      const now = new Date().toISOString() as ISODateString;
      const state = get();

      const income: Income = {
        id,
        amount: data.amount,
        currency: data.currency ?? DEFAULT_SETTINGS.currency,
        source: data.source,
        categoryId: data.categoryId,
        accountId: data.accountId,
        date: data.date,
        isRecurring: data.isRecurring ?? false,
        recurringDay: data.recurringDay ?? null,
        notes: data.notes ?? null,
        createdAt: now,
        updatedAt: now,
      };

      // Insert in order by date (newest first)
      const newIds = [...state.incomeIds, id].sort((a, b) => {
        const incomeA = a === id ? income : state.incomes[a];
        const incomeB = b === id ? income : state.incomes[b];
        return incomeB.date.localeCompare(incomeA.date);
      });

      set({
        incomes: { ...state.incomes, [id]: income },
        incomeIds: newIds,
        lastModified: Date.now() as Timestamp,
      });

      emit('INCOME_ADDED', {
        income: {
          id,
          amount: income.amount,
          accountId: income.accountId,
          categoryId: income.categoryId,
        },
      });

      return id;
    },

    updateIncome: (id: string, data: UpdateIncomeDTO): void => {
      const state = get();
      const income = state.incomes[id];
      if (!income) return;

      const now = new Date().toISOString() as ISODateString;
      const previousIncome = income;

      const updatedIncome: Income = {
        ...income,
        ...data,
        updatedAt: now,
      };

      set({
        incomes: { ...state.incomes, [id]: updatedIncome },
        lastModified: Date.now() as Timestamp,
      });

      emit('INCOME_UPDATED', {
        income: {
          id,
          amount: updatedIncome.amount,
          accountId: updatedIncome.accountId,
        },
        previousIncome: {
          amount: previousIncome.amount,
          accountId: previousIncome.accountId,
        },
        amountDiff: updatedIncome.amount - previousIncome.amount,
        accountChanged: updatedIncome.accountId !== previousIncome.accountId,
      });
    },

    deleteIncome: (id: string): void => {
      const state = get();
      const income = state.incomes[id];
      if (!income) return;

      const { [id]: removed, ...remainingIncomes } = state.incomes;
      const newIds = state.incomeIds.filter((incomeId) => incomeId !== id);

      set({
        incomes: remainingIncomes,
        incomeIds: newIds,
        selectedIncomeId: state.selectedIncomeId === id ? null : state.selectedIncomeId,
        lastModified: Date.now() as Timestamp,
      });

      emit('INCOME_DELETED', {
        income: {
          id,
          amount: income.amount,
          accountId: income.accountId,
          categoryId: income.categoryId,
        },
      });
    },

    addIncomes: (incomeData: CreateIncomeDTO[]): string[] => {
      const ids: string[] = [];
      const state = get();
      const now = new Date().toISOString() as ISODateString;

      const newIncomes: Record<string, Income> = { ...state.incomes };
      const allIncomeEntries: Income[] = [];

      for (const data of incomeData) {
        const id = generateIncomeId();
        ids.push(id);

        const income: Income = {
          id,
          amount: data.amount,
          currency: data.currency ?? DEFAULT_SETTINGS.currency,
          source: data.source,
          categoryId: data.categoryId,
          accountId: data.accountId,
          date: data.date,
          isRecurring: data.isRecurring ?? false,
          recurringDay: data.recurringDay ?? null,
          notes: data.notes ?? null,
          createdAt: now,
          updatedAt: now,
        };

        newIncomes[id] = income;
        allIncomeEntries.push(income);
      }

      // Sort all income by date
      const allIds = [...state.incomeIds, ...ids];
      const sortedIds = allIds.sort((a, b) => {
        const incomeA = newIncomes[a];
        const incomeB = newIncomes[b];
        return incomeB.date.localeCompare(incomeA.date);
      });

      set({
        incomes: newIncomes,
        incomeIds: sortedIds,
        lastModified: Date.now() as Timestamp,
      });

      // Emit events for each income
      for (const income of allIncomeEntries) {
        emit('INCOME_ADDED', {
          income: {
            id: income.id,
            amount: income.amount,
            accountId: income.accountId,
            categoryId: income.categoryId,
          },
        });
      }

      return ids;
    },

    deleteIncomes: (ids: string[]): void => {
      const state = get();
      const deletedIncomes: Income[] = [];

      const newIncomes = { ...state.incomes };
      for (const id of ids) {
        const income = newIncomes[id];
        if (income) {
          deletedIncomes.push(income);
          delete newIncomes[id];
        }
      }

      const newIds = state.incomeIds.filter((id) => !ids.includes(id));

      set({
        incomes: newIncomes,
        incomeIds: newIds,
        selectedIncomeId: ids.includes(state.selectedIncomeId ?? '') ? null : state.selectedIncomeId,
        lastModified: Date.now() as Timestamp,
      });

      // Emit events for each deleted income
      for (const income of deletedIncomes) {
        emit('INCOME_DELETED', {
          income: {
            id: income.id,
            amount: income.amount,
            accountId: income.accountId,
            categoryId: income.categoryId,
          },
        });
      }
    },

    // Selection & Filtering
    selectIncome: (id: string | null): void => {
      set({ selectedIncomeId: id });
    },

    setFilters: (filters: Partial<IncomeFilters>): void => {
      const state = get();
      set({ filters: { ...state.filters, ...filters } });
    },

    clearFilters: (): void => {
      set({ filters: DEFAULT_INCOME_FILTERS });
    },

    setSort: (sort: IncomeSortConfig): void => {
      set({ sort });
    },

    // Getters
    getIncomeById: (id: string): Income | undefined => {
      return get().incomes[id];
    },

    getAllIncome: (): Income[] => {
      const state = get();
      return sortIncome(
        state.incomeIds.map((id) => state.incomes[id]).filter(Boolean),
        state.sort
      );
    },

    getFilteredIncome: (): Income[] => {
      const state = get();
      const allIncome = state.incomeIds
        .map((id) => state.incomes[id])
        .filter(Boolean);
      const filtered = applyFilters(allIncome, state.filters);
      return sortIncome(filtered, state.sort);
    },

    getIncomeByDateRange: (start: ISODateString, end: ISODateString): Income[] => {
      const state = get();
      return state.incomeIds
        .map((id) => state.incomes[id])
        .filter((income) => income && income.date >= start && income.date <= end)
        .sort((a, b) => b.date.localeCompare(a.date));
    },

    getIncomeByCategory: (categoryId: string): Income[] => {
      const state = get();
      return state.incomeIds
        .map((id) => state.incomes[id])
        .filter((income) => income && income.categoryId === categoryId)
        .sort((a, b) => b.date.localeCompare(a.date));
    },

    getIncomeByAccount: (accountId: string): Income[] => {
      const state = get();
      return state.incomeIds
        .map((id) => state.incomes[id])
        .filter((income) => income && income.accountId === accountId)
        .sort((a, b) => b.date.localeCompare(a.date));
    },

    getIncomeBySource: (source: string): Income[] => {
      const state = get();
      const normalizedInput = normalizeSource(source);
      return state.incomeIds
        .map((id) => state.incomes[id])
        .filter((income) => income && normalizeSource(income.source).includes(normalizedInput))
        .sort((a, b) => b.date.localeCompare(a.date));
    },

    getRecurringIncome: (): Income[] => {
      const state = get();
      return state.incomeIds
        .map((id) => state.incomes[id])
        .filter((income) => income && income.isRecurring)
        .sort((a, b) => b.date.localeCompare(a.date));
    },

    getThisMonthIncome: (): Income[] => {
      const state = get();
      return state.incomeIds
        .map((id) => state.incomes[id])
        .filter((income) => income && isThisMonth(income.date))
        .sort((a, b) => b.date.localeCompare(a.date));
    },

    getRecentIncome: (limit: number): Income[] => {
      return get().getAllIncome().slice(0, limit);
    },

    // Analytics
    getTotalByCategory: (categoryId: string, start?: ISODateString, end?: ISODateString): number => {
      const state = get();
      return state.incomeIds
        .map((id) => state.incomes[id])
        .filter((income) => {
          if (!income || income.categoryId !== categoryId) return false;
          if (start && income.date < start) return false;
          if (end && income.date > end) return false;
          return true;
        })
        .reduce((sum, income) => sum + income.amount, 0);
    },

    getMonthlyTotal: (year: number, month: number): number => {
      const start = getStartOfMonth(year, month);
      const end = getEndOfMonth(year, month);
      const state = get();

      return state.incomeIds
        .map((id) => state.incomes[id])
        .filter((income) => income && income.date >= start && income.date <= end)
        .reduce((sum, income) => sum + income.amount, 0);
    },

    getSourceTotals: (start?: ISODateString, end?: ISODateString): SourceTotal[] => {
      const state = get();
      const sourceMap = new Map<string, { total: number; count: number }>();

      let totalAmount = 0;

      state.incomeIds.forEach((id) => {
        const income = state.incomes[id];
        if (!income) return;
        if (start && income.date < start) return;
        if (end && income.date > end) return;

        const normalizedSource = income.source;
        const existing = sourceMap.get(normalizedSource) ?? { total: 0, count: 0 };
        sourceMap.set(normalizedSource, {
          total: existing.total + income.amount,
          count: existing.count + 1,
        });
        totalAmount += income.amount;
      });

      return Array.from(sourceMap.entries())
        .map(([source, data]) => ({
          source,
          total: data.total,
          count: data.count,
          percentage: totalAmount > 0 ? (data.total / totalAmount) * 100 : 0,
        }))
        .sort((a, b) => b.total - a.total);
    },

    getCategoryTotals: (start?: ISODateString, end?: ISODateString): IncomeCategoryTotal[] => {
      const state = get();
      const categoryMap = new Map<string, { total: number; count: number }>();

      let totalAmount = 0;

      state.incomeIds.forEach((id) => {
        const income = state.incomes[id];
        if (!income) return;
        if (start && income.date < start) return;
        if (end && income.date > end) return;

        const existing = categoryMap.get(income.categoryId) ?? { total: 0, count: 0 };
        categoryMap.set(income.categoryId, {
          total: existing.total + income.amount,
          count: existing.count + 1,
        });
        totalAmount += income.amount;
      });

      return Array.from(categoryMap.entries())
        .map(([categoryId, data]) => ({
          categoryId,
          total: data.total,
          count: data.count,
          percentage: totalAmount > 0 ? (data.total / totalAmount) * 100 : 0,
        }))
        .sort((a, b) => b.total - a.total);
    },

    getMonthlyTotals: (year: number): MonthlyIncomeTotal[] => {
      const state = get();
      const monthlyMap = new Map<number, { total: number; count: number }>();

      state.incomeIds.forEach((id) => {
        const income = state.incomes[id];
        if (!income) return;

        const incomeDate = new Date(income.date);
        if (incomeDate.getFullYear() !== year) return;

        const month = incomeDate.getMonth();
        const existing = monthlyMap.get(month) ?? { total: 0, count: 0 };
        monthlyMap.set(month, {
          total: existing.total + income.amount,
          count: existing.count + 1,
        });
      });

      return Array.from({ length: 12 }, (_, month) => ({
        year,
        month,
        total: monthlyMap.get(month)?.total ?? 0,
        count: monthlyMap.get(month)?.count ?? 0,
      }));
    },

    getIncomeStats: (start?: ISODateString, end?: ISODateString): IncomeStats => {
      const state = get();
      const incomes = state.incomeIds
        .map((id) => state.incomes[id])
        .filter((income) => {
          if (!income) return false;
          if (start && income.date < start) return false;
          if (end && income.date > end) return false;
          return true;
        });

      const totalAmount = incomes.reduce((sum, i) => sum + i.amount, 0);
      const count = incomes.length;
      const amounts = incomes.map((i) => i.amount);

      const recurringTotal = incomes
        .filter((i) => i.isRecurring)
        .reduce((sum, i) => sum + i.amount, 0);

      const oneTimeTotal = incomes
        .filter((i) => !i.isRecurring)
        .reduce((sum, i) => sum + i.amount, 0);

      return {
        totalAmount,
        count,
        averageAmount: count > 0 ? totalAmount / count : 0,
        highestAmount: amounts.length > 0 ? Math.max(...amounts) : 0,
        lowestAmount: amounts.length > 0 ? Math.min(...amounts) : 0,
        recurringTotal,
        oneTimeTotal,
        bySource: get().getSourceTotals(start, end),
        byCategory: get().getCategoryTotals(start, end),
      };
    },

    getIncomeSummary: (): IncomeSummary => {
      const state = get();
      const now = new Date();
      const thisMonth = now.getMonth();
      const thisYear = now.getFullYear();

      const thisMonthTotal = get().getMonthlyTotal(thisYear, thisMonth);
      const lastMonthTotal = get().getMonthlyTotal(
        thisMonth === 0 ? thisYear - 1 : thisYear,
        thisMonth === 0 ? 11 : thisMonth - 1
      );

      const monthChange = thisMonthTotal - lastMonthTotal;
      const monthPercentage = lastMonthTotal > 0 ? (monthChange / lastMonthTotal) * 100 : 0;

      const thisYearTotal = state.incomeIds
        .map((id) => state.incomes[id])
        .filter((income) => income && isThisYear(income.date))
        .reduce((sum, income) => sum + income.amount, 0);

      const recurringMonthly = state.incomeIds
        .map((id) => state.incomes[id])
        .filter((income) => income && income.isRecurring)
        .reduce((sum, income) => sum + income.amount, 0);

      const sourceTotals = get().getSourceTotals();
      const topSource = sourceTotals.length > 0 ? sourceTotals[0] : null;

      return {
        thisMonth: thisMonthTotal,
        lastMonth: lastMonthTotal,
        monthOverMonthChange: monthChange,
        monthOverMonthPercentage: monthPercentage,
        thisYear: thisYearTotal,
        recurringMonthly,
        topSource: topSource?.source ?? null,
        topSourceAmount: topSource?.total ?? 0,
      };
    },

    // State
    setLoading: (isLoading: boolean): void => {
      set({ isLoading });
    },

    reset: (): void => {
      set(initialState);
      emit('STORE_RESET', { storeName: 'income' });
    },
  }),

  persist: createPersistConfig<IncomeState>(STORE_KEYS.income, {
    version: 1,
    partialize: (state) => ({
      incomes: state.incomes,
      incomeIds: state.incomeIds,
      filters: state.filters,
      sort: state.sort,
      lastModified: state.lastModified,
    }),
    merge: (persisted, current) => ({
      ...current,
      incomes: persisted.incomes ?? {},
      incomeIds: persisted.incomeIds ?? [],
      filters: persisted.filters ?? DEFAULT_INCOME_FILTERS,
      sort: persisted.sort ?? DEFAULT_INCOME_SORT,
      lastModified: persisted.lastModified ?? null,
    }),
  }),

  subscriptions,
  dependencies: ['featureFlags', 'settings'],
});

// ============================================================================
// Types Export
// ============================================================================

export type IncomeStore = IncomeState & IncomeActions;
