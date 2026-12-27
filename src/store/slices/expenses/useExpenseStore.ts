/**
 * Expense Store for Elephinance.
 * Manages expense transactions with full CRUD, filtering, and analytics.
 */

import type {
  Expense,
  ISODateString,
  Timestamp,
  Currency,
  PaymentMethod,
  TransactionSource,
  StoreSubscription,
  ExpenseAddedPayload,
  ExpenseUpdatedPayload,
  ExpenseDeletedPayload,
  DailyTotal,
  MerchantTotal,
} from '../../../types';
import { DEFAULT_SETTINGS } from '../../../types';
import { createAppStore, createPersistConfig } from '../../core/createStore';
import { STORE_KEYS } from '../../storage/storageKeys';
import type {
  ExpenseFilters,
  CreateExpenseDTO,
  UpdateExpenseDTO,
  CategorySpending,
  MonthlySummary,
  ExpenseStats,
  ExpenseSortConfig,
} from './types';
import {
  DEFAULT_EXPENSE_FILTERS,
  DEFAULT_EXPENSE_SORT,
  normalizeMerchant,
  generateExpenseId,
  getCurrentTime,
  getTodayDate,
  isToday,
  isThisWeek,
  isThisMonth,
  getStartOfMonth,
  getEndOfMonth,
} from './types';

// ============================================================================
// Types
// ============================================================================

/**
 * Expense store state.
 */
export interface ExpenseState {
  /** All expenses indexed by ID */
  readonly expenses: Record<string, Expense>;
  /** Ordered list of expense IDs (newest first) */
  readonly expenseIds: readonly string[];
  /** Whether expenses are being loaded */
  readonly isLoading: boolean;
  /** Current filters */
  readonly filters: ExpenseFilters;
  /** Current sort configuration */
  readonly sort: ExpenseSortConfig;
  /** Currently selected expense ID */
  readonly selectedExpenseId: string | null;
  /** Last modified timestamp */
  readonly lastModified: Timestamp | null;
}

/**
 * Expense store actions.
 */
export interface ExpenseActions {
  // CRUD Operations
  /**
   * Add a new expense.
   * @param data - Expense data
   * @returns The new expense ID
   */
  addExpense: (data: CreateExpenseDTO) => string;

  /**
   * Update an existing expense.
   * @param id - Expense ID
   * @param data - Updated data
   */
  updateExpense: (id: string, data: UpdateExpenseDTO) => void;

  /**
   * Permanently delete an expense.
   * @param id - Expense ID
   */
  deleteExpense: (id: string) => void;

  /**
   * Soft delete an expense (set deletedAt).
   * @param id - Expense ID
   */
  softDeleteExpense: (id: string) => void;

  /**
   * Restore a soft-deleted expense.
   * @param id - Expense ID
   */
  restoreExpense: (id: string) => void;

  // Bulk Operations
  /**
   * Add multiple expenses at once.
   * @param expenses - Array of expense data
   * @returns Array of new expense IDs
   */
  addExpenses: (expenses: CreateExpenseDTO[]) => string[];

  /**
   * Delete multiple expenses.
   * @param ids - Array of expense IDs
   */
  deleteExpenses: (ids: string[]) => void;

  // Selection
  /**
   * Select an expense.
   * @param id - Expense ID or null to clear
   */
  selectExpense: (id: string | null) => void;

  // Filtering & Sorting
  /**
   * Set expense filters.
   * @param filters - Partial filters to merge
   */
  setFilters: (filters: Partial<ExpenseFilters>) => void;

  /**
   * Clear all filters.
   */
  clearFilters: () => void;

  /**
   * Set sort configuration.
   * @param sort - Sort configuration
   */
  setSort: (sort: ExpenseSortConfig) => void;

  // Getters
  /**
   * Get expense by ID.
   * @param id - Expense ID
   * @returns Expense or undefined
   */
  getExpenseById: (id: string) => Expense | undefined;

  /**
   * Get all expenses (excluding soft-deleted).
   * @returns Array of expenses
   */
  getAllExpenses: () => Expense[];

  /**
   * Get filtered expenses based on current filters.
   * @returns Array of filtered expenses
   */
  getFilteredExpenses: () => Expense[];

  /**
   * Get expenses within a date range.
   * @param start - Start date
   * @param end - End date
   * @returns Array of expenses
   */
  getExpensesByDateRange: (start: ISODateString, end: ISODateString) => Expense[];

  /**
   * Get expenses by category.
   * @param categoryId - Category ID
   * @returns Array of expenses
   */
  getExpensesByCategory: (categoryId: string) => Expense[];

  /**
   * Get expenses by account.
   * @param accountId - Account ID
   * @returns Array of expenses
   */
  getExpensesByAccount: (accountId: string) => Expense[];

  /**
   * Get expenses by merchant (normalized).
   * @param merchant - Merchant name
   * @returns Array of expenses
   */
  getExpensesByMerchant: (merchant: string) => Expense[];

  /**
   * Get today's expenses.
   * @returns Array of expenses
   */
  getTodayExpenses: () => Expense[];

  /**
   * Get this week's expenses.
   * @returns Array of expenses
   */
  getThisWeekExpenses: () => Expense[];

  /**
   * Get this month's expenses.
   * @returns Array of expenses
   */
  getThisMonthExpenses: () => Expense[];

  /**
   * Get recent expenses.
   * @param limit - Maximum number to return
   * @returns Array of expenses
   */
  getRecentExpenses: (limit: number) => Expense[];

  // Analytics
  /**
   * Get total for a category in a date range.
   * @param categoryId - Category ID
   * @param start - Optional start date
   * @param end - Optional end date
   * @returns Total amount
   */
  getTotalByCategory: (categoryId: string, start?: ISODateString, end?: ISODateString) => number;

  /**
   * Get monthly total.
   * @param year - Year
   * @param month - Month (1-12)
   * @returns Total amount
   */
  getMonthlyTotal: (year: number, month: number) => number;

  /**
   * Get daily totals for a date range.
   * @param start - Start date
   * @param end - End date
   * @returns Array of daily totals
   */
  getDailyTotals: (start: ISODateString, end: ISODateString) => DailyTotal[];

  /**
   * Get top merchants by spending.
   * @param limit - Maximum number to return
   * @param start - Optional start date
   * @param end - Optional end date
   * @returns Array of merchant totals
   */
  getTopMerchants: (limit: number, start?: ISODateString, end?: ISODateString) => MerchantTotal[];

  /**
   * Get spending by category.
   * @param start - Optional start date
   * @param end - Optional end date
   * @returns Array of category spending
   */
  getCategorySpending: (start?: ISODateString, end?: ISODateString) => CategorySpending[];

  /**
   * Get expense statistics.
   * @param start - Optional start date
   * @param end - Optional end date
   * @returns Statistics object
   */
  getExpenseStats: (start?: ISODateString, end?: ISODateString) => ExpenseStats;

  /**
   * Get monthly summary.
   * @param year - Year
   * @param month - Month (1-12)
   * @returns Monthly summary
   */
  getMonthlySummary: (year: number, month: number) => MonthlySummary;

  // State
  /**
   * Set loading state.
   * @param isLoading - Loading state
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
const initialState: ExpenseState = {
  expenses: {},
  expenseIds: [],
  isLoading: false,
  filters: DEFAULT_EXPENSE_FILTERS,
  sort: DEFAULT_EXPENSE_SORT,
  selectedExpenseId: null,
  lastModified: null,
};

// ============================================================================
// Helper Functions
// ============================================================================

/**
 * Sort expense IDs by date (newest first).
 */
function sortExpenseIdsByDate(
  expenses: Record<string, Expense>,
  ids: readonly string[],
  direction: 'asc' | 'desc' = 'desc'
): string[] {
  return [...ids].sort((a, b) => {
    const expA = expenses[a];
    const expB = expenses[b];
    if (!expA || !expB) return 0;
    const dateA = new Date(`${expA.date}T${expA.time || '00:00'}`).getTime();
    const dateB = new Date(`${expB.date}T${expB.time || '00:00'}`).getTime();
    return direction === 'desc' ? dateB - dateA : dateA - dateB;
  });
}

/**
 * Apply filters to expenses.
 */
function applyFilters(
  expenses: Expense[],
  filters: ExpenseFilters
): Expense[] {
  return expenses.filter((expense) => {
    // Date range filter
    if (filters.dateRange) {
      if (expense.date < filters.dateRange.start || expense.date > filters.dateRange.end) {
        return false;
      }
    }

    // Category filter
    if (filters.categories && filters.categories.length > 0) {
      if (!filters.categories.includes(expense.category)) {
        return false;
      }
    }

    // Account filter
    if (filters.accounts && filters.accounts.length > 0) {
      if (!filters.accounts.includes(expense.accountId)) {
        return false;
      }
    }

    // Payment method filter
    if (filters.paymentMethods && filters.paymentMethods.length > 0) {
      if (!filters.paymentMethods.includes(expense.paymentMethod)) {
        return false;
      }
    }

    // Amount range filter
    if (filters.minAmount !== undefined && expense.amount < filters.minAmount) {
      return false;
    }
    if (filters.maxAmount !== undefined && expense.amount > filters.maxAmount) {
      return false;
    }

    // Tags filter
    if (filters.tags && filters.tags.length > 0) {
      const hasMatchingTag = filters.tags.some((tag) =>
        expense.tags.includes(tag)
      );
      if (!hasMatchingTag) {
        return false;
      }
    }

    // Search query filter
    if (filters.searchQuery) {
      const query = filters.searchQuery.toLowerCase();
      const matchesMerchant = expense.merchantNormalized.includes(query);
      const matchesNotes = expense.notes?.toLowerCase().includes(query);
      if (!matchesMerchant && !matchesNotes) {
        return false;
      }
    }

    // Source filter
    if (filters.sources && filters.sources.length > 0) {
      if (!filters.sources.includes(expense.source)) {
        return false;
      }
    }

    // Recurring filter
    if (filters.includeRecurring === false && expense.isRecurring) {
      return false;
    }

    // Deleted filter
    if (!filters.includeDeleted && expense.deletedAt) {
      return false;
    }

    // Group filter
    if (filters.groupId !== undefined) {
      if (expense.groupId !== filters.groupId) {
        return false;
      }
    }

    // Shared filter
    if (filters.isShared !== undefined) {
      if (expense.isShared !== filters.isShared) {
        return false;
      }
    }

    return true;
  });
}

// ============================================================================
// Store Subscriptions
// ============================================================================

const subscriptions: readonly StoreSubscription[] = [
  // Listen for currency change to clear selection
  {
    event: 'CURRENCY_CHANGED',
    handler: (_payload, _get, set) => {
      set({ selectedExpenseId: null });
    },
  },
  // Listen for feature flag changes
  {
    event: 'FEATURE_FLAG_CHANGED',
    handler: (payload: unknown, _get, _set) => {
      const flagPayload = payload as { key?: string; value?: boolean };
      if (flagPayload.key === 'expenseTracking' && flagPayload.value === false) {
        // Could disable certain features when expense tracking is turned off
      }
    },
  },
];

// ============================================================================
// Store Creation
// ============================================================================

/**
 * Expense store hook.
 *
 * @example
 * ```tsx
 * const { expenses, addExpense, getFilteredExpenses } = useExpenseStore();
 *
 * // Add expense
 * const id = addExpense({
 *   amount: 100,
 *   merchant: 'Starbucks',
 *   category: 'food',
 *   date: '2024-01-15',
 *   accountId: 'acc_123'
 * });
 *
 * // Get filtered expenses
 * const filtered = getFilteredExpenses();
 * ```
 */
export const useExpenseStore = createAppStore<ExpenseState, ExpenseActions>({
  name: 'expenses',
  initialState,
  actions: (set, get, emit) => ({
    // CRUD Operations
    addExpense: (data: CreateExpenseDTO): string => {
      const id = generateExpenseId();
      const now = new Date().toISOString() as ISODateString;

      const expense: Expense = {
        id,
        amount: data.amount,
        balanceAfter: data.balanceAfter,
        currency: data.currency ?? DEFAULT_SETTINGS.currency,
        merchant: data.merchant,
        merchantNormalized: normalizeMerchant(data.merchant),
        category: data.category,
        subcategory: data.subcategory ?? null,
        date: data.date,
        time: data.time ?? getCurrentTime(),
        accountId: data.accountId,
        groupId: data.groupId ?? null,
        notes: data.notes ?? null,
        tags: data.tags ?? [],
        paymentMethod: data.paymentMethod ?? 'cash',
        source: data.source ?? 'manual',
        imagePath: data.imagePath ?? null,
        location: data.location ?? null,
        isRecurring: data.isRecurring ?? false,
        recurringRuleId: data.recurringRuleId ?? null,
        isShared: data.isShared ?? false,
        splitDetails: data.splitDetails ?? null,
        createdAt: now,
        updatedAt: now,
        deletedAt: null,
      };

      const state = get();
      const newExpenses = { ...state.expenses, [id]: expense };
      const newIds = sortExpenseIdsByDate(newExpenses, [...state.expenseIds, id]);

      set({
        expenses: newExpenses,
        expenseIds: newIds,
        lastModified: Date.now() as Timestamp,
      });

      // Emit event for cross-store sync
      const payload: ExpenseAddedPayload = {
        expense: {
          id,
          amount: expense.amount,
          accountId: expense.accountId,
          category: expense.category,
        },
      };
      emit('EXPENSE_ADDED', payload);

      return id;
    },

    updateExpense: (id: string, data: UpdateExpenseDTO): void => {
      const state = get();
      const expense = state.expenses[id];
      if (!expense) return;

      const now = new Date().toISOString() as ISODateString;
      const previousExpense = expense;

      const updatedExpense: Expense = {
        ...expense,
        ...data,
        merchant: data.merchant ?? expense.merchant,
        merchantNormalized: data.merchant
          ? normalizeMerchant(data.merchant)
          : expense.merchantNormalized,
        updatedAt: now,
      };

      const newExpenses = { ...state.expenses, [id]: updatedExpense };

      // Re-sort if date changed
      let newIds = state.expenseIds;
      if (data.date && data.date !== expense.date) {
        newIds = sortExpenseIdsByDate(newExpenses, state.expenseIds);
      }

      set({
        expenses: newExpenses,
        expenseIds: newIds,
        lastModified: Date.now() as Timestamp,
      });

      // Calculate amount difference
      const amountDiff = (data.amount ?? expense.amount) - previousExpense.amount;
      const accountChanged = data.accountId !== undefined && data.accountId !== previousExpense.accountId;

      const payload: ExpenseUpdatedPayload = {
        expense: {
          id,
          amount: updatedExpense.amount,
          accountId: updatedExpense.accountId,
        },
        previousExpense: {
          amount: previousExpense.amount,
          accountId: previousExpense.accountId,
        },
        amountDiff,
        accountChanged,
      };
      emit('EXPENSE_UPDATED', payload);
    },

    deleteExpense: (id: string): void => {
      const state = get();
      const expense = state.expenses[id];
      if (!expense) return;

      const { [id]: removed, ...remainingExpenses } = state.expenses;
      const newIds = state.expenseIds.filter((expId) => expId !== id);

      set({
        expenses: remainingExpenses,
        expenseIds: newIds,
        selectedExpenseId: state.selectedExpenseId === id ? null : state.selectedExpenseId,
        lastModified: Date.now() as Timestamp,
      });

      const payload: ExpenseDeletedPayload = {
        expense: {
          id,
          amount: expense.amount,
          accountId: expense.accountId,
          category: expense.category,
        },
      };
      emit('EXPENSE_DELETED', payload);
    },

    softDeleteExpense: (id: string): void => {
      const state = get();
      const expense = state.expenses[id];
      if (!expense || expense.deletedAt) return;

      const now = new Date().toISOString() as ISODateString;
      const updatedExpense: Expense = {
        ...expense,
        deletedAt: now,
        updatedAt: now,
      };

      set({
        expenses: { ...state.expenses, [id]: updatedExpense },
        selectedExpenseId: state.selectedExpenseId === id ? null : state.selectedExpenseId,
        lastModified: Date.now() as Timestamp,
      });

      const payload: ExpenseDeletedPayload = {
        expense: {
          id,
          amount: expense.amount,
          accountId: expense.accountId,
          category: expense.category,
        },
      };
      emit('EXPENSE_DELETED', payload);
    },

    restoreExpense: (id: string): void => {
      const state = get();
      const expense = state.expenses[id];
      if (!expense || !expense.deletedAt) return;

      const now = new Date().toISOString() as ISODateString;
      const updatedExpense: Expense = {
        ...expense,
        deletedAt: null,
        updatedAt: now,
      };

      set({
        expenses: { ...state.expenses, [id]: updatedExpense },
        lastModified: Date.now() as Timestamp,
      });

      const payload: ExpenseAddedPayload = {
        expense: {
          id,
          amount: expense.amount,
          accountId: expense.accountId,
          category: expense.category,
        },
      };
      emit('EXPENSE_ADDED', payload);
    },

    // Bulk Operations
    addExpenses: (expenses: CreateExpenseDTO[]): string[] => {
      const ids: string[] = [];
      for (const data of expenses) {
        const id = get().addExpense(data);
        ids.push(id);
      }
      return ids;
    },

    deleteExpenses: (ids: string[]): void => {
      for (const id of ids) {
        get().deleteExpense(id);
      }
    },

    // Selection
    selectExpense: (id: string | null): void => {
      set({ selectedExpenseId: id });
    },

    // Filtering & Sorting
    setFilters: (filters: Partial<ExpenseFilters>): void => {
      const state = get();
      set({ filters: { ...state.filters, ...filters } });
    },

    clearFilters: (): void => {
      set({ filters: DEFAULT_EXPENSE_FILTERS });
    },

    setSort: (sort: ExpenseSortConfig): void => {
      set({ sort });
    },

    // Getters
    getExpenseById: (id: string): Expense | undefined => {
      return get().expenses[id];
    },

    getAllExpenses: (): Expense[] => {
      const state = get();
      return state.expenseIds
        .map((id) => state.expenses[id])
        .filter((exp): exp is Expense => exp !== undefined && !exp.deletedAt);
    },

    getFilteredExpenses: (): Expense[] => {
      const state = get();
      const allExpenses = state.expenseIds
        .map((id) => state.expenses[id])
        .filter((exp): exp is Expense => exp !== undefined);

      return applyFilters(allExpenses, state.filters);
    },

    getExpensesByDateRange: (start: ISODateString, end: ISODateString): Expense[] => {
      const state = get();
      return state.expenseIds
        .map((id) => state.expenses[id])
        .filter(
          (exp): exp is Expense =>
            exp !== undefined &&
            !exp.deletedAt &&
            exp.date >= start &&
            exp.date <= end
        );
    },

    getExpensesByCategory: (categoryId: string): Expense[] => {
      const state = get();
      return state.expenseIds
        .map((id) => state.expenses[id])
        .filter(
          (exp): exp is Expense =>
            exp !== undefined && !exp.deletedAt && exp.category === categoryId
        );
    },

    getExpensesByAccount: (accountId: string): Expense[] => {
      const state = get();
      return state.expenseIds
        .map((id) => state.expenses[id])
        .filter(
          (exp): exp is Expense =>
            exp !== undefined && !exp.deletedAt && exp.accountId === accountId
        );
    },

    getExpensesByMerchant: (merchant: string): Expense[] => {
      const normalized = normalizeMerchant(merchant);
      const state = get();
      return state.expenseIds
        .map((id) => state.expenses[id])
        .filter(
          (exp): exp is Expense =>
            exp !== undefined &&
            !exp.deletedAt &&
            exp.merchantNormalized === normalized
        );
    },

    getTodayExpenses: (): Expense[] => {
      const today = getTodayDate();
      return get().getExpensesByDateRange(today, today);
    },

    getThisWeekExpenses: (): Expense[] => {
      const state = get();
      return state.expenseIds
        .map((id) => state.expenses[id])
        .filter(
          (exp): exp is Expense =>
            exp !== undefined && !exp.deletedAt && isThisWeek(exp.date)
        );
    },

    getThisMonthExpenses: (): Expense[] => {
      const state = get();
      return state.expenseIds
        .map((id) => state.expenses[id])
        .filter(
          (exp): exp is Expense =>
            exp !== undefined && !exp.deletedAt && isThisMonth(exp.date)
        );
    },

    getRecentExpenses: (limit: number): Expense[] => {
      return get().getAllExpenses().slice(0, limit);
    },

    // Analytics
    getTotalByCategory: (
      categoryId: string,
      start?: ISODateString,
      end?: ISODateString
    ): number => {
      let expenses = get().getExpensesByCategory(categoryId);
      if (start && end) {
        expenses = expenses.filter((exp) => exp.date >= start && exp.date <= end);
      }
      return expenses.reduce((sum, exp) => sum + exp.amount, 0);
    },

    getMonthlyTotal: (year: number, month: number): number => {
      const start = getStartOfMonth(year, month);
      const end = getEndOfMonth(year, month);
      const expenses = get().getExpensesByDateRange(start, end);
      return expenses.reduce((sum, exp) => sum + exp.amount, 0);
    },

    getDailyTotals: (start: ISODateString, end: ISODateString): DailyTotal[] => {
      const expenses = get().getExpensesByDateRange(start, end);
      const dailyMap = new Map<string, { total: number; count: number }>();

      for (const exp of expenses) {
        const existing = dailyMap.get(exp.date) ?? { total: 0, count: 0 };
        dailyMap.set(exp.date, {
          total: existing.total + exp.amount,
          count: existing.count + 1,
        });
      }

      // Fill in missing days with zeros
      const result: DailyTotal[] = [];
      const current = new Date(start);
      const endDate = new Date(end);

      while (current <= endDate) {
        const dateStr = current.toISOString().split('T')[0] as ISODateString;
        const data = dailyMap.get(dateStr) ?? { total: 0, count: 0 };
        result.push({
          date: dateStr,
          total: data.total,
          count: data.count,
        });
        current.setDate(current.getDate() + 1);
      }

      return result;
    },

    getTopMerchants: (
      limit: number,
      start?: ISODateString,
      end?: ISODateString
    ): MerchantTotal[] => {
      let expenses = get().getAllExpenses();
      if (start && end) {
        expenses = expenses.filter((exp) => exp.date >= start && exp.date <= end);
      }

      const merchantMap = new Map<
        string,
        { merchant: string; total: number; count: number; lastDate: ISODateString }
      >();

      for (const exp of expenses) {
        const existing = merchantMap.get(exp.merchantNormalized);
        if (existing) {
          existing.total += exp.amount;
          existing.count += 1;
          if (exp.date > existing.lastDate) {
            existing.lastDate = exp.date;
          }
        } else {
          merchantMap.set(exp.merchantNormalized, {
            merchant: exp.merchant,
            total: exp.amount,
            count: 1,
            lastDate: exp.date,
          });
        }
      }

      return Array.from(merchantMap.entries())
        .map(([normalized, data]) => ({
          merchant: data.merchant,
          merchantNormalized: normalized,
          total: data.total,
          count: data.count,
          lastDate: data.lastDate,
        }))
        .sort((a, b) => b.total - a.total)
        .slice(0, limit);
    },

    getCategorySpending: (start?: ISODateString, end?: ISODateString): CategorySpending[] => {
      let expenses = get().getAllExpenses();
      if (start && end) {
        expenses = expenses.filter((exp) => exp.date >= start && exp.date <= end);
      }

      const total = expenses.reduce((sum, exp) => sum + exp.amount, 0);
      const categoryMap = new Map<string, { total: number; count: number }>();

      for (const exp of expenses) {
        const existing = categoryMap.get(exp.category) ?? { total: 0, count: 0 };
        categoryMap.set(exp.category, {
          total: existing.total + exp.amount,
          count: existing.count + 1,
        });
      }

      return Array.from(categoryMap.entries())
        .map(([categoryId, data]) => ({
          categoryId,
          total: data.total,
          count: data.count,
          percentage: total > 0 ? (data.total / total) * 100 : 0,
        }))
        .sort((a, b) => b.total - a.total);
    },

    getExpenseStats: (start?: ISODateString, end?: ISODateString): ExpenseStats => {
      let expenses = get().getAllExpenses();
      if (start && end) {
        expenses = expenses.filter((exp) => exp.date >= start && exp.date <= end);
      }

      if (expenses.length === 0) {
        return {
          totalCount: 0,
          totalAmount: 0,
          avgAmount: 0,
          minAmount: 0,
          maxAmount: 0,
          uniqueMerchants: 0,
          uniqueCategories: 0,
        };
      }

      const amounts = expenses.map((exp) => exp.amount);
      const merchants = new Set(expenses.map((exp) => exp.merchantNormalized));
      const categories = new Set(expenses.map((exp) => exp.category));

      return {
        totalCount: expenses.length,
        totalAmount: amounts.reduce((a, b) => a + b, 0),
        avgAmount: amounts.reduce((a, b) => a + b, 0) / expenses.length,
        minAmount: Math.min(...amounts),
        maxAmount: Math.max(...amounts),
        uniqueMerchants: merchants.size,
        uniqueCategories: categories.size,
      };
    },

    getMonthlySummary: (year: number, month: number): MonthlySummary => {
      const start = getStartOfMonth(year, month);
      const end = getEndOfMonth(year, month);
      const expenses = get().getExpensesByDateRange(start, end);

      const total = expenses.reduce((sum, exp) => sum + exp.amount, 0);
      const daysInMonth = new Date(year, month, 0).getDate();
      const avgPerDay = total / daysInMonth;

      // Find top category
      const categoryTotals = new Map<string, number>();
      for (const exp of expenses) {
        categoryTotals.set(
          exp.category,
          (categoryTotals.get(exp.category) ?? 0) + exp.amount
        );
      }
      let topCategory: string | null = null;
      let maxCategoryTotal = 0;
      for (const [cat, catTotal] of categoryTotals) {
        if (catTotal > maxCategoryTotal) {
          maxCategoryTotal = catTotal;
          topCategory = cat;
        }
      }

      // Find top merchant
      const merchantTotals = new Map<string, { merchant: string; total: number }>();
      for (const exp of expenses) {
        const existing = merchantTotals.get(exp.merchantNormalized);
        if (existing) {
          existing.total += exp.amount;
        } else {
          merchantTotals.set(exp.merchantNormalized, {
            merchant: exp.merchant,
            total: exp.amount,
          });
        }
      }
      let topMerchant: string | null = null;
      let maxMerchantTotal = 0;
      for (const [, data] of merchantTotals) {
        if (data.total > maxMerchantTotal) {
          maxMerchantTotal = data.total;
          topMerchant = data.merchant;
        }
      }

      return {
        year,
        month,
        total,
        count: expenses.length,
        avgPerDay,
        topCategory,
        topMerchant,
      };
    },

    // State
    setLoading: (isLoading: boolean): void => {
      set({ isLoading });
    },

    reset: (): void => {
      set(initialState);
      emit('STORE_RESET', { storeName: 'expenses' });
    },
  }),

  persist: createPersistConfig<ExpenseState>(STORE_KEYS.expenses, {
    version: 1,
    partialize: (state) => ({
      expenses: state.expenses,
      expenseIds: state.expenseIds,
      filters: state.filters,
      sort: state.sort,
      lastModified: state.lastModified,
    }),
    merge: (persisted, current) => ({
      ...current,
      expenses: persisted.expenses ?? {},
      expenseIds: persisted.expenseIds ?? [],
      filters: persisted.filters ?? DEFAULT_EXPENSE_FILTERS,
      sort: persisted.sort ?? DEFAULT_EXPENSE_SORT,
      lastModified: persisted.lastModified ?? null,
    }),
  }),

  subscriptions,
  dependencies: ['featureFlags', 'settings'],
});

// ============================================================================
// Types Export
// ============================================================================

export type ExpenseStore = ExpenseState & ExpenseActions;
