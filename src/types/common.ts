/**
 * Common utility types used throughout the Elephinance application.
 * These types provide type safety and semantic meaning to primitive values.
 */

// ============================================================================
// Branded Types
// ============================================================================

/**
 * Branded type helper for creating nominal types from primitives.
 * This ensures that two string IDs of different entity types cannot be mixed.
 */
declare const __brand: unique symbol;
type Brand<T, TBrand extends string> = T & { [__brand]: TBrand };

/**
 * Unique identifier type. All entity IDs use this branded type for type safety.
 * @example const expenseId: ID<'expense'> = 'exp_123' as ID<'expense'>;
 */
export type ID<TEntity extends string = string> = Brand<string, `${TEntity}_id`>;

/**
 * ISO 8601 date string type (YYYY-MM-DD or full datetime).
 * Used for all date storage to ensure consistent formatting.
 * @example const date: ISODateString = '2024-01-15' as ISODateString;
 */
export type ISODateString = Brand<string, 'iso_date'>;

/**
 * Unix timestamp in milliseconds.
 * Used for performance-critical date comparisons and sorting.
 */
export type Timestamp = Brand<number, 'timestamp'>;

// ============================================================================
// Currency Types
// ============================================================================

/**
 * Supported currency codes following ISO 4217.
 */
export type Currency = 'INR' | 'USD' | 'EUR' | 'GBP' | 'JPY' | 'AUD' | 'CAD' | 'CHF' | 'CNY' | 'AED';

/**
 * Currency symbol mapping for display purposes.
 */
export type CurrencySymbol = {
  INR: '₹';
  USD: '$';
  EUR: '€';
  GBP: '£';
  JPY: '¥';
  AUD: 'A$';
  CAD: 'C$';
  CHF: 'CHF';
  CNY: '¥';
  AED: 'د.إ';
};

/**
 * Helper type to get currency symbol from currency code.
 */
export type GetCurrencySymbol<T extends Currency> = CurrencySymbol[T];

/**
 * Currency configuration with all display properties.
 */
export interface CurrencyConfig {
  code: Currency;
  symbol: string;
  name: string;
  decimalPlaces: number;
  symbolPosition: 'before' | 'after';
  thousandsSeparator: ',' | '.' | ' ' | "'";
  decimalSeparator: '.' | ',';
}

/**
 * Map of all supported currencies with their configurations.
 */
export const CURRENCY_CONFIGS: Record<Currency, CurrencyConfig> = {
  INR: {
    code: 'INR',
    symbol: '₹',
    name: 'Indian Rupee',
    decimalPlaces: 2,
    symbolPosition: 'before',
    thousandsSeparator: ',',
    decimalSeparator: '.',
  },
  USD: {
    code: 'USD',
    symbol: '$',
    name: 'US Dollar',
    decimalPlaces: 2,
    symbolPosition: 'before',
    thousandsSeparator: ',',
    decimalSeparator: '.',
  },
  EUR: {
    code: 'EUR',
    symbol: '€',
    name: 'Euro',
    decimalPlaces: 2,
    symbolPosition: 'before',
    thousandsSeparator: ' ',
    decimalSeparator: ',',
  },
  GBP: {
    code: 'GBP',
    symbol: '£',
    name: 'British Pound',
    decimalPlaces: 2,
    symbolPosition: 'before',
    thousandsSeparator: ',',
    decimalSeparator: '.',
  },
  JPY: {
    code: 'JPY',
    symbol: '¥',
    name: 'Japanese Yen',
    decimalPlaces: 0,
    symbolPosition: 'before',
    thousandsSeparator: ',',
    decimalSeparator: '.',
  },
  AUD: {
    code: 'AUD',
    symbol: 'A$',
    name: 'Australian Dollar',
    decimalPlaces: 2,
    symbolPosition: 'before',
    thousandsSeparator: ',',
    decimalSeparator: '.',
  },
  CAD: {
    code: 'CAD',
    symbol: 'C$',
    name: 'Canadian Dollar',
    decimalPlaces: 2,
    symbolPosition: 'before',
    thousandsSeparator: ',',
    decimalSeparator: '.',
  },
  CHF: {
    code: 'CHF',
    symbol: 'CHF',
    name: 'Swiss Franc',
    decimalPlaces: 2,
    symbolPosition: 'before',
    thousandsSeparator: "'",
    decimalSeparator: '.',
  },
  CNY: {
    code: 'CNY',
    symbol: '¥',
    name: 'Chinese Yuan',
    decimalPlaces: 2,
    symbolPosition: 'before',
    thousandsSeparator: ',',
    decimalSeparator: '.',
  },
  AED: {
    code: 'AED',
    symbol: 'د.إ',
    name: 'UAE Dirham',
    decimalPlaces: 2,
    symbolPosition: 'after',
    thousandsSeparator: ',',
    decimalSeparator: '.',
  },
};

// ============================================================================
// Theme Types
// ============================================================================

/**
 * Theme mode for the application.
 * 'system' follows the device's theme preference.
 */
export type Theme = 'light' | 'dark' | 'system';

/**
 * Color scheme values for theming.
 */
export interface ThemeColors {
  primary: string;
  primaryLight: string;
  primaryDark: string;
  secondary: string;
  accent: string;
  background: string;
  surface: string;
  surfaceVariant: string;
  error: string;
  errorContainer: string;
  warning: string;
  warningContainer: string;
  success: string;
  successContainer: string;
  info: string;
  infoContainer: string;
  text: string;
  textSecondary: string;
  textDisabled: string;
  textInverse: string;
  border: string;
  borderLight: string;
  divider: string;
  shadow: string;
  overlay: string;
  ripple: string;
}

// ============================================================================
// Transaction Types
// ============================================================================

/**
 * Payment methods supported for transactions.
 */
export type PaymentMethod =
  | 'cash'
  | 'upi'
  | 'card'
  | 'debit_card'
  | 'credit_card'
  | 'bank_transfer'
  | 'neft'
  | 'rtgs'
  | 'imps'
  | 'wallet'
  | 'cheque'
  | 'auto_debit'
  | 'other';

/**
 * Source of transaction entry.
 */
export type TransactionSource =
  | 'manual'
  | 'voice'
  | 'screenshot'
  | 'notification'
  | 'sms'
  | 'import'
  | 'recurring'
  | 'api';

/**
 * Transaction type enum.
 */
export type TransactionType = 'expense' | 'income' | 'transfer';

// ============================================================================
// Result Types
// ============================================================================

/**
 * Success result type for operations.
 */
export interface Success<T> {
  readonly success: true;
  readonly data: T;
}

/**
 * Error result type for operations.
 */
export interface Failure<E> {
  readonly success: false;
  readonly error: E;
}

/**
 * Discriminated union for operation results.
 * Use this instead of throwing exceptions for expected error cases.
 * @example
 * function divide(a: number, b: number): Result<number, 'DIVISION_BY_ZERO'> {
 *   if (b === 0) return { success: false, error: 'DIVISION_BY_ZERO' };
 *   return { success: true, data: a / b };
 * }
 */
export type Result<T, E = Error> = Success<T> | Failure<E>;

/**
 * Helper function to create a success result.
 */
export function success<T>(data: T): Success<T> {
  return { success: true, data };
}

/**
 * Helper function to create a failure result.
 */
export function failure<E>(error: E): Failure<E> {
  return { success: false, error };
}

/**
 * Check if a result is a success.
 */
export function isSuccess<T, E>(result: Result<T, E>): result is Success<T> {
  return result.success;
}

/**
 * Check if a result is a failure.
 */
export function isFailure<T, E>(result: Result<T, E>): result is Failure<E> {
  return !result.success;
}

// ============================================================================
// Async State Types
// ============================================================================

/**
 * Standard async state for data fetching operations.
 * Represents the three states: loading, success, and error.
 */
export interface AsyncState<T> {
  readonly isLoading: boolean;
  readonly data: T | null;
  readonly error: Error | null;
  readonly lastFetchedAt: Timestamp | null;
}

/**
 * Create initial async state.
 */
export function createInitialAsyncState<T>(): AsyncState<T> {
  return {
    isLoading: false,
    data: null,
    error: null,
    lastFetchedAt: null,
  };
}

/**
 * Create loading async state.
 */
export function createLoadingAsyncState<T>(currentData?: T | null): AsyncState<T> {
  return {
    isLoading: true,
    data: currentData ?? null,
    error: null,
    lastFetchedAt: null,
  };
}

/**
 * Create success async state.
 */
export function createSuccessAsyncState<T>(data: T): AsyncState<T> {
  return {
    isLoading: false,
    data,
    error: null,
    lastFetchedAt: Date.now() as Timestamp,
  };
}

/**
 * Create error async state.
 */
export function createErrorAsyncState<T>(error: Error, currentData?: T | null): AsyncState<T> {
  return {
    isLoading: false,
    data: currentData ?? null,
    error,
    lastFetchedAt: null,
  };
}

// ============================================================================
// Pagination Types
// ============================================================================

/**
 * Pagination state for list queries.
 */
export interface Pagination {
  readonly page: number;
  readonly limit: number;
  readonly total: number;
  readonly totalPages: number;
  readonly hasMore: boolean;
  readonly hasPrevious: boolean;
}

/**
 * Paginated response wrapper.
 */
export interface PaginatedResponse<T> {
  readonly items: readonly T[];
  readonly pagination: Pagination;
}

/**
 * Pagination request parameters.
 */
export interface PaginationParams {
  readonly page?: number;
  readonly limit?: number;
  readonly cursor?: string;
}

/**
 * Create pagination from total count.
 */
export function createPagination(page: number, limit: number, total: number): Pagination {
  const totalPages = Math.ceil(total / limit);
  return {
    page,
    limit,
    total,
    totalPages,
    hasMore: page < totalPages,
    hasPrevious: page > 1,
  };
}

// ============================================================================
// Sort & Filter Types
// ============================================================================

/**
 * Sort direction.
 */
export type SortDirection = 'asc' | 'desc';

/**
 * Sort configuration.
 */
export interface SortConfig<T extends string = string> {
  readonly field: T;
  readonly direction: SortDirection;
}

/**
 * Filter operator for queries.
 */
export type FilterOperator =
  | 'eq'
  | 'neq'
  | 'gt'
  | 'gte'
  | 'lt'
  | 'lte'
  | 'in'
  | 'nin'
  | 'contains'
  | 'startsWith'
  | 'endsWith'
  | 'between';

/**
 * Filter condition.
 */
export interface FilterCondition<T = unknown> {
  readonly field: string;
  readonly operator: FilterOperator;
  readonly value: T;
}

// ============================================================================
// Date & Time Types
// ============================================================================

/**
 * Date range for filtering.
 */
export interface DateRange {
  readonly start: ISODateString;
  readonly end: ISODateString;
}

/**
 * Time format preference.
 */
export type TimeFormat = '12h' | '24h';

/**
 * Date format preference.
 */
export type DateFormat = 'DD/MM/YYYY' | 'MM/DD/YYYY' | 'YYYY-MM-DD';

/**
 * Week start day (0 = Sunday, 1 = Monday, 6 = Saturday).
 */
export type WeekStartDay = 0 | 1 | 6;

/**
 * Number format preference for locale-specific formatting.
 */
export type NumberFormat = 'indian' | 'international';

// ============================================================================
// Validation Types
// ============================================================================

/**
 * Validation error structure.
 */
export interface ValidationError {
  readonly field: string;
  readonly message: string;
  readonly code: string;
}

/**
 * Validation result type.
 */
export type ValidationResult = Result<void, ValidationError[]>;

// ============================================================================
// Utility Types
// ============================================================================

/**
 * Make all properties of T optional recursively.
 */
export type DeepPartial<T> = {
  [P in keyof T]?: T[P] extends object ? DeepPartial<T[P]> : T[P];
};

/**
 * Make all properties of T required recursively.
 */
export type DeepRequired<T> = {
  [P in keyof T]-?: T[P] extends object ? DeepRequired<T[P]> : T[P];
};

/**
 * Make all properties of T readonly recursively.
 */
export type DeepReadonly<T> = {
  readonly [P in keyof T]: T[P] extends object ? DeepReadonly<T[P]> : T[P];
};

/**
 * Extract non-function properties from T.
 */
export type DataOnly<T> = {
  [K in keyof T as T[K] extends Function ? never : K]: T[K];
};

/**
 * Make specified keys K of T required.
 */
export type RequireKeys<T, K extends keyof T> = T & Required<Pick<T, K>>;

/**
 * Make specified keys K of T optional.
 */
export type OptionalKeys<T, K extends keyof T> = Omit<T, K> & Partial<Pick<T, K>>;

/**
 * Extract keys of T that have values of type V.
 */
export type KeysOfType<T, V> = {
  [K in keyof T]: T[K] extends V ? K : never;
}[keyof T];

/**
 * Non-empty array type.
 */
export type NonEmptyArray<T> = [T, ...T[]];

/**
 * Nullable type helper.
 */
export type Nullable<T> = T | null;

/**
 * Maybe type helper (nullable and undefined).
 */
export type Maybe<T> = T | null | undefined;

/**
 * Exact type helper to prevent excess properties.
 */
export type Exact<T, Shape> = T extends Shape
  ? Exclude<keyof T, keyof Shape> extends never
    ? T
    : never
  : never;
