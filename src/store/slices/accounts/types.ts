/**
 * Account Store Types for Elephinance.
 * DTOs and utility types for account management.
 */

import type { Currency, ISODateString, AccountType } from '../../../types';

// ============================================================================
// DTO Types
// ============================================================================

/**
 * Data for creating a new account.
 */
export interface CreateAccountDTO {
  /** Display name (required) */
  readonly name: string;
  /** Account type (required) */
  readonly type: AccountType;
  /** Initial balance (defaults to 0) */
  readonly balance?: number;
  /** Currency (defaults to user's currency) */
  readonly currency?: Currency;
  /** Credit limit for credit cards */
  readonly creditLimit?: number;
  /** Bill due date for credit cards (1-31) */
  readonly dueDate?: number;
  /** Bank name */
  readonly bankName?: string;
  /** Last 4 digits of card/account number */
  readonly last4Digits?: string;
  /** Display color (hex) */
  readonly color?: string;
  /** Icon identifier */
  readonly icon?: string;
  /** Whether account is active */
  readonly isActive?: boolean;
  /** Whether to include in total balance */
  readonly includeInTotal?: boolean;
}

/**
 * Data for updating an existing account.
 */
export type UpdateAccountDTO = Partial<CreateAccountDTO>;

/**
 * Account with computed fields for display.
 */
export interface AccountWithMeta {
  readonly id: string;
  readonly name: string;
  readonly type: AccountType;
  readonly balance: number;
  readonly currency: Currency;
  /** Formatted balance string */
  readonly formattedBalance: string;
  /** Available credit (for credit cards) */
  readonly availableCredit: number | null;
  /** Credit utilization percentage */
  readonly creditUtilization: number | null;
  /** Whether balance is negative */
  readonly isNegative: boolean;
  /** Whether near credit limit (>80%) */
  readonly isNearLimit: boolean;
}

// ============================================================================
// Balance Operation Types
// ============================================================================

/**
 * Balance operation type.
 */
export type BalanceOperation = 'add' | 'subtract' | 'set';

/**
 * Balance change reason.
 * Must match AccountBalanceChangedPayload.reason in store.ts
 */
export type BalanceChangeReason =
  | 'expense'
  | 'income'
  | 'transfer'
  | 'adjustment';

/**
 * Balance change record for history.
 */
export interface BalanceChange {
  readonly accountId: string;
  readonly previousBalance: number;
  readonly newBalance: number;
  readonly difference: number;
  readonly reason: BalanceChangeReason;
  readonly referenceId: string | null;
  readonly timestamp: number;
}

// ============================================================================
// Transfer Types
// ============================================================================

/**
 * Transfer between accounts.
 */
export interface AccountTransfer {
  readonly fromAccountId: string;
  readonly toAccountId: string;
  readonly amount: number;
  readonly date: ISODateString;
  readonly notes?: string;
}

// ============================================================================
// Summary Types
// ============================================================================

/**
 * Account summary by type.
 */
export interface AccountTypeSummary {
  readonly type: AccountType;
  readonly count: number;
  readonly totalBalance: number;
  readonly accounts: string[];
}

/**
 * Overall account summary.
 */
export interface AccountSummary {
  readonly totalBalance: number;
  readonly totalAssets: number;
  readonly totalLiabilities: number;
  readonly netWorth: number;
  readonly accountCount: number;
  readonly activeAccountCount: number;
  readonly byType: AccountTypeSummary[];
}

// ============================================================================
// Constants
// ============================================================================

/**
 * Default colors for account types.
 */
export const DEFAULT_ACCOUNT_COLORS: Record<AccountType, string> = {
  savings: '#10B981', // Green
  current: '#3B82F6', // Blue
  cash: '#F59E0B', // Amber
  credit_card: '#EF4444', // Red
  wallet: '#8B5CF6', // Purple
  loan: '#EC4899', // Pink
};

/**
 * Default icons for account types.
 */
export const DEFAULT_ACCOUNT_ICONS: Record<AccountType, string> = {
  savings: 'piggy-bank',
  current: 'bank',
  cash: 'cash',
  credit_card: 'credit-card',
  wallet: 'wallet',
  loan: 'hand-coin',
};

/**
 * Account type display names.
 */
export const ACCOUNT_TYPE_NAMES: Record<AccountType, string> = {
  savings: 'Savings Account',
  current: 'Current Account',
  cash: 'Cash',
  credit_card: 'Credit Card',
  wallet: 'Wallet',
  loan: 'Loan Account',
};

/**
 * Whether account type is a liability (negative balance is normal).
 */
export const IS_LIABILITY_TYPE: Record<AccountType, boolean> = {
  savings: false,
  current: false,
  cash: false,
  credit_card: true,
  wallet: false,
  loan: true,
};

// ============================================================================
// Utility Functions
// ============================================================================

/**
 * Generate a unique account ID.
 */
export function generateAccountId(): string {
  const timestamp = Date.now().toString(36);
  const random = Math.random().toString(36).substring(2, 8);
  return `acc_${timestamp}${random}`;
}

/**
 * Get default color for account type.
 */
export function getDefaultAccountColor(type: AccountType): string {
  return DEFAULT_ACCOUNT_COLORS[type];
}

/**
 * Get default icon for account type.
 */
export function getDefaultAccountIcon(type: AccountType): string {
  return DEFAULT_ACCOUNT_ICONS[type];
}

/**
 * Check if account type is a liability.
 */
export function isLiabilityAccount(type: AccountType): boolean {
  return IS_LIABILITY_TYPE[type];
}

/**
 * Calculate available credit for credit card.
 */
export function calculateAvailableCredit(
  balance: number,
  creditLimit: number | null
): number | null {
  if (creditLimit === null) return null;
  // For credit cards, balance is usually negative (amount owed)
  // Available credit = limit - amount owed
  return creditLimit + balance; // balance is negative, so this adds
}

/**
 * Calculate credit utilization percentage.
 */
export function calculateCreditUtilization(
  balance: number,
  creditLimit: number | null
): number | null {
  if (creditLimit === null || creditLimit === 0) return null;
  // Amount used / limit * 100
  const used = Math.abs(balance);
  return (used / creditLimit) * 100;
}

/**
 * Format balance with currency symbol.
 */
export function formatBalance(
  balance: number,
  currencySymbol: string,
  showSign: boolean = false
): string {
  const absBalance = Math.abs(balance);
  const formatted = absBalance.toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  if (showSign) {
    const sign = balance < 0 ? '-' : '+';
    return `${sign}${currencySymbol}${formatted}`;
  }

  return balance < 0
    ? `-${currencySymbol}${formatted}`
    : `${currencySymbol}${formatted}`;
}

/**
 * Validate account data.
 */
export function validateAccountData(
  data: CreateAccountDTO
): { valid: boolean; errors: string[] } {
  const errors: string[] = [];

  if (!data.name || data.name.trim().length === 0) {
    errors.push('Account name is required');
  }

  if (!data.type) {
    errors.push('Account type is required');
  }

  if (data.creditLimit !== undefined && data.creditLimit < 0) {
    errors.push('Credit limit cannot be negative');
  }

  if (data.dueDate !== undefined && (data.dueDate < 1 || data.dueDate > 31)) {
    errors.push('Due date must be between 1 and 31');
  }

  if (data.last4Digits !== undefined && !/^\d{4}$/.test(data.last4Digits)) {
    errors.push('Last 4 digits must be exactly 4 numbers');
  }

  if (data.color !== undefined && !/^#[0-9A-Fa-f]{6}$/.test(data.color)) {
    errors.push('Color must be a valid hex color (e.g., #FF0000)');
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}
