/**
 * Store types for Zustand state management.
 * Includes event bus types, store configuration, and feature flags.
 */

import type { StoreApi, UseBoundStore } from 'zustand';
import type { Currency, ISODateString, Theme, Timestamp, DateFormat, TimeFormat, WeekStartDay, NumberFormat } from './common';

// ============================================================================
// Base Store Types
// ============================================================================

/**
 * Base state that all stores must include.
 */
export interface BaseStoreState {
  /** Current error if any */
  readonly error: Error | null;
  /** Timestamp when error occurred */
  readonly errorTimestamp: number | null;
  /** Whether store has been hydrated from persistence */
  readonly _hasHydrated: boolean;
}

/**
 * Base actions that all stores must implement.
 */
export interface BaseStoreActions {
  /** Clear the current error state */
  clearError: () => void;
  /** Set hydration status (internal use) */
  _setHasHydrated: (value: boolean) => void;
}

/**
 * Combined base store type.
 */
export type BaseStore = BaseStoreState & BaseStoreActions;

// ============================================================================
// Event Bus Types
// ============================================================================

/**
 * All event types that can be emitted by stores.
 * Used for cross-store synchronization.
 */
export type StoreEventType =
  // Expense events
  | 'EXPENSE_ADDED'
  | 'EXPENSE_UPDATED'
  | 'EXPENSE_DELETED'
  | 'EXPENSE_RESTORED'
  // Income events
  | 'INCOME_ADDED'
  | 'INCOME_UPDATED'
  | 'INCOME_DELETED'
  // Account events
  | 'ACCOUNT_CREATED'
  | 'ACCOUNT_UPDATED'
  | 'ACCOUNT_DELETED'
  | 'ACCOUNT_BALANCE_CHANGED'
  | 'ACCOUNT_TRANSFERRED'
  // Subscription events
  | 'SUBSCRIPTION_CREATED'
  | 'SUBSCRIPTION_UPDATED'
  | 'SUBSCRIPTION_CANCELLED'
  | 'SUBSCRIPTION_PAUSED'
  | 'SUBSCRIPTION_RESUMED'
  | 'SUBSCRIPTION_RENEWED'
  // Bill events
  | 'BILL_CREATED'
  | 'BILL_UPDATED'
  | 'BILL_DELETED'
  | 'BILL_PAID'
  // Loan events
  | 'LOAN_CREATED'
  | 'LOAN_UPDATED'
  | 'LOAN_DELETED'
  | 'LOAN_PAYMENT_MADE'
  | 'LOAN_PREPAYMENT_MADE'
  | 'LOAN_CLOSED'
  // Investment events
  | 'INVESTMENT_CREATED'
  | 'INVESTMENT_UPDATED'
  | 'INVESTMENT_DELETED'
  | 'INVESTMENT_SOLD'
  | 'INVESTMENT_NAV_UPDATED'
  | 'SIP_PAYMENT_MADE'
  // Budget events
  | 'BUDGET_CREATED'
  | 'BUDGET_UPDATED'
  | 'BUDGET_DELETED'
  | 'BUDGET_EXCEEDED'
  | 'BUDGET_ALERT'
  | 'BUDGET_SPENT_UPDATED'
  // Group events
  | 'GROUP_CREATED'
  | 'GROUP_UPDATED'
  | 'GROUP_DELETED'
  // Category events
  | 'CATEGORY_CREATED'
  | 'CATEGORY_UPDATED'
  | 'CATEGORY_DELETED'
  // Recurring events
  | 'RECURRING_RULE_CREATED'
  | 'RECURRING_RULE_UPDATED'
  | 'RECURRING_RULE_DELETED'
  | 'RECURRING_PROCESSED'
  // Settings events
  | 'FEATURE_FLAG_CHANGED'
  | 'SETTINGS_CHANGED'
  | 'THEME_CHANGED'
  | 'CURRENCY_CHANGED'
  | 'LOCALE_CHANGED'
  // Store lifecycle events
  | 'STORE_HYDRATED'
  | 'STORE_ERROR'
  | 'STORE_RESET'
  // Sync events
  | 'SYNC_STARTED'
  | 'SYNC_COMPLETED'
  | 'SYNC_FAILED'
  | 'SYNC_CONFLICT'
  // Auth events
  | 'AUTH_LOGIN'
  | 'AUTH_LOGOUT'
  | 'AUTH_TOKEN_REFRESHED'
  | 'AUTH_SESSION_EXPIRED'
  // Notification events
  | 'NOTIFICATION_SCHEDULED'
  | 'NOTIFICATION_CANCELLED'
  | 'NOTIFICATION_TRIGGERED';

/**
 * Event object emitted through the event bus.
 */
export interface StoreEvent<T = unknown> {
  /** Type of event */
  readonly type: StoreEventType;
  /** Event payload data */
  readonly payload: T;
  /** Name of store that emitted the event */
  readonly source: string;
  /** Unix timestamp when event was created */
  readonly timestamp: number;
  /** Optional correlation ID for tracking related events */
  readonly correlationId?: string;
}

/**
 * Event listener function type.
 */
export type EventListener<T = unknown> = (event: StoreEvent<T>) => void;

/**
 * Unsubscribe function returned by subscribe.
 */
export type Unsubscribe = () => void;

/**
 * Event bus interface for cross-store communication.
 */
export interface IEventBus {
  /** Subscribe to specific event type or '*' for all */
  subscribe<T = unknown>(
    type: StoreEventType | '*',
    listener: EventListener<T>
  ): Unsubscribe;
  /** Emit an event */
  emit<T = unknown>(type: StoreEventType, payload: T, source: string): void;
  /** Get event history */
  getHistory(): readonly StoreEvent[];
  /** Get events of specific type */
  getHistoryByType(type: StoreEventType): readonly StoreEvent[];
  /** Clear event history */
  clearHistory(): void;
  /** Reset event bus (clear listeners and history) */
  reset(): void;
}

// ============================================================================
// Feature Flags
// ============================================================================

/**
 * All feature flags in the application.
 */
export interface FeatureFlags {
  // Core features (enabled by default)
  readonly expenseTracking: boolean;
  readonly incomeTracking: boolean;
  readonly subscriptionManagement: boolean;
  readonly billReminders: boolean;
  readonly loanTracking: boolean;
  readonly investmentPortfolio: boolean;
  readonly budgetPlanning: boolean;
  readonly groupExpenses: boolean;
  readonly recurringTransactions: boolean;
  // Optional features (disabled by default)
  readonly splitExpenses: boolean;
  readonly cloudSync: boolean;
  readonly biometricAuth: boolean;
  readonly darkMode: boolean;
  readonly advancedAnalytics: boolean;
  readonly exportData: boolean;
  readonly multiCurrency: boolean;
  readonly aiInsights: boolean;
  readonly voiceInput: boolean;
  readonly ocrScanning: boolean;
  readonly notificationReading: boolean;
  // Experimental features
  readonly betaFeatures: boolean;
}

/**
 * Key of a feature flag.
 */
export type FeatureFlagKey = keyof FeatureFlags;

/**
 * Default feature flag values.
 */
export const DEFAULT_FEATURE_FLAGS: FeatureFlags = {
  // Core features
  expenseTracking: true,
  incomeTracking: true,
  subscriptionManagement: true,
  billReminders: true,
  loanTracking: true,
  investmentPortfolio: true,
  budgetPlanning: true,
  groupExpenses: true,
  recurringTransactions: true,
  // Optional features
  splitExpenses: false,
  cloudSync: false,
  biometricAuth: false,
  darkMode: true,
  advancedAnalytics: false,
  exportData: false,
  multiCurrency: false,
  aiInsights: false,
  voiceInput: true,
  ocrScanning: true,
  notificationReading: false,
  // Experimental
  betaFeatures: false,
};

// ============================================================================
// Settings State
// ============================================================================

/**
 * Biometric type for authentication.
 */
export type BiometricType = 'fingerprint' | 'face' | 'iris';

/**
 * Sync status for cloud sync.
 */
export type SyncStatus = 'idle' | 'syncing' | 'error' | 'offline';

/**
 * Settings state structure.
 */
export interface SettingsState {
  // Appearance
  readonly theme: Theme;
  // Localization
  readonly currency: Currency;
  readonly currencySymbol: string;
  readonly locale: string;
  readonly numberFormat: NumberFormat;
  readonly dateFormat: DateFormat;
  readonly timeFormat: TimeFormat;
  readonly weekStartsOn: WeekStartDay;
  // Onboarding
  readonly isFirstLaunch: boolean;
  readonly hasCompletedOnboarding: boolean;
  // Security
  readonly biometricEnabled: boolean;
  readonly biometricType: BiometricType | null;
  readonly autoLockEnabled: boolean;
  readonly autoLockTimeout: number;
  // Notifications
  readonly notificationsEnabled: boolean;
  readonly reminderTime: string;
  // Sync
  readonly cloudSyncEnabled: boolean;
  readonly lastSyncAt: ISODateString | null;
  readonly syncStatus: SyncStatus;
  // Defaults
  readonly defaultAccountId: string | null;
  readonly defaultPaymentMethod: string | null;
}

/**
 * Default settings values.
 */
export const DEFAULT_SETTINGS: SettingsState = {
  theme: 'system',
  currency: 'INR',
  currencySymbol: '₹',
  locale: 'en-IN',
  numberFormat: 'indian',
  dateFormat: 'DD/MM/YYYY',
  timeFormat: '12h',
  weekStartsOn: 1,
  isFirstLaunch: true,
  hasCompletedOnboarding: false,
  biometricEnabled: false,
  biometricType: null,
  autoLockEnabled: false,
  autoLockTimeout: 60000, // 1 minute
  notificationsEnabled: true,
  reminderTime: '09:00',
  cloudSyncEnabled: false,
  lastSyncAt: null,
  syncStatus: 'idle',
  defaultAccountId: null,
  defaultPaymentMethod: null,
};

// ============================================================================
// Store Configuration Types
// ============================================================================

/**
 * Persist configuration for stores.
 */
export interface PersistConfig<T> {
  /** Whether persistence is enabled */
  readonly enabled: boolean;
  /** Storage key name */
  readonly name: string;
  /** Schema version for migrations */
  readonly version: number;
  /** Function to select which parts of state to persist */
  readonly partialize?: (state: T) => Partial<T>;
  /** Function to merge persisted state with initial state */
  readonly merge?: (persisted: Partial<T>, current: T) => T;
  /** Migration function for schema changes */
  readonly migrate?: (persisted: unknown, version: number) => T;
  /** Callback when rehydration starts */
  readonly onRehydrateStorage?: (state: T | undefined) => void;
  /** Skip initial hydration */
  readonly skipHydration?: boolean;
}

/**
 * Store subscription configuration.
 */
export interface StoreSubscription<TPayload = unknown> {
  /** Event type to listen for */
  readonly event: StoreEventType;
  /** Handler function */
  readonly handler: (
    payload: TPayload,
    get: () => unknown,
    set: (partial: unknown) => void
  ) => void;
}

/**
 * Options for creating a store.
 */
export interface CreateStoreOptions<TState, TActions> {
  /** Store name (used for logging and events) */
  readonly name: string;
  /** Initial state */
  readonly initialState: TState;
  /** Actions creator function */
  readonly actions: (
    set: (partial: Partial<TState> | ((state: TState) => Partial<TState>)) => void,
    get: () => TState & TActions & BaseStore,
    emit: <T>(type: StoreEventType, payload: T) => void
  ) => TActions;
  /** Persistence configuration */
  readonly persist?: PersistConfig<TState>;
  /** Event subscriptions */
  readonly subscriptions?: readonly StoreSubscription[];
  /** Store dependencies (for ordered hydration) */
  readonly dependencies?: readonly string[];
}

// ============================================================================
// Store Hook Types
// ============================================================================

/**
 * Bound store hook type.
 */
export type BoundStore<T> = UseBoundStore<StoreApi<T>>;

/**
 * Selector function type.
 */
export type Selector<TState, TSelected> = (state: TState) => TSelected;

/**
 * Equality function for selectors.
 */
export type EqualityFn<T> = (a: T, b: T) => boolean;

// ============================================================================
// Store Registry Types
// ============================================================================

/**
 * Store info in registry.
 */
export interface RegisteredStore {
  readonly name: string;
  readonly store: StoreApi<unknown>;
  readonly dependencies: readonly string[];
  readonly hydrationPromise: Promise<void> | null;
  readonly isHydrated: boolean;
}

/**
 * Store registry interface.
 */
export interface IStoreRegistry {
  /** Register a store */
  register(
    name: string,
    store: StoreApi<unknown>,
    dependencies?: readonly string[]
  ): void;
  /** Get a store by name */
  get<T>(name: string): StoreApi<T> | undefined;
  /** Get all registered stores */
  getAll(): Map<string, RegisteredStore>;
  /** Get all store names */
  getStoreNames(): readonly string[];
  /** Wait for a specific store to hydrate */
  waitForHydration(storeName: string): Promise<void>;
  /** Wait for all stores to hydrate */
  waitForAllHydration(): Promise<void>;
  /** Get hydration status of all stores */
  getHydrationStatus(): Record<string, boolean>;
  /** Reset registry (for testing) */
  reset(): void;
}

// ============================================================================
// Middleware Types
// ============================================================================

/**
 * Logging middleware options.
 */
export interface LoggingMiddlewareOptions {
  readonly enabled: boolean;
  readonly collapsed: boolean;
  readonly diff: boolean;
  readonly colors: boolean;
}

/**
 * Error middleware options.
 */
export interface ErrorMiddlewareOptions {
  readonly storeName: string;
  readonly onError?: (error: Error, storeName: string) => void;
  readonly shouldEmitEvent: boolean;
}

/**
 * Persist middleware options.
 */
export interface PersistMiddlewareOptions<T> extends PersistConfig<T> {
  /** Storage adapter to use */
  readonly storage: IStorageAdapter;
  /** Debounce time for writes (ms) */
  readonly debounceTime?: number;
}

/**
 * Storage adapter interface for persistence.
 */
export interface IStorageAdapter {
  getItem(key: string): Promise<string | null>;
  setItem(key: string, value: string): Promise<void>;
  removeItem(key: string): Promise<void>;
}

// ============================================================================
// Event Payloads
// ============================================================================

/**
 * Expense added event payload.
 */
export interface ExpenseAddedPayload {
  readonly expense: {
    readonly id: string;
    readonly amount: number;
    readonly accountId: string;
    readonly category: string;
  };
}

/**
 * Expense updated event payload.
 */
export interface ExpenseUpdatedPayload {
  readonly expense: {
    readonly id: string;
    readonly amount: number;
    readonly accountId: string;
  };
  readonly previousExpense: {
    readonly amount: number;
    readonly accountId: string;
  };
  readonly amountDiff: number;
  readonly accountChanged: boolean;
}

/**
 * Expense deleted event payload.
 */
export interface ExpenseDeletedPayload {
  readonly expense: {
    readonly id: string;
    readonly amount: number;
    readonly accountId: string;
    readonly category: string;
  };
}

/**
 * Account balance changed event payload.
 */
export interface AccountBalanceChangedPayload {
  readonly accountId: string;
  readonly previousBalance: number;
  readonly newBalance: number;
  readonly difference: number;
  readonly reason: 'expense' | 'income' | 'transfer' | 'adjustment';
}

/**
 * Feature flag changed event payload.
 */
export interface FeatureFlagChangedPayload {
  readonly key?: FeatureFlagKey;
  readonly keys?: readonly FeatureFlagKey[];
  readonly value?: boolean;
  readonly flags: FeatureFlags;
  readonly reset?: boolean;
}

/**
 * Theme changed event payload.
 */
export interface ThemeChangedPayload {
  readonly previousTheme: Theme;
  readonly newTheme: Theme;
}

/**
 * Currency changed event payload.
 */
export interface CurrencyChangedPayload {
  readonly previousCurrency: Currency;
  readonly newCurrency: Currency;
  readonly newSymbol: string;
}

/**
 * Budget alert event payload.
 */
export interface BudgetAlertPayload {
  readonly budgetId: string;
  readonly budgetName: string;
  readonly spent: number;
  readonly limit: number;
  readonly percentage: number;
  readonly threshold: number;
}

/**
 * Store hydrated event payload.
 */
export interface StoreHydratedPayload {
  readonly storeName: string;
  readonly timestamp: Timestamp;
}

/**
 * Store error event payload.
 */
export interface StoreErrorPayload {
  readonly storeName: string;
  readonly error: Error;
  readonly action?: string;
  readonly timestamp: Timestamp;
}

// ============================================================================
// Selector Factory Types
// ============================================================================

/**
 * Create a memoized selector.
 */
export type CreateSelector = <TState, TResult>(
  selector: (state: TState) => TResult,
  equalityFn?: EqualityFn<TResult>
) => (state: TState) => TResult;
