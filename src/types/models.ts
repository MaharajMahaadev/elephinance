/**
 * Domain entity types for the Elephinance application.
 * These types represent the core business objects stored in the database.
 */

import type {
  Currency,
  ISODateString,
  PaymentMethod,
  TransactionSource,
  DateFormat,
  TimeFormat,
  WeekStartDay,
  NumberFormat,
} from './common';

// ============================================================================
// Location Type
// ============================================================================

/**
 * Geographic location with coordinates and display name.
 */
export interface Location {
  readonly lat: number;
  readonly lng: number;
  readonly name: string;
}

// ============================================================================
// Split & Sharing Types
// ============================================================================

/**
 * Details of how an expense is split among participants.
 */
export interface SplitDetail {
  /** User ID if registered user, null for external participants */
  readonly userId: string | null;
  /** Email for external participants */
  readonly email: string | null;
  /** Display name of the participant */
  readonly name: string;
  /** Amount owed by this participant */
  readonly amount: number;
  /** Percentage of total (alternative to fixed amount) */
  readonly percentage: number | null;
  /** Whether this participant has paid their share */
  readonly isPaid: boolean;
  /** Date when payment was received */
  readonly paidDate: ISODateString | null;
}

/**
 * Shared expense record for tracking expenses shared with others.
 */
export interface SharedExpense {
  readonly id: string;
  readonly expenseId: string;
  /** User ID or email of person expense is shared with */
  readonly sharedWith: string;
  /** Type of sharing: view-only or split cost */
  readonly shareType: 'view' | 'split';
  /** Amount if split type */
  readonly splitAmount: number | null;
  /** Current status of the share */
  readonly status: 'pending' | 'accepted' | 'rejected' | 'settled';
  readonly createdAt: ISODateString;
  readonly settledAt: ISODateString | null;
}

// ============================================================================
// Expense Entity
// ============================================================================

/**
 * Expense transaction representing money spent.
 */
export interface Expense {
  readonly id: string;
  /** Amount spent (always positive) */
  readonly amount: number;
  /** Account balance after this transaction (captured at creation time) */
  readonly balanceAfter: number;
  /** Currency of the transaction */
  readonly currency: Currency;
  /** Merchant or vendor name as entered */
  readonly merchant: string;
  /** Normalized merchant name (lowercase, trimmed) for matching */
  readonly merchantNormalized: string;
  /** Category ID */
  readonly category: string;
  /** Subcategory ID (optional) */
  readonly subcategory: string | null;
  /** Date of expense (YYYY-MM-DD) */
  readonly date: ISODateString;
  /** Time of expense (HH:mm) */
  readonly time: string;
  /** Account from which expense was made */
  readonly accountId: string;
  /** Group ID if this is a group expense */
  readonly groupId: string | null;
  /** Additional notes */
  readonly notes: string | null;
  /** Tags for categorization */
  readonly tags: readonly string[];
  /** How the payment was made */
  readonly paymentMethod: PaymentMethod;
  /** How the expense was entered */
  readonly source: TransactionSource;
  /** Path to receipt/image if attached */
  readonly imagePath: string | null;
  /** Location where expense was made */
  readonly location: Location | null;
  /** Whether this is a recurring expense */
  readonly isRecurring: boolean;
  /** ID of recurring rule if recurring */
  readonly recurringRuleId: string | null;
  /** Whether expense is shared with others */
  readonly isShared: boolean;
  /** Split details if shared */
  readonly splitDetails: readonly SplitDetail[] | null;
  readonly createdAt: ISODateString;
  readonly updatedAt: ISODateString;
  /** Soft delete timestamp */
  readonly deletedAt: ISODateString | null;
}

// ============================================================================
// Account Entity
// ============================================================================

/**
 * Account types supported by the application.
 */
export type AccountType =
  | 'savings'
  | 'current'
  | 'cash'
  | 'credit_card'
  | 'wallet'
  | 'loan';

/**
 * Financial account for tracking balances.
 */
export interface Account {
  readonly id: string;
  /** Display name of the account */
  readonly name: string;
  /** Type of account */
  readonly type: AccountType;
  /** Current balance (can be negative for credit cards/loans) */
  readonly balance: number;
  /** Currency of the account */
  readonly currency: Currency;
  /** Credit limit for credit cards */
  readonly creditLimit: number | null;
  /** Bill due date for credit cards (1-31) */
  readonly dueDate: number | null;
  /** Bank name for bank accounts */
  readonly bankName: string | null;
  /** Last 4 digits of card/account number */
  readonly last4Digits: string | null;
  /** Color for UI display (hex) */
  readonly color: string;
  /** Icon identifier */
  readonly icon: string;
  /** Whether account is active */
  readonly isActive: boolean;
  /** Whether to include in total balance calculation */
  readonly includeInTotal: boolean;
  /** Sort order for display */
  readonly sortOrder: number;
  readonly createdAt: ISODateString;
  readonly updatedAt: ISODateString;
  /** Soft delete timestamp */
  readonly deletedAt: ISODateString | null;
}

// ============================================================================
// Subscription Entity
// ============================================================================

/**
 * Billing cycle for subscriptions.
 */
export type SubscriptionCycle = 'weekly' | 'monthly' | 'quarterly' | 'yearly';

/**
 * Subscription status.
 */
export type SubscriptionStatus = 'active' | 'paused' | 'cancelled' | 'expired';

/**
 * Recurring subscription for services.
 */
export interface Subscription {
  readonly id: string;
  /** Service name (e.g., Netflix, Spotify) */
  readonly name: string;
  /** Subscription amount per cycle */
  readonly amount: number;
  /** Currency */
  readonly currency: Currency;
  /** Billing cycle */
  readonly cycle: SubscriptionCycle;
  /** Day of month/week when billed (1-31 for monthly) */
  readonly billingDay: number;
  /** When subscription started */
  readonly startDate: ISODateString;
  /** Next renewal date */
  readonly nextRenewal: ISODateString;
  /** Last renewal date */
  readonly lastRenewal: ISODateString | null;
  /** Category ID */
  readonly categoryId: string;
  /** Account used for payment */
  readonly accountId: string;
  /** Current status */
  readonly status: SubscriptionStatus;
  /** Days before renewal to send reminder */
  readonly reminderDays: readonly number[];
  /** Whether subscription auto-renews */
  readonly autoRenew: boolean;
  /** Additional notes */
  readonly notes: string | null;
  /** URL to service logo */
  readonly logoUrl: string | null;
  /** URL to service website */
  readonly websiteUrl: string | null;
  /** URL to cancel subscription */
  readonly cancellationUrl: string | null;
  readonly createdAt: ISODateString;
  readonly updatedAt: ISODateString;
}

// ============================================================================
// Bill Entity
// ============================================================================

/**
 * Recurring bill (utilities, rent, etc.).
 */
export interface Bill {
  readonly id: string;
  /** Bill name (e.g., Electricity, Internet) */
  readonly name: string;
  /** Fixed amount if known */
  readonly amount: number | null;
  /** Estimated amount for variable bills */
  readonly estimatedAmount: number | null;
  /** Whether bill amount varies */
  readonly isVariable: boolean;
  /** Day of month when due (1-31) */
  readonly dueDay: number;
  /** Category ID */
  readonly categoryId: string;
  /** Default payment account */
  readonly accountId: string | null;
  /** Days before due date to remind */
  readonly reminderDays: readonly number[];
  /** Whether bill is on autopay */
  readonly autoPay: boolean;
  /** Last payment date */
  readonly lastPaidDate: ISODateString | null;
  /** Last payment amount */
  readonly lastPaidAmount: number | null;
  /** Additional notes */
  readonly notes: string | null;
  readonly createdAt: ISODateString;
  readonly updatedAt: ISODateString;
}

/**
 * Record of a bill payment.
 */
export interface BillPayment {
  readonly id: string;
  readonly billId: string;
  readonly amount: number;
  readonly date: ISODateString;
  readonly accountId: string;
  readonly notes: string | null;
  readonly createdAt: ISODateString;
}

// ============================================================================
// Loan Entity
// ============================================================================

/**
 * Interest type for loans.
 */
export type InterestType = 'fixed' | 'floating';

/**
 * Loan status.
 */
export type LoanStatus = 'active' | 'closed' | 'defaulted';

/**
 * Prepayment record for loans.
 */
export interface Prepayment {
  readonly id: string;
  readonly loanId: string;
  /** Prepayment amount */
  readonly amount: number;
  /** Date of prepayment */
  readonly date: ISODateString;
  /** Whether prepayment reduces EMI amount */
  readonly reduceEmi: boolean;
  /** Whether prepayment reduces tenure */
  readonly reduceTenure: boolean;
  readonly createdAt: ISODateString;
}

/**
 * Loan payment record (EMI or prepayment).
 */
export interface LoanPayment {
  readonly id: string;
  readonly loanId: string;
  /** Total payment amount */
  readonly amount: number;
  /** Principal component */
  readonly principal: number;
  /** Interest component */
  readonly interest: number;
  /** Payment date */
  readonly date: ISODateString;
  /** Account used for payment */
  readonly accountId: string;
  /** Whether this is a regular EMI */
  readonly isEmi: boolean;
  readonly createdAt: ISODateString;
}

/**
 * Loan/debt tracking.
 */
export interface Loan {
  readonly id: string;
  /** Loan name/description */
  readonly name: string;
  /** Lender name (bank, NBFC, etc.) */
  readonly lender: string;
  /** Original loan amount */
  readonly principal: number;
  /** Current outstanding balance */
  readonly currentBalance: number;
  /** Annual interest rate (percentage) */
  readonly interestRate: number;
  /** Type of interest */
  readonly interestType: InterestType;
  /** Loan tenure in months */
  readonly tenureMonths: number;
  /** Monthly EMI amount */
  readonly emiAmount: number;
  /** Day of month for EMI (1-31) */
  readonly emiDay: number;
  /** Loan start date */
  readonly startDate: ISODateString;
  /** Expected end date */
  readonly endDate: ISODateString;
  /** Total number of EMIs */
  readonly totalEmis: number;
  /** Number of EMIs paid */
  readonly emisPaid: number;
  /** Total interest paid so far */
  readonly totalInterestPaid: number;
  /** Prepayment records */
  readonly prepayments: readonly Prepayment[];
  /** Account for EMI deduction */
  readonly accountId: string | null;
  /** Current status */
  readonly status: LoanStatus;
  /** Days before EMI date to remind */
  readonly reminderDays: readonly number[];
  /** Additional notes */
  readonly notes: string | null;
  readonly createdAt: ISODateString;
  readonly updatedAt: ISODateString;
}

// ============================================================================
// Investment Entity
// ============================================================================

/**
 * Investment types supported.
 */
export type InvestmentType =
  | 'sip'
  | 'stock'
  | 'mf'
  | 'fd'
  | 'rd'
  | 'ppf'
  | 'nps'
  | 'crypto'
  | 'gold'
  | 'real_estate'
  | 'bonds'
  | 'etf'
  | 'other';

/**
 * Investment/asset tracking.
 */
export interface Investment {
  readonly id: string;
  /** Investment name/description */
  readonly name: string;
  /** Type of investment */
  readonly type: InvestmentType;
  /** Total amount invested */
  readonly investedAmount: number;
  /** Current market value */
  readonly currentValue: number;
  /** Number of units (for MF, stocks) */
  readonly units: number | null;
  /** Net Asset Value per unit */
  readonly nav: number | null;
  /** Whether this is a SIP investment */
  readonly isSip: boolean;
  /** SIP date (day of month) */
  readonly sipDate: number | null;
  /** SIP amount per installment */
  readonly sipAmount: number | null;
  /** Account for SIP deduction */
  readonly sipAccountId: string | null;
  /** Initial purchase date */
  readonly purchaseDate: ISODateString;
  /** Maturity date (for FD, RD, etc.) */
  readonly maturityDate: ISODateString | null;
  /** Interest rate (for FD, RD, bonds) */
  readonly interestRate: number | null;
  /** Broker/platform name */
  readonly broker: string | null;
  /** Folio number for mutual funds */
  readonly folioNumber: string | null;
  /** Additional notes */
  readonly notes: string | null;
  readonly createdAt: ISODateString;
  readonly updatedAt: ISODateString;
}

// ============================================================================
// Budget Entity
// ============================================================================

/**
 * Budget types.
 */
export type BudgetType = 'overall' | 'category' | 'group' | 'account';

/**
 * Budget period.
 */
export type BudgetPeriod = 'daily' | 'weekly' | 'monthly' | 'yearly';

/**
 * Budget for tracking spending limits.
 */
export interface Budget {
  readonly id: string;
  /** Budget name */
  readonly name: string;
  /** Type of budget */
  readonly type: BudgetType;
  /** ID of category/group/account (null for overall) */
  readonly referenceId: string | null;
  /** Budget limit amount */
  readonly amount: number;
  /** Amount spent in current period */
  readonly spent: number;
  /** Budget period */
  readonly period: BudgetPeriod;
  /** Start date of budget */
  readonly startDate: ISODateString;
  /** End date (null for ongoing) */
  readonly endDate: ISODateString | null;
  /** Whether to rollover unused amount */
  readonly rollover: boolean;
  /** Rolled over amount from previous period */
  readonly rolloverAmount: number;
  /** Alert thresholds (percentages, e.g., [50, 75, 90]) */
  readonly alertThresholds: readonly number[];
  /** Whether budget is active */
  readonly isActive: boolean;
  readonly createdAt: ISODateString;
  readonly updatedAt: ISODateString;
}

// ============================================================================
// Group Entity
// ============================================================================

/**
 * Expense group for categorizing related expenses.
 */
export interface Group {
  readonly id: string;
  /** Group name */
  readonly name: string;
  /** Parent group ID for nested groups */
  readonly parentId: string | null;
  /** Group description */
  readonly description: string | null;
  /** Icon identifier */
  readonly icon: string;
  /** Color for UI (hex) */
  readonly color: string;
  /** Budget for this group */
  readonly budget: number | null;
  /** Number of members (for shared groups) */
  readonly memberCount: number;
  /** Sort order */
  readonly sortOrder: number;
  readonly createdAt: ISODateString;
  readonly updatedAt: ISODateString;
}

// ============================================================================
// Category Entity
// ============================================================================

/**
 * Category type (expense, income, or both).
 */
export type CategoryType = 'expense' | 'income' | 'both';

/**
 * Category for classifying transactions.
 */
export interface Category {
  readonly id: string;
  /** Category name */
  readonly name: string;
  /** Icon identifier */
  readonly icon: string;
  /** Color for UI (hex) */
  readonly color: string;
  /** Whether for expenses, income, or both */
  readonly type: CategoryType;
  /** Parent category ID for subcategories */
  readonly parentId: string | null;
  /** Whether this is a default category */
  readonly isDefault: boolean;
  /** Whether category is hidden from selection */
  readonly isHidden: boolean;
  /** Sort order */
  readonly sortOrder: number;
  /** Keywords for auto-categorization */
  readonly keywords: readonly string[];
  readonly createdAt: ISODateString;
}

// ============================================================================
// Income Entity
// ============================================================================

/**
 * Income transaction representing money received.
 */
export interface Income {
  readonly id: string;
  /** Income amount (always positive) */
  readonly amount: number;
  /** Currency */
  readonly currency: Currency;
  /** Source of income (employer, client, etc.) */
  readonly source: string;
  /** Category ID */
  readonly categoryId: string;
  /** Account where income was deposited */
  readonly accountId: string;
  /** Date of income */
  readonly date: ISODateString;
  /** Whether this is recurring income */
  readonly isRecurring: boolean;
  /** Day of month for recurring income */
  readonly recurringDay: number | null;
  /** Additional notes */
  readonly notes: string | null;
  readonly createdAt: ISODateString;
  readonly updatedAt: ISODateString;
}

// ============================================================================
// Recurring Rule Entity
// ============================================================================

/**
 * Recurring transaction type.
 */
export type RecurringType = 'expense' | 'income';

/**
 * Recurring frequency.
 */
export type RecurringFrequency = 'daily' | 'weekly' | 'monthly' | 'yearly';

/**
 * Rule for recurring transactions.
 */
export interface RecurringRule {
  readonly id: string;
  /** Type of recurring transaction */
  readonly type: RecurringType;
  /** ID of the template expense/income */
  readonly templateId: string;
  /** Frequency of recurrence */
  readonly frequency: RecurringFrequency;
  /** Interval (e.g., every 2 weeks) */
  readonly interval: number;
  /** Day of week for weekly (0-6, Sunday=0) */
  readonly dayOfWeek: number | null;
  /** Day of month for monthly (1-31) */
  readonly dayOfMonth: number | null;
  /** Month for yearly (1-12) */
  readonly monthOfYear: number | null;
  /** Start date of rule */
  readonly startDate: ISODateString;
  /** End date (null for indefinite) */
  readonly endDate: ISODateString | null;
  /** Next occurrence date */
  readonly nextOccurrence: ISODateString;
  /** Last processed date */
  readonly lastProcessed: ISODateString | null;
  /** Whether rule is active */
  readonly isActive: boolean;
  readonly createdAt: ISODateString;
}

// ============================================================================
// User Entity
// ============================================================================

/**
 * User preferences for app customization.
 */
export interface UserPreferences {
  /** Default currency for new transactions */
  readonly defaultCurrency: Currency;
  /** Default account for new transactions */
  readonly defaultAccountId: string | null;
  /** Day week starts on (0=Sunday, 1=Monday, 6=Saturday) */
  readonly weekStartsOn: WeekStartDay;
  /** Number format style */
  readonly numberFormat: NumberFormat;
  /** Date format preference */
  readonly dateFormat: DateFormat;
  /** Time format preference */
  readonly timeFormat: TimeFormat;
}

/**
 * User account (for optional cloud sync).
 */
export interface User {
  readonly id: string;
  /** User email */
  readonly email: string;
  /** Whether email is verified */
  readonly emailVerified: boolean;
  /** Display name */
  readonly displayName: string | null;
  /** Avatar URL */
  readonly avatarUrl: string | null;
  /** Whether user has premium subscription */
  readonly isPremium: boolean;
  /** Premium expiration date */
  readonly premiumExpiresAt: ISODateString | null;
  /** User preferences */
  readonly preferences: UserPreferences;
  readonly createdAt: ISODateString;
  readonly updatedAt: ISODateString;
}

// ============================================================================
// Notification Entity
// ============================================================================

/**
 * Notification types.
 */
export type NotificationType =
  | 'bill_reminder'
  | 'subscription_renewal'
  | 'emi_reminder'
  | 'budget_alert'
  | 'sip_reminder'
  | 'goal_progress'
  | 'system';

/**
 * Scheduled notification.
 */
export interface ScheduledNotification {
  readonly id: string;
  readonly type: NotificationType;
  readonly title: string;
  readonly body: string;
  readonly scheduledAt: ISODateString;
  readonly referenceId: string | null;
  readonly data: Record<string, unknown> | null;
  readonly isRead: boolean;
  readonly createdAt: ISODateString;
}

// ============================================================================
// Sync Entity
// ============================================================================

/**
 * Sync status for offline-first functionality.
 */
export type SyncStatus = 'pending' | 'synced' | 'conflict' | 'error';

/**
 * Pending change for sync.
 */
export interface PendingChange {
  readonly id: string;
  readonly entityType: string;
  readonly entityId: string;
  readonly operation: 'create' | 'update' | 'delete';
  readonly data: Record<string, unknown>;
  readonly timestamp: number;
  readonly retryCount: number;
  readonly lastError: string | null;
}

/**
 * Conflict information for sync.
 */
export interface ConflictInfo {
  readonly id: string;
  readonly entityType: string;
  readonly entityId: string;
  readonly localData: Record<string, unknown>;
  readonly remoteData: Record<string, unknown>;
  readonly localTimestamp: number;
  readonly remoteTimestamp: number;
}

/**
 * Sync error details.
 */
export interface SyncError {
  readonly entityType: string;
  readonly entityId: string;
  readonly operation: string;
  readonly error: string;
  readonly timestamp: number;
}

// ============================================================================
// Analytics Types
// ============================================================================

/**
 * Daily total for analytics.
 */
export interface DailyTotal {
  readonly date: ISODateString;
  readonly total: number;
  readonly count: number;
}

/**
 * Monthly total for analytics.
 */
export interface MonthlyTotal {
  readonly year: number;
  readonly month: number;
  readonly total: number;
  readonly count: number;
}

/**
 * Category-wise total.
 */
export interface CategoryTotal {
  readonly categoryId: string;
  readonly categoryName: string;
  readonly total: number;
  readonly count: number;
  readonly percentage: number;
}

/**
 * Merchant-wise total.
 */
export interface MerchantTotal {
  readonly merchant: string;
  readonly total: number;
  readonly count: number;
}

/**
 * Budget progress information.
 */
export interface BudgetProgress {
  readonly budgetId: string;
  readonly budgetName: string;
  readonly limit: number;
  readonly spent: number;
  readonly remaining: number;
  readonly percentage: number;
  readonly daysRemaining: number;
  readonly projectedTotal: number;
  readonly status: 'on_track' | 'warning' | 'exceeded';
}

/**
 * Amortization schedule entry.
 */
export interface AmortizationEntry {
  readonly month: number;
  readonly date: ISODateString;
  readonly openingBalance: number;
  readonly emiAmount: number;
  readonly principal: number;
  readonly interest: number;
  readonly closingBalance: number;
  readonly isPaid: boolean;
}

/**
 * Full amortization schedule.
 */
export interface AmortizationSchedule {
  readonly loanId: string;
  readonly entries: readonly AmortizationEntry[];
  readonly totalPrincipal: number;
  readonly totalInterest: number;
  readonly totalPayment: number;
}

// ============================================================================
// Receipt/OCR Types
// ============================================================================

/**
 * Text block from OCR.
 */
export interface TextBlock {
  readonly text: string;
  readonly confidence: number;
  readonly boundingBox: {
    readonly x: number;
    readonly y: number;
    readonly width: number;
    readonly height: number;
  };
}

/**
 * Receipt item from OCR parsing.
 */
export interface ReceiptItem {
  readonly name: string;
  readonly quantity: number | null;
  readonly price: number;
}

/**
 * Parsed receipt from OCR.
 */
export interface ParsedReceipt {
  readonly amount: number | null;
  readonly merchant: string | null;
  readonly date: ISODateString | null;
  readonly items: readonly ReceiptItem[];
  readonly confidence: number;
}
