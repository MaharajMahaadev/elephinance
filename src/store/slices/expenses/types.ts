/**
 * Expense Store Types for Elephinance.
 * DTOs, filters, and utility types for expense management.
 */

import type {
  Currency,
  ISODateString,
  PaymentMethod,
  TransactionSource,
  Location,
  SplitDetail,
} from '../../../types';

// ============================================================================
// Filter Types
// ============================================================================

/**
 * Filters for querying expenses.
 */
export interface ExpenseFilters {
  /** Date range filter */
  readonly dateRange?: {
    readonly start: ISODateString;
    readonly end: ISODateString;
  };
  /** Filter by categories */
  readonly categories?: readonly string[];
  /** Filter by accounts */
  readonly accounts?: readonly string[];
  /** Filter by payment methods */
  readonly paymentMethods?: readonly PaymentMethod[];
  /** Minimum amount filter */
  readonly minAmount?: number;
  /** Maximum amount filter */
  readonly maxAmount?: number;
  /** Filter by tags */
  readonly tags?: readonly string[];
  /** Search query for merchant/notes */
  readonly searchQuery?: string;
  /** Filter by transaction source */
  readonly sources?: readonly TransactionSource[];
  /** Include/exclude recurring expenses */
  readonly includeRecurring?: boolean;
  /** Include/exclude deleted expenses */
  readonly includeDeleted?: boolean;
  /** Filter by group ID */
  readonly groupId?: string;
  /** Filter by shared status */
  readonly isShared?: boolean;
}

/**
 * Default empty filters.
 */
export const DEFAULT_EXPENSE_FILTERS: ExpenseFilters = {};

// ============================================================================
// DTO Types
// ============================================================================

/**
 * Data for creating a new expense.
 */
export interface CreateExpenseDTO {
  /** Amount spent (required, positive) */
  readonly amount: number;
  /** Merchant/vendor name (required) */
  readonly merchant: string;
  /** Category ID (required) */
  readonly category: string;
  /** Date of expense (required, YYYY-MM-DD) */
  readonly date: ISODateString;
  /** Account ID (required) */
  readonly accountId: string;
  /** Account balance after this transaction (should be calculated by caller) */
  readonly balanceAfter: number;
  /** Currency (optional, defaults to user's currency) */
  readonly currency?: Currency;
  /** Subcategory ID */
  readonly subcategory?: string;
  /** Time of expense (HH:mm) */
  readonly time?: string;
  /** Group ID for group expenses */
  readonly groupId?: string;
  /** Additional notes */
  readonly notes?: string;
  /** Tags for categorization */
  readonly tags?: readonly string[];
  /** Payment method */
  readonly paymentMethod?: PaymentMethod;
  /** Transaction source */
  readonly source?: TransactionSource;
  /** Receipt image path */
  readonly imagePath?: string;
  /** Location of expense */
  readonly location?: Location;
  /** Whether this is recurring */
  readonly isRecurring?: boolean;
  /** Recurring rule ID */
  readonly recurringRuleId?: string;
  /** Whether expense is shared */
  readonly isShared?: boolean;
  /** Split details if shared */
  readonly splitDetails?: readonly SplitDetail[];
}

/**
 * Data for updating an existing expense.
 */
export type UpdateExpenseDTO = Partial<Omit<CreateExpenseDTO, 'source'>>;

/**
 * Expense with computed fields for display.
 */
export interface ExpenseWithMeta {
  readonly id: string;
  readonly amount: number;
  readonly currency: Currency;
  readonly merchant: string;
  readonly category: string;
  readonly date: ISODateString;
  readonly accountId: string;
  /** Account name for display */
  readonly accountName?: string;
  /** Category name for display */
  readonly categoryName?: string;
  /** Category color for display */
  readonly categoryColor?: string;
  /** Whether expense is today */
  readonly isToday: boolean;
  /** Whether expense is this week */
  readonly isThisWeek: boolean;
  /** Whether expense is this month */
  readonly isThisMonth: boolean;
  /** Days ago */
  readonly daysAgo: number;
}

// ============================================================================
// Analytics Types
// ============================================================================

/**
 * Daily spending total.
 */
export interface DailyTotal {
  readonly date: ISODateString;
  readonly total: number;
  readonly count: number;
}

/**
 * Merchant spending total.
 */
export interface MerchantTotal {
  readonly merchant: string;
  readonly merchantNormalized: string;
  readonly total: number;
  readonly count: number;
  readonly lastDate: ISODateString;
}

/**
 * Category spending total.
 */
export interface CategorySpending {
  readonly categoryId: string;
  readonly total: number;
  readonly count: number;
  readonly percentage: number;
}

/**
 * Monthly summary.
 */
export interface MonthlySummary {
  readonly year: number;
  readonly month: number;
  readonly total: number;
  readonly count: number;
  readonly avgPerDay: number;
  readonly topCategory: string | null;
  readonly topMerchant: string | null;
}

/**
 * Expense statistics.
 */
export interface ExpenseStats {
  readonly totalCount: number;
  readonly totalAmount: number;
  readonly avgAmount: number;
  readonly minAmount: number;
  readonly maxAmount: number;
  readonly uniqueMerchants: number;
  readonly uniqueCategories: number;
}

// ============================================================================
// Sort Types
// ============================================================================

/**
 * Sort field for expenses.
 */
export type ExpenseSortField = 'date' | 'amount' | 'merchant' | 'category' | 'createdAt';

/**
 * Sort direction.
 */
export type SortDirection = 'asc' | 'desc';

/**
 * Sort configuration for expenses.
 */
export interface ExpenseSortConfig {
  readonly field: ExpenseSortField;
  readonly direction: SortDirection;
}

/**
 * Default sort: newest first.
 */
export const DEFAULT_EXPENSE_SORT: ExpenseSortConfig = {
  field: 'date',
  direction: 'desc',
};

// ============================================================================
// Utility Functions
// ============================================================================

/**
 * Normalize merchant name for matching.
 * @param merchant - Original merchant name
 * @returns Normalized merchant name
 */
export function normalizeMerchant(merchant: string): string {
  return merchant.toLowerCase().trim().replace(/\s+/g, ' ');
}

/**
 * Generate a unique expense ID.
 * @returns Unique ID string
 */
export function generateExpenseId(): string {
  const timestamp = Date.now().toString(36);
  const random = Math.random().toString(36).substring(2, 8);
  return `exp_${timestamp}${random}`;
}

/**
 * Get current time in HH:mm format.
 * @returns Time string
 */
export function getCurrentTime(): string {
  const now = new Date();
  const hours = now.getHours().toString().padStart(2, '0');
  const minutes = now.getMinutes().toString().padStart(2, '0');
  return `${hours}:${minutes}`;
}

/**
 * Get today's date in ISO format.
 * @returns ISO date string
 */
export function getTodayDate(): ISODateString {
  return new Date().toISOString().split('T')[0] as ISODateString;
}

/**
 * Check if a date is today.
 * @param date - Date to check
 * @returns Boolean
 */
export function isToday(date: ISODateString): boolean {
  return date === getTodayDate();
}

/**
 * Check if a date is within the current week.
 * @param date - Date to check
 * @returns Boolean
 */
export function isThisWeek(date: ISODateString): boolean {
  const now = new Date();
  const target = new Date(date);
  const startOfWeek = new Date(now);
  startOfWeek.setDate(now.getDate() - now.getDay());
  startOfWeek.setHours(0, 0, 0, 0);
  const endOfWeek = new Date(startOfWeek);
  endOfWeek.setDate(startOfWeek.getDate() + 7);
  return target >= startOfWeek && target < endOfWeek;
}

/**
 * Check if a date is within the current month.
 * @param date - Date to check
 * @returns Boolean
 */
export function isThisMonth(date: ISODateString): boolean {
  const now = new Date();
  const target = new Date(date);
  return (
    target.getFullYear() === now.getFullYear() &&
    target.getMonth() === now.getMonth()
  );
}

/**
 * Calculate days ago from a date.
 * @param date - Date to check
 * @returns Number of days ago
 */
export function daysAgo(date: ISODateString): number {
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  const target = new Date(date);
  target.setHours(0, 0, 0, 0);
  const diff = now.getTime() - target.getTime();
  return Math.floor(diff / (1000 * 60 * 60 * 24));
}

/**
 * Get start of month date.
 * @param year - Year
 * @param month - Month (1-12)
 * @returns ISO date string
 */
export function getStartOfMonth(year: number, month: number): ISODateString {
  return `${year}-${month.toString().padStart(2, '0')}-01` as ISODateString;
}

/**
 * Get end of month date.
 * @param year - Year
 * @param month - Month (1-12)
 * @returns ISO date string
 */
export function getEndOfMonth(year: number, month: number): ISODateString {
  const lastDay = new Date(year, month, 0).getDate();
  return `${year}-${month.toString().padStart(2, '0')}-${lastDay}` as ISODateString;
}
