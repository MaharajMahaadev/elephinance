/**
 * Bill Store Types for Elephinance.
 * DTOs and utility types for bill management.
 */

import type { Currency, ISODateString } from '../../../types';

// ============================================================================
// DTO Types
// ============================================================================

/**
 * Data for creating a new bill.
 */
export interface CreateBillDTO {
  /** Bill name (required) */
  readonly name: string;
  /** Fixed amount if known */
  readonly amount?: number;
  /** Estimated amount for variable bills */
  readonly estimatedAmount?: number;
  /** Whether bill amount varies */
  readonly isVariable?: boolean;
  /** Day of month when due (1-31) */
  readonly dueDay: number;
  /** Category ID */
  readonly categoryId: string;
  /** Default payment account ID */
  readonly accountId?: string;
  /** Days before due date to remind */
  readonly reminderDays?: number[];
  /** Whether bill is on autopay */
  readonly autoPay?: boolean;
  /** Additional notes */
  readonly notes?: string;
}

/**
 * Data for updating an existing bill.
 */
export type UpdateBillDTO = Partial<CreateBillDTO>;

/**
 * Data for recording a bill payment.
 */
export interface CreateBillPaymentDTO {
  /** Payment amount (required) */
  readonly amount: number;
  /** Payment date */
  readonly date?: ISODateString;
  /** Payment account ID */
  readonly accountId: string;
  /** Additional notes */
  readonly notes?: string;
}

/**
 * Bill with computed fields for display.
 */
export interface BillWithMeta {
  readonly id: string;
  readonly name: string;
  readonly amount: number | null;
  readonly estimatedAmount: number | null;
  readonly isVariable: boolean;
  readonly dueDay: number;
  readonly categoryId: string;
  /** Formatted amount string */
  readonly formattedAmount: string;
  /** Days until due */
  readonly daysUntilDue: number;
  /** Whether bill is due soon (within 7 days) */
  readonly isDueSoon: boolean;
  /** Whether bill is overdue */
  readonly isOverdue: boolean;
  /** Next due date */
  readonly nextDueDate: ISODateString;
  /** Whether bill was paid this month */
  readonly isPaidThisMonth: boolean;
}

// ============================================================================
// Analytics Types
// ============================================================================

/**
 * Bill summary by category.
 */
export interface BillCategoryTotal {
  readonly categoryId: string;
  readonly count: number;
  readonly totalAmount: number;
  readonly totalEstimated: number;
}

/**
 * Bill payment history summary.
 */
export interface BillPaymentSummary {
  readonly billId: string;
  readonly billName: string;
  readonly totalPaid: number;
  readonly paymentCount: number;
  readonly averagePayment: number;
  readonly lastPaymentDate: ISODateString | null;
  readonly lastPaymentAmount: number | null;
}

/**
 * Monthly bills summary.
 */
export interface MonthlyBillsSummary {
  readonly totalDue: number;
  readonly totalPaid: number;
  readonly totalRemaining: number;
  readonly billCount: number;
  readonly paidCount: number;
  readonly upcomingCount: number;
  readonly overdueCount: number;
}

/**
 * Upcoming bill info.
 */
export interface UpcomingBill {
  readonly billId: string;
  readonly name: string;
  readonly amount: number | null;
  readonly estimatedAmount: number | null;
  readonly dueDate: ISODateString;
  readonly daysUntil: number;
  readonly isAutoPay: boolean;
}

// ============================================================================
// Constants
// ============================================================================

/**
 * Default reminder days before due date.
 */
export const DEFAULT_BILL_REMINDER_DAYS: readonly number[] = [7, 3, 1];

// ============================================================================
// Utility Functions
// ============================================================================

/**
 * Generate a unique bill ID.
 */
export function generateBillId(): string {
  const timestamp = Date.now().toString(36);
  const random = Math.random().toString(36).substring(2, 8);
  return `bill_${timestamp}${random}`;
}

/**
 * Generate a unique bill payment ID.
 */
export function generateBillPaymentId(): string {
  const timestamp = Date.now().toString(36);
  const random = Math.random().toString(36).substring(2, 8);
  return `bpay_${timestamp}${random}`;
}

/**
 * Get today's date as ISO string.
 */
export function getTodayDate(): ISODateString {
  return new Date().toISOString().split('T')[0] as ISODateString;
}

/**
 * Calculate next due date from due day.
 */
export function calculateNextDueDate(dueDay: number): ISODateString {
  const now = new Date();
  const currentDay = now.getDate();
  const currentMonth = now.getMonth();
  const currentYear = now.getFullYear();

  let nextDate: Date;
  if (currentDay <= dueDay) {
    // Due this month
    nextDate = new Date(currentYear, currentMonth, dueDay);
  } else {
    // Due next month
    nextDate = new Date(currentYear, currentMonth + 1, dueDay);
  }

  return nextDate.toISOString().split('T')[0] as ISODateString;
}

/**
 * Calculate days until due date.
 */
export function calculateDaysUntilDue(dueDay: number): number {
  const nextDueDate = calculateNextDueDate(dueDay);
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  const dueDate = new Date(nextDueDate);
  const diffTime = dueDate.getTime() - now.getTime();
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
}

/**
 * Check if bill is due soon (within specified days).
 */
export function isBillDueSoon(dueDay: number, withinDays: number = 7): boolean {
  const daysUntil = calculateDaysUntilDue(dueDay);
  return daysUntil >= 0 && daysUntil <= withinDays;
}

/**
 * Check if bill is overdue.
 * A bill is overdue if it hasn't been paid this month and we're past the due day.
 */
export function isBillOverdue(
  dueDay: number,
  lastPaidDate: ISODateString | null
): boolean {
  const now = new Date();
  const currentDay = now.getDate();
  const currentMonth = now.getMonth();
  const currentYear = now.getFullYear();

  // If we haven't passed the due day this month, it's not overdue
  if (currentDay <= dueDay) return false;

  // If never paid, it's overdue
  if (!lastPaidDate) return true;

  // Check if paid this month
  const paidDate = new Date(lastPaidDate);
  const paidThisMonth =
    paidDate.getMonth() === currentMonth && paidDate.getFullYear() === currentYear;

  return !paidThisMonth;
}

/**
 * Check if bill was paid this month.
 */
export function wasPaidThisMonth(lastPaidDate: ISODateString | null): boolean {
  if (!lastPaidDate) return false;

  const now = new Date();
  const paidDate = new Date(lastPaidDate);

  return (
    paidDate.getMonth() === now.getMonth() &&
    paidDate.getFullYear() === now.getFullYear()
  );
}

/**
 * Get effective bill amount (fixed or estimated).
 */
export function getEffectiveAmount(
  amount: number | null,
  estimatedAmount: number | null
): number {
  return amount ?? estimatedAmount ?? 0;
}

/**
 * Format bill amount with currency symbol.
 */
export function formatBillAmount(
  amount: number | null,
  estimatedAmount: number | null,
  currencySymbol: string
): string {
  const effectiveAmount = getEffectiveAmount(amount, estimatedAmount);
  const formatted = effectiveAmount.toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  if (amount === null && estimatedAmount !== null) {
    return `~${currencySymbol}${formatted}`;
  }

  return `${currencySymbol}${formatted}`;
}

/**
 * Validate bill data.
 */
export function validateBillData(
  data: CreateBillDTO
): { valid: boolean; errors: string[] } {
  const errors: string[] = [];

  if (!data.name || data.name.trim().length === 0) {
    errors.push('Bill name is required');
  }

  if (data.amount !== undefined && data.amount < 0) {
    errors.push('Amount cannot be negative');
  }

  if (data.estimatedAmount !== undefined && data.estimatedAmount < 0) {
    errors.push('Estimated amount cannot be negative');
  }

  if (!data.dueDay || data.dueDay < 1 || data.dueDay > 31) {
    errors.push('Due day must be between 1 and 31');
  }

  if (!data.categoryId) {
    errors.push('Category is required');
  }

  return {
    valid: errors.length === 0,
    errors,
  };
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
