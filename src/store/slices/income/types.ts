/**
 * Income Store Types for Elephinance.
 * DTOs and utility types for income management.
 */

import type { Currency, ISODateString, TransactionSource } from '../../../types';

// ============================================================================
// DTO Types
// ============================================================================

/**
 * Filters for income queries.
 */
export interface IncomeFilters {
  /** Date range filter */
  readonly dateRange?: {
    readonly start: ISODateString;
    readonly end: ISODateString;
  };
  /** Filter by sources (employer names) */
  readonly sources?: readonly string[];
  /** Filter by category IDs */
  readonly categories?: readonly string[];
  /** Filter by account IDs */
  readonly accounts?: readonly string[];
  /** Minimum amount */
  readonly minAmount?: number;
  /** Maximum amount */
  readonly maxAmount?: number;
  /** Include only recurring income */
  readonly recurringOnly?: boolean;
  /** Search query for source name */
  readonly searchQuery?: string;
}

/**
 * Data for creating a new income entry.
 */
export interface CreateIncomeDTO {
  /** Income amount (required, always positive) */
  readonly amount: number;
  /** Source of income (employer, client, etc.) */
  readonly source: string;
  /** Category ID */
  readonly categoryId: string;
  /** Account where income was deposited */
  readonly accountId: string;
  /** Date of income (required) */
  readonly date: ISODateString;
  /** Currency (defaults to user's currency) */
  readonly currency?: Currency;
  /** Whether this is recurring income */
  readonly isRecurring?: boolean;
  /** Day of month for recurring income (1-31) */
  readonly recurringDay?: number;
  /** Additional notes */
  readonly notes?: string;
}

/**
 * Data for updating an existing income entry.
 */
export type UpdateIncomeDTO = Partial<CreateIncomeDTO>;

/**
 * Income with computed fields for display.
 */
export interface IncomeWithMeta {
  readonly id: string;
  readonly amount: number;
  readonly currency: Currency;
  readonly source: string;
  readonly categoryId: string;
  readonly accountId: string;
  readonly date: ISODateString;
  /** Formatted amount string */
  readonly formattedAmount: string;
  /** Is this recurring */
  readonly isRecurring: boolean;
  /** Days until next occurrence (for recurring) */
  readonly daysUntilNext: number | null;
}

// ============================================================================
// Analytics Types
// ============================================================================

/**
 * Income summary by source.
 */
export interface SourceTotal {
  readonly source: string;
  readonly total: number;
  readonly count: number;
  readonly percentage: number;
}

/**
 * Income summary by category.
 */
export interface IncomeCategoryTotal {
  readonly categoryId: string;
  readonly total: number;
  readonly count: number;
  readonly percentage: number;
}

/**
 * Monthly income total.
 */
export interface MonthlyIncomeTotal {
  readonly year: number;
  readonly month: number;
  readonly total: number;
  readonly count: number;
}

/**
 * Income statistics for a period.
 */
export interface IncomeStats {
  readonly totalAmount: number;
  readonly count: number;
  readonly averageAmount: number;
  readonly highestAmount: number;
  readonly lowestAmount: number;
  readonly recurringTotal: number;
  readonly oneTimeTotal: number;
  readonly bySource: readonly SourceTotal[];
  readonly byCategory: readonly IncomeCategoryTotal[];
}

/**
 * Income summary for dashboard.
 */
export interface IncomeSummary {
  readonly thisMonth: number;
  readonly lastMonth: number;
  readonly monthOverMonthChange: number;
  readonly monthOverMonthPercentage: number;
  readonly thisYear: number;
  readonly recurringMonthly: number;
  readonly topSource: string | null;
  readonly topSourceAmount: number;
}

// ============================================================================
// Sort Types
// ============================================================================

/**
 * Income sort field.
 */
export type IncomeSortField = 'date' | 'amount' | 'source' | 'createdAt';

/**
 * Sort direction.
 */
export type SortDirection = 'asc' | 'desc';

/**
 * Income sort configuration.
 */
export interface IncomeSortConfig {
  readonly field: IncomeSortField;
  readonly direction: SortDirection;
}

// ============================================================================
// Constants
// ============================================================================

/**
 * Default income filters.
 */
export const DEFAULT_INCOME_FILTERS: IncomeFilters = {};

/**
 * Default income sort.
 */
export const DEFAULT_INCOME_SORT: IncomeSortConfig = {
  field: 'date',
  direction: 'desc',
};

// ============================================================================
// Utility Functions
// ============================================================================

/**
 * Generate a unique income ID.
 */
export function generateIncomeId(): string {
  const timestamp = Date.now().toString(36);
  const random = Math.random().toString(36).substring(2, 8);
  return `inc_${timestamp}${random}`;
}

/**
 * Get current timestamp.
 */
export function getCurrentTime(): number {
  return Date.now();
}

/**
 * Get today's date as ISO string.
 */
export function getTodayDate(): ISODateString {
  return new Date().toISOString().split('T')[0] as ISODateString;
}

/**
 * Check if date is today.
 */
export function isToday(date: ISODateString): boolean {
  return date === getTodayDate();
}

/**
 * Check if date is within this month.
 */
export function isThisMonth(date: ISODateString): boolean {
  const now = new Date();
  const d = new Date(date);
  return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth();
}

/**
 * Check if date is within last month.
 */
export function isLastMonth(date: ISODateString): boolean {
  const now = new Date();
  const d = new Date(date);
  const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  return d.getFullYear() === lastMonth.getFullYear() && d.getMonth() === lastMonth.getMonth();
}

/**
 * Check if date is within this year.
 */
export function isThisYear(date: ISODateString): boolean {
  const now = new Date();
  const d = new Date(date);
  return d.getFullYear() === now.getFullYear();
}

/**
 * Get start of month as ISO string.
 */
export function getStartOfMonth(year: number, month: number): ISODateString {
  return new Date(year, month, 1).toISOString().split('T')[0] as ISODateString;
}

/**
 * Get end of month as ISO string.
 */
export function getEndOfMonth(year: number, month: number): ISODateString {
  return new Date(year, month + 1, 0).toISOString().split('T')[0] as ISODateString;
}

/**
 * Calculate days until next occurrence for recurring income.
 */
export function calculateDaysUntilNext(recurringDay: number): number {
  const today = new Date();
  const currentDay = today.getDate();
  const currentMonth = today.getMonth();
  const currentYear = today.getFullYear();

  let nextDate: Date;
  if (currentDay < recurringDay) {
    // Next occurrence is this month
    nextDate = new Date(currentYear, currentMonth, recurringDay);
  } else {
    // Next occurrence is next month
    nextDate = new Date(currentYear, currentMonth + 1, recurringDay);
  }

  const diffTime = nextDate.getTime() - today.getTime();
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
}

/**
 * Format amount with currency symbol.
 */
export function formatIncomeAmount(
  amount: number,
  currencySymbol: string
): string {
  const formatted = amount.toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return `${currencySymbol}${formatted}`;
}

/**
 * Normalize source name for matching.
 */
export function normalizeSource(source: string): string {
  return source.trim().toLowerCase();
}

/**
 * Validate income data.
 */
export function validateIncomeData(
  data: CreateIncomeDTO
): { valid: boolean; errors: string[] } {
  const errors: string[] = [];

  if (!data.amount || data.amount <= 0) {
    errors.push('Amount must be a positive number');
  }

  if (!data.source || data.source.trim().length === 0) {
    errors.push('Income source is required');
  }

  if (!data.categoryId) {
    errors.push('Category is required');
  }

  if (!data.accountId) {
    errors.push('Account is required');
  }

  if (!data.date) {
    errors.push('Date is required');
  }

  if (data.isRecurring && data.recurringDay !== undefined) {
    if (data.recurringDay < 1 || data.recurringDay > 31) {
      errors.push('Recurring day must be between 1 and 31');
    }
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}
