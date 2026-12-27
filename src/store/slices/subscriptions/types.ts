/**
 * Subscription Store Types for Elephinance.
 * DTOs and utility types for subscription management.
 */

import type { Currency, ISODateString, SubscriptionCycle, SubscriptionStatus } from '../../../types';

// ============================================================================
// DTO Types
// ============================================================================

/**
 * Data for creating a new subscription.
 */
export interface CreateSubscriptionDTO {
  /** Subscription name (required) */
  readonly name: string;
  /** Amount per billing cycle (required) */
  readonly amount: number;
  /** Billing cycle (required) */
  readonly cycle: SubscriptionCycle;
  /** Day of month for billing (1-31) */
  readonly billingDay: number;
  /** Category ID */
  readonly categoryId: string;
  /** Payment account ID */
  readonly accountId: string;
  /** Currency (defaults to user's currency) */
  readonly currency?: Currency;
  /** Start date */
  readonly startDate?: ISODateString;
  /** Days before renewal to send reminder */
  readonly reminderDays?: number[];
  /** Whether subscription auto-renews */
  readonly autoRenew?: boolean;
  /** Additional notes */
  readonly notes?: string;
  /** URL to service logo */
  readonly logoUrl?: string;
  /** URL to service website */
  readonly websiteUrl?: string;
  /** URL to cancel subscription */
  readonly cancellationUrl?: string;
}

/**
 * Data for updating an existing subscription.
 */
export type UpdateSubscriptionDTO = Partial<CreateSubscriptionDTO>;

/**
 * Subscription with computed fields for display.
 */
export interface SubscriptionWithMeta {
  readonly id: string;
  readonly name: string;
  readonly amount: number;
  readonly currency: Currency;
  readonly cycle: SubscriptionCycle;
  readonly status: SubscriptionStatus;
  /** Formatted amount string */
  readonly formattedAmount: string;
  /** Monthly equivalent cost */
  readonly monthlyCost: number;
  /** Yearly equivalent cost */
  readonly yearlyCost: number;
  /** Days until next renewal */
  readonly daysUntilRenewal: number;
  /** Whether renewal is upcoming (within 7 days) */
  readonly isUpcoming: boolean;
  /** Whether subscription is overdue for renewal */
  readonly isOverdue: boolean;
}

// ============================================================================
// Analytics Types
// ============================================================================

/**
 * Subscription summary by category.
 */
export interface SubscriptionCategoryTotal {
  readonly categoryId: string;
  readonly count: number;
  readonly monthlyTotal: number;
  readonly yearlyTotal: number;
}

/**
 * Subscription costs summary.
 */
export interface SubscriptionCostSummary {
  readonly totalMonthly: number;
  readonly totalYearly: number;
  readonly activeCount: number;
  readonly pausedCount: number;
  readonly cancelledCount: number;
  readonly upcomingRenewals: number;
  readonly byCategory: readonly SubscriptionCategoryTotal[];
}

/**
 * Upcoming renewal info.
 */
export interface UpcomingRenewal {
  readonly subscriptionId: string;
  readonly name: string;
  readonly amount: number;
  readonly renewalDate: ISODateString;
  readonly daysUntil: number;
}

// ============================================================================
// Constants
// ============================================================================

/**
 * Default reminder days before renewal.
 */
export const DEFAULT_REMINDER_DAYS: readonly number[] = [7, 3, 1];

/**
 * Cycle to months multiplier for calculations.
 */
export const CYCLE_TO_MONTHS: Record<SubscriptionCycle, number> = {
  weekly: 1 / 4.33, // ~0.23 months
  monthly: 1,
  quarterly: 3,
  yearly: 12,
};

/**
 * Cycle display names.
 */
export const CYCLE_NAMES: Record<SubscriptionCycle, string> = {
  weekly: 'Weekly',
  monthly: 'Monthly',
  quarterly: 'Quarterly',
  yearly: 'Yearly',
};

/**
 * Status display names.
 */
export const STATUS_NAMES: Record<SubscriptionStatus, string> = {
  active: 'Active',
  paused: 'Paused',
  cancelled: 'Cancelled',
  expired: 'Expired',
};

// ============================================================================
// Utility Functions
// ============================================================================

/**
 * Generate a unique subscription ID.
 */
export function generateSubscriptionId(): string {
  const timestamp = Date.now().toString(36);
  const random = Math.random().toString(36).substring(2, 8);
  return `sub_${timestamp}${random}`;
}

/**
 * Calculate monthly cost from subscription.
 */
export function calculateMonthlyCost(amount: number, cycle: SubscriptionCycle): number {
  const multiplier = CYCLE_TO_MONTHS[cycle];
  return amount / multiplier;
}

/**
 * Calculate yearly cost from subscription.
 */
export function calculateYearlyCost(amount: number, cycle: SubscriptionCycle): number {
  return calculateMonthlyCost(amount, cycle) * 12;
}

/**
 * Calculate next renewal date from billing day and cycle.
 */
export function calculateNextRenewal(
  billingDay: number,
  cycle: SubscriptionCycle,
  lastRenewal?: ISODateString | null
): ISODateString {
  const now = new Date();
  let nextDate: Date;

  if (lastRenewal) {
    const lastDate = new Date(lastRenewal);
    nextDate = new Date(lastDate);

    switch (cycle) {
      case 'weekly':
        nextDate.setDate(nextDate.getDate() + 7);
        break;
      case 'monthly':
        nextDate.setMonth(nextDate.getMonth() + 1);
        break;
      case 'quarterly':
        nextDate.setMonth(nextDate.getMonth() + 3);
        break;
      case 'yearly':
        nextDate.setFullYear(nextDate.getFullYear() + 1);
        break;
    }
  } else {
    // Calculate from billing day
    nextDate = new Date(now.getFullYear(), now.getMonth(), billingDay);

    // If billing day has passed this month, move to next period
    if (nextDate <= now) {
      switch (cycle) {
        case 'weekly':
          nextDate.setDate(nextDate.getDate() + 7);
          break;
        case 'monthly':
          nextDate.setMonth(nextDate.getMonth() + 1);
          break;
        case 'quarterly':
          nextDate.setMonth(nextDate.getMonth() + 3);
          break;
        case 'yearly':
          nextDate.setFullYear(nextDate.getFullYear() + 1);
          break;
      }
    }
  }

  return nextDate.toISOString().split('T')[0] as ISODateString;
}

/**
 * Calculate days until next renewal.
 */
export function calculateDaysUntilRenewal(nextRenewal: ISODateString): number {
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  const renewalDate = new Date(nextRenewal);
  const diffTime = renewalDate.getTime() - now.getTime();
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
}

/**
 * Check if subscription renewal is upcoming (within specified days).
 */
export function isRenewalUpcoming(nextRenewal: ISODateString, withinDays: number = 7): boolean {
  const daysUntil = calculateDaysUntilRenewal(nextRenewal);
  return daysUntil >= 0 && daysUntil <= withinDays;
}

/**
 * Check if subscription is overdue for renewal.
 */
export function isRenewalOverdue(nextRenewal: ISODateString): boolean {
  return calculateDaysUntilRenewal(nextRenewal) < 0;
}

/**
 * Format subscription cycle for display.
 */
export function formatCycle(cycle: SubscriptionCycle): string {
  return CYCLE_NAMES[cycle];
}

/**
 * Format subscription status for display.
 */
export function formatStatus(status: SubscriptionStatus): string {
  return STATUS_NAMES[status];
}

/**
 * Get today's date as ISO string.
 */
export function getTodayDate(): ISODateString {
  return new Date().toISOString().split('T')[0] as ISODateString;
}

/**
 * Validate subscription data.
 */
export function validateSubscriptionData(
  data: CreateSubscriptionDTO
): { valid: boolean; errors: string[] } {
  const errors: string[] = [];

  if (!data.name || data.name.trim().length === 0) {
    errors.push('Subscription name is required');
  }

  if (!data.amount || data.amount <= 0) {
    errors.push('Amount must be a positive number');
  }

  if (!data.cycle) {
    errors.push('Billing cycle is required');
  }

  if (!data.billingDay || data.billingDay < 1 || data.billingDay > 31) {
    errors.push('Billing day must be between 1 and 31');
  }

  if (!data.categoryId) {
    errors.push('Category is required');
  }

  if (!data.accountId) {
    errors.push('Account is required');
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}
