/**
 * Subscription Store for Elephinance.
 * Manages recurring subscriptions with renewal tracking and cost analytics.
 */

import type {
  Subscription,
  SubscriptionCycle,
  SubscriptionStatus,
  Currency,
  ISODateString,
  Timestamp,
  StoreSubscription,
} from '../../../types';
import { DEFAULT_SETTINGS } from '../../../types';
import { createAppStore, createPersistConfig } from '../../core/createStore';
import { STORE_KEYS } from '../../storage/storageKeys';
import type {
  CreateSubscriptionDTO,
  UpdateSubscriptionDTO,
  SubscriptionCategoryTotal,
  SubscriptionCostSummary,
  UpcomingRenewal,
} from './types';
import {
  generateSubscriptionId,
  calculateMonthlyCost,
  calculateYearlyCost,
  calculateNextRenewal,
  calculateDaysUntilRenewal,
  isRenewalUpcoming,
  DEFAULT_REMINDER_DAYS,
  getTodayDate,
} from './types';

// ============================================================================
// Types
// ============================================================================

/**
 * Subscription store state.
 */
export interface SubscriptionState {
  /** All subscriptions indexed by ID */
  readonly subscriptions: Record<string, Subscription>;
  /** Ordered list of subscription IDs */
  readonly subscriptionIds: readonly string[];
  /** Whether subscriptions are being loaded */
  readonly isLoading: boolean;
  /** Selected subscription ID */
  readonly selectedSubscriptionId: string | null;
  /** Last modified timestamp */
  readonly lastModified: Timestamp | null;
}

/**
 * Subscription store actions.
 */
export interface SubscriptionActions {
  // CRUD Operations
  /**
   * Add a new subscription.
   * @param data - Subscription data
   * @returns The new subscription ID
   */
  addSubscription: (data: CreateSubscriptionDTO) => string;

  /**
   * Update an existing subscription.
   * @param id - Subscription ID
   * @param data - Updated data
   */
  updateSubscription: (id: string, data: UpdateSubscriptionDTO) => void;

  /**
   * Delete a subscription permanently.
   * @param id - Subscription ID
   */
  deleteSubscription: (id: string) => void;

  // Status Operations
  /**
   * Cancel a subscription.
   * @param id - Subscription ID
   */
  cancelSubscription: (id: string) => void;

  /**
   * Pause a subscription.
   * @param id - Subscription ID
   */
  pauseSubscription: (id: string) => void;

  /**
   * Resume a paused subscription.
   * @param id - Subscription ID
   */
  resumeSubscription: (id: string) => void;

  /**
   * Mark subscription as renewed.
   * @param id - Subscription ID
   */
  markRenewed: (id: string) => void;

  // Selection
  /**
   * Select a subscription.
   * @param id - Subscription ID or null to clear
   */
  selectSubscription: (id: string | null) => void;

  // Getters
  /**
   * Get subscription by ID.
   * @param id - Subscription ID
   * @returns Subscription or undefined
   */
  getSubscriptionById: (id: string) => Subscription | undefined;

  /**
   * Get all subscriptions.
   * @returns Array of subscriptions
   */
  getAllSubscriptions: () => Subscription[];

  /**
   * Get active subscriptions.
   * @returns Array of active subscriptions
   */
  getActiveSubscriptions: () => Subscription[];

  /**
   * Get subscriptions by status.
   * @param status - Subscription status
   * @returns Array of subscriptions
   */
  getSubscriptionsByStatus: (status: SubscriptionStatus) => Subscription[];

  /**
   * Get subscriptions by category.
   * @param categoryId - Category ID
   * @returns Array of subscriptions
   */
  getSubscriptionsByCategory: (categoryId: string) => Subscription[];

  /**
   * Get subscriptions by account.
   * @param accountId - Account ID
   * @returns Array of subscriptions
   */
  getSubscriptionsByAccount: (accountId: string) => Subscription[];

  /**
   * Get upcoming renewals within specified days.
   * @param days - Number of days ahead
   * @returns Array of upcoming renewals
   */
  getUpcomingRenewals: (days: number) => UpcomingRenewal[];

  /**
   * Get overdue renewals (past renewal date).
   * @returns Array of subscriptions
   */
  getOverdueRenewals: () => Subscription[];

  // Analytics
  /**
   * Get total monthly cost of all active subscriptions.
   * @returns Monthly cost
   */
  getMonthlyTotal: () => number;

  /**
   * Get total yearly cost of all active subscriptions.
   * @returns Yearly cost
   */
  getYearlyTotal: () => number;

  /**
   * Get cost breakdown by category.
   * @returns Array of category totals
   */
  getCostByCategory: () => SubscriptionCategoryTotal[];

  /**
   * Get comprehensive subscription cost summary.
   * @returns Cost summary
   */
  getCostSummary: () => SubscriptionCostSummary;

  /**
   * Get subscriptions renewing in a specific month.
   * @param year - Year
   * @param month - Month (0-11)
   * @returns Array of subscriptions
   */
  getSubscriptionsRenewingInMonth: (year: number, month: number) => Subscription[];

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
const initialState: SubscriptionState = {
  subscriptions: {},
  subscriptionIds: [],
  isLoading: false,
  selectedSubscriptionId: null,
  lastModified: null,
};

// ============================================================================
// Store Subscriptions
// ============================================================================

const subscriptions: readonly StoreSubscription[] = [
  // Handle currency changes
  {
    event: 'CURRENCY_CHANGED',
    handler: (_payload, _get, set) => {
      set({ selectedSubscriptionId: null });
    },
  },
];

// ============================================================================
// Store Creation
// ============================================================================

/**
 * Subscription store hook.
 *
 * @example
 * ```tsx
 * const { subscriptions, addSubscription, getMonthlyTotal } = useSubscriptionStore();
 *
 * // Add subscription
 * const id = addSubscription({
 *   name: 'Netflix',
 *   amount: 499,
 *   cycle: 'monthly',
 *   billingDay: 15,
 *   categoryId: 'entertainment',
 *   accountId: 'acc_123'
 * });
 *
 * // Get monthly total
 * const total = getMonthlyTotal();
 * ```
 */
export const useSubscriptionStore = createAppStore<SubscriptionState, SubscriptionActions>({
  name: 'subscriptions',
  initialState,
  actions: (set, get, emit) => ({
    // CRUD Operations
    addSubscription: (data: CreateSubscriptionDTO): string => {
      const id = generateSubscriptionId();
      const now = new Date().toISOString() as ISODateString;
      const state = get();

      const startDate = data.startDate ?? getTodayDate();
      const nextRenewal = calculateNextRenewal(data.billingDay, data.cycle, null);

      const subscription: Subscription = {
        id,
        name: data.name,
        amount: data.amount,
        currency: data.currency ?? DEFAULT_SETTINGS.currency,
        cycle: data.cycle,
        billingDay: data.billingDay,
        startDate,
        nextRenewal,
        lastRenewal: null,
        categoryId: data.categoryId,
        accountId: data.accountId,
        status: 'active',
        reminderDays: data.reminderDays ?? [...DEFAULT_REMINDER_DAYS],
        autoRenew: data.autoRenew ?? true,
        notes: data.notes ?? null,
        logoUrl: data.logoUrl ?? null,
        websiteUrl: data.websiteUrl ?? null,
        cancellationUrl: data.cancellationUrl ?? null,
        createdAt: now,
        updatedAt: now,
      };

      set({
        subscriptions: { ...state.subscriptions, [id]: subscription },
        subscriptionIds: [...state.subscriptionIds, id],
        lastModified: Date.now() as Timestamp,
      });

      emit('SUBSCRIPTION_CREATED', {
        subscription: {
          id,
          name: subscription.name,
          amount: subscription.amount,
          cycle: subscription.cycle,
        },
      });

      return id;
    },

    updateSubscription: (id: string, data: UpdateSubscriptionDTO): void => {
      const state = get();
      const subscription = state.subscriptions[id];
      if (!subscription) return;

      const now = new Date().toISOString() as ISODateString;

      // Recalculate next renewal if billing day or cycle changed
      let nextRenewal = subscription.nextRenewal;
      if (data.billingDay !== undefined || data.cycle !== undefined) {
        const newBillingDay = data.billingDay ?? subscription.billingDay;
        const newCycle = data.cycle ?? subscription.cycle;
        nextRenewal = calculateNextRenewal(newBillingDay, newCycle, subscription.lastRenewal);
      }

      const updatedSubscription: Subscription = {
        ...subscription,
        ...data,
        nextRenewal,
        updatedAt: now,
      };

      set({
        subscriptions: { ...state.subscriptions, [id]: updatedSubscription },
        lastModified: Date.now() as Timestamp,
      });

      emit('SUBSCRIPTION_UPDATED', {
        subscription: {
          id,
          name: updatedSubscription.name,
          amount: updatedSubscription.amount,
        },
      });
    },

    deleteSubscription: (id: string): void => {
      const state = get();
      const subscription = state.subscriptions[id];
      if (!subscription) return;

      const { [id]: removed, ...remainingSubscriptions } = state.subscriptions;
      const newIds = state.subscriptionIds.filter((subId) => subId !== id);

      set({
        subscriptions: remainingSubscriptions,
        subscriptionIds: newIds,
        selectedSubscriptionId: state.selectedSubscriptionId === id ? null : state.selectedSubscriptionId,
        lastModified: Date.now() as Timestamp,
      });
    },

    // Status Operations
    cancelSubscription: (id: string): void => {
      const state = get();
      const subscription = state.subscriptions[id];
      if (!subscription || subscription.status === 'cancelled') return;

      const now = new Date().toISOString() as ISODateString;

      set({
        subscriptions: {
          ...state.subscriptions,
          [id]: {
            ...subscription,
            status: 'cancelled',
            updatedAt: now,
          },
        },
        lastModified: Date.now() as Timestamp,
      });

      emit('SUBSCRIPTION_CANCELLED', {
        subscription: {
          id,
          name: subscription.name,
        },
      });
    },

    pauseSubscription: (id: string): void => {
      const state = get();
      const subscription = state.subscriptions[id];
      if (!subscription || subscription.status !== 'active') return;

      const now = new Date().toISOString() as ISODateString;

      set({
        subscriptions: {
          ...state.subscriptions,
          [id]: {
            ...subscription,
            status: 'paused',
            updatedAt: now,
          },
        },
        lastModified: Date.now() as Timestamp,
      });

      emit('SUBSCRIPTION_PAUSED', {
        subscription: {
          id,
          name: subscription.name,
        },
      });
    },

    resumeSubscription: (id: string): void => {
      const state = get();
      const subscription = state.subscriptions[id];
      if (!subscription || subscription.status !== 'paused') return;

      const now = new Date().toISOString() as ISODateString;
      const nextRenewal = calculateNextRenewal(
        subscription.billingDay,
        subscription.cycle,
        subscription.lastRenewal
      );

      set({
        subscriptions: {
          ...state.subscriptions,
          [id]: {
            ...subscription,
            status: 'active',
            nextRenewal,
            updatedAt: now,
          },
        },
        lastModified: Date.now() as Timestamp,
      });

      emit('SUBSCRIPTION_RESUMED', {
        subscription: {
          id,
          name: subscription.name,
        },
      });
    },

    markRenewed: (id: string): void => {
      const state = get();
      const subscription = state.subscriptions[id];
      if (!subscription || subscription.status !== 'active') return;

      const now = new Date().toISOString() as ISODateString;
      const lastRenewal = getTodayDate();
      const nextRenewal = calculateNextRenewal(
        subscription.billingDay,
        subscription.cycle,
        lastRenewal
      );

      set({
        subscriptions: {
          ...state.subscriptions,
          [id]: {
            ...subscription,
            lastRenewal,
            nextRenewal,
            updatedAt: now,
          },
        },
        lastModified: Date.now() as Timestamp,
      });

      emit('SUBSCRIPTION_RENEWED', {
        subscription: {
          id,
          name: subscription.name,
          amount: subscription.amount,
          accountId: subscription.accountId,
        },
      });
    },

    // Selection
    selectSubscription: (id: string | null): void => {
      set({ selectedSubscriptionId: id });
    },

    // Getters
    getSubscriptionById: (id: string): Subscription | undefined => {
      return get().subscriptions[id];
    },

    getAllSubscriptions: (): Subscription[] => {
      const state = get();
      return state.subscriptionIds
        .map((id) => state.subscriptions[id])
        .filter(Boolean)
        .sort((a, b) => a.name.localeCompare(b.name));
    },

    getActiveSubscriptions: (): Subscription[] => {
      return get()
        .getAllSubscriptions()
        .filter((sub) => sub.status === 'active');
    },

    getSubscriptionsByStatus: (status: SubscriptionStatus): Subscription[] => {
      return get()
        .getAllSubscriptions()
        .filter((sub) => sub.status === status);
    },

    getSubscriptionsByCategory: (categoryId: string): Subscription[] => {
      return get()
        .getAllSubscriptions()
        .filter((sub) => sub.categoryId === categoryId);
    },

    getSubscriptionsByAccount: (accountId: string): Subscription[] => {
      return get()
        .getAllSubscriptions()
        .filter((sub) => sub.accountId === accountId);
    },

    getUpcomingRenewals: (days: number): UpcomingRenewal[] => {
      const activeSubscriptions = get().getActiveSubscriptions();

      return activeSubscriptions
        .filter((sub) => isRenewalUpcoming(sub.nextRenewal, days))
        .map((sub) => ({
          subscriptionId: sub.id,
          name: sub.name,
          amount: sub.amount,
          renewalDate: sub.nextRenewal,
          daysUntil: calculateDaysUntilRenewal(sub.nextRenewal),
        }))
        .sort((a, b) => a.daysUntil - b.daysUntil);
    },

    getOverdueRenewals: (): Subscription[] => {
      return get()
        .getActiveSubscriptions()
        .filter((sub) => calculateDaysUntilRenewal(sub.nextRenewal) < 0);
    },

    // Analytics
    getMonthlyTotal: (): number => {
      return get()
        .getActiveSubscriptions()
        .reduce((total, sub) => total + calculateMonthlyCost(sub.amount, sub.cycle), 0);
    },

    getYearlyTotal: (): number => {
      return get()
        .getActiveSubscriptions()
        .reduce((total, sub) => total + calculateYearlyCost(sub.amount, sub.cycle), 0);
    },

    getCostByCategory: (): SubscriptionCategoryTotal[] => {
      const activeSubscriptions = get().getActiveSubscriptions();
      const categoryMap = new Map<string, { count: number; monthlyTotal: number; yearlyTotal: number }>();

      for (const sub of activeSubscriptions) {
        const existing = categoryMap.get(sub.categoryId) ?? {
          count: 0,
          monthlyTotal: 0,
          yearlyTotal: 0,
        };

        categoryMap.set(sub.categoryId, {
          count: existing.count + 1,
          monthlyTotal: existing.monthlyTotal + calculateMonthlyCost(sub.amount, sub.cycle),
          yearlyTotal: existing.yearlyTotal + calculateYearlyCost(sub.amount, sub.cycle),
        });
      }

      return Array.from(categoryMap.entries())
        .map(([categoryId, data]) => ({
          categoryId,
          count: data.count,
          monthlyTotal: data.monthlyTotal,
          yearlyTotal: data.yearlyTotal,
        }))
        .sort((a, b) => b.monthlyTotal - a.monthlyTotal);
    },

    getCostSummary: (): SubscriptionCostSummary => {
      const allSubscriptions = get().getAllSubscriptions();
      const activeCount = allSubscriptions.filter((s) => s.status === 'active').length;
      const pausedCount = allSubscriptions.filter((s) => s.status === 'paused').length;
      const cancelledCount = allSubscriptions.filter((s) => s.status === 'cancelled').length;

      return {
        totalMonthly: get().getMonthlyTotal(),
        totalYearly: get().getYearlyTotal(),
        activeCount,
        pausedCount,
        cancelledCount,
        upcomingRenewals: get().getUpcomingRenewals(7).length,
        byCategory: get().getCostByCategory(),
      };
    },

    getSubscriptionsRenewingInMonth: (year: number, month: number): Subscription[] => {
      return get()
        .getActiveSubscriptions()
        .filter((sub) => {
          const renewalDate = new Date(sub.nextRenewal);
          return renewalDate.getFullYear() === year && renewalDate.getMonth() === month;
        });
    },

    // State
    setLoading: (isLoading: boolean): void => {
      set({ isLoading });
    },

    reset: (): void => {
      set(initialState);
      emit('STORE_RESET', { storeName: 'subscriptions' });
    },
  }),

  persist: createPersistConfig<SubscriptionState>(STORE_KEYS.subscriptions, {
    version: 1,
    partialize: (state) => ({
      subscriptions: state.subscriptions,
      subscriptionIds: state.subscriptionIds,
      lastModified: state.lastModified,
    }),
    merge: (persisted, current) => ({
      ...current,
      subscriptions: persisted.subscriptions ?? {},
      subscriptionIds: persisted.subscriptionIds ?? [],
      lastModified: persisted.lastModified ?? null,
    }),
  }),

  subscriptions,
  dependencies: ['featureFlags', 'settings'],
});

// ============================================================================
// Types Export
// ============================================================================

export type SubscriptionStore = SubscriptionState & SubscriptionActions;
