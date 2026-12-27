/**
 * Subscription Selectors for Elephinance.
 * Memoized selectors for accessing subscription state.
 */

import type { Subscription, SubscriptionStatus, BaseStoreState } from '../../../types';
import {
  useSubscriptionStore,
  type SubscriptionState,
  type SubscriptionActions,
} from './useSubscriptionStore';
import type { SubscriptionCostSummary, UpcomingRenewal } from './types';
import { calculateMonthlyCost, calculateYearlyCost, calculateDaysUntilRenewal, isRenewalUpcoming } from './types';

// ============================================================================
// Types
// ============================================================================

type SubscriptionStoreState = SubscriptionState & SubscriptionActions & BaseStoreState;
type Selector<T> = (state: SubscriptionStoreState) => T;

// ============================================================================
// Basic State Selectors
// ============================================================================

/**
 * Select all subscriptions record.
 */
export const selectSubscriptions: Selector<Record<string, Subscription>> = (state) => state.subscriptions;

/**
 * Select subscription IDs array.
 */
export const selectSubscriptionIds: Selector<readonly string[]> = (state) => state.subscriptionIds;

/**
 * Select loading state.
 */
export const selectSubscriptionIsLoading: Selector<boolean> = (state) => state.isLoading;

/**
 * Select selected subscription ID.
 */
export const selectSelectedSubscriptionId: Selector<string | null> = (state) => state.selectedSubscriptionId;

/**
 * Select hydration status.
 */
export const selectSubscriptionHasHydrated: Selector<boolean> = (state) => state._hasHydrated;

// ============================================================================
// Computed Selectors
// ============================================================================

/**
 * Select all subscriptions as array.
 */
export const selectAllSubscriptions: Selector<Subscription[]> = (state) => {
  return state.subscriptionIds
    .map((id) => state.subscriptions[id])
    .filter((sub): sub is Subscription => sub !== undefined)
    .sort((a, b) => a.name.localeCompare(b.name));
};

/**
 * Select total subscription count.
 */
export const selectSubscriptionCount: Selector<number> = (state) => {
  return state.subscriptionIds.length;
};

/**
 * Select active subscriptions.
 */
export const selectActiveSubscriptions: Selector<Subscription[]> = (state) => {
  return state.subscriptionIds
    .map((id) => state.subscriptions[id])
    .filter(
      (sub): sub is Subscription =>
        sub !== undefined && sub.status === 'active'
    )
    .sort((a, b) => a.name.localeCompare(b.name));
};

/**
 * Select active subscription count.
 */
export const selectActiveSubscriptionCount: Selector<number> = (state) => {
  return state.subscriptionIds.filter((id) => {
    const sub = state.subscriptions[id];
    return sub && sub.status === 'active';
  }).length;
};

/**
 * Select paused subscriptions.
 */
export const selectPausedSubscriptions: Selector<Subscription[]> = (state) => {
  return state.subscriptionIds
    .map((id) => state.subscriptions[id])
    .filter(
      (sub): sub is Subscription =>
        sub !== undefined && sub.status === 'paused'
    );
};

/**
 * Select cancelled subscriptions.
 */
export const selectCancelledSubscriptions: Selector<Subscription[]> = (state) => {
  return state.subscriptionIds
    .map((id) => state.subscriptions[id])
    .filter(
      (sub): sub is Subscription =>
        sub !== undefined && sub.status === 'cancelled'
    );
};

/**
 * Select selected subscription.
 */
export const selectSelectedSubscription: Selector<Subscription | null> = (state) => {
  if (!state.selectedSubscriptionId) return null;
  return state.subscriptions[state.selectedSubscriptionId] ?? null;
};

/**
 * Create selector for subscription by ID.
 */
export function selectSubscriptionById(id: string): Selector<Subscription | undefined> {
  return (state) => state.subscriptions[id];
}

/**
 * Select subscriptions by status.
 */
export function selectSubscriptionsByStatus(status: SubscriptionStatus): Selector<Subscription[]> {
  return (state) => {
    return state.subscriptionIds
      .map((id) => state.subscriptions[id])
      .filter(
        (sub): sub is Subscription =>
          sub !== undefined && sub.status === status
      );
  };
}

/**
 * Select subscriptions by category.
 */
export function selectSubscriptionsByCategory(categoryId: string): Selector<Subscription[]> {
  return (state) => {
    return state.subscriptionIds
      .map((id) => state.subscriptions[id])
      .filter(
        (sub): sub is Subscription =>
          sub !== undefined && sub.categoryId === categoryId
      );
  };
}

/**
 * Select subscriptions by account.
 */
export function selectSubscriptionsByAccount(accountId: string): Selector<Subscription[]> {
  return (state) => {
    return state.subscriptionIds
      .map((id) => state.subscriptions[id])
      .filter(
        (sub): sub is Subscription =>
          sub !== undefined && sub.accountId === accountId
      );
  };
}

// ============================================================================
// Cost Selectors
// ============================================================================

/**
 * Select monthly subscription cost.
 */
export const selectMonthlySubscriptionCost: Selector<number> = (state) => {
  return state.subscriptionIds
    .map((id) => state.subscriptions[id])
    .filter(
      (sub): sub is Subscription =>
        sub !== undefined && sub.status === 'active'
    )
    .reduce((total, sub) => total + calculateMonthlyCost(sub.amount, sub.cycle), 0);
};

/**
 * Select yearly subscription cost.
 */
export const selectYearlySubscriptionCost: Selector<number> = (state) => {
  return state.subscriptionIds
    .map((id) => state.subscriptions[id])
    .filter(
      (sub): sub is Subscription =>
        sub !== undefined && sub.status === 'active'
    )
    .reduce((total, sub) => total + calculateYearlyCost(sub.amount, sub.cycle), 0);
};

/**
 * Select subscription cost summary.
 */
export const selectSubscriptionCostSummary: Selector<SubscriptionCostSummary> = (state) => {
  return state.getCostSummary();
};

// ============================================================================
// Renewal Selectors
// ============================================================================

/**
 * Select upcoming renewals (within 7 days).
 */
export const selectUpcomingRenewals: Selector<UpcomingRenewal[]> = (state) => {
  return state.subscriptionIds
    .map((id) => state.subscriptions[id])
    .filter(
      (sub): sub is Subscription =>
        sub !== undefined && sub.status === 'active' && isRenewalUpcoming(sub.nextRenewal, 7)
    )
    .map((sub) => ({
      subscriptionId: sub.id,
      name: sub.name,
      amount: sub.amount,
      renewalDate: sub.nextRenewal,
      daysUntil: calculateDaysUntilRenewal(sub.nextRenewal),
    }))
    .sort((a, b) => a.daysUntil - b.daysUntil);
};

/**
 * Select upcoming renewal count.
 */
export const selectUpcomingRenewalCount: Selector<number> = (state) => {
  return state.subscriptionIds.filter((id) => {
    const sub = state.subscriptions[id];
    return sub && sub.status === 'active' && isRenewalUpcoming(sub.nextRenewal, 7);
  }).length;
};

/**
 * Select overdue renewals.
 */
export const selectOverdueRenewals: Selector<Subscription[]> = (state) => {
  return state.subscriptionIds
    .map((id) => state.subscriptions[id])
    .filter(
      (sub): sub is Subscription =>
        sub !== undefined &&
        sub.status === 'active' &&
        calculateDaysUntilRenewal(sub.nextRenewal) < 0
    );
};

/**
 * Create selector for upcoming renewals within N days.
 */
export function selectUpcomingRenewalsWithinDays(days: number): Selector<UpcomingRenewal[]> {
  return (state) => {
    return state.subscriptionIds
      .map((id) => state.subscriptions[id])
      .filter(
        (sub): sub is Subscription =>
          sub !== undefined && sub.status === 'active' && isRenewalUpcoming(sub.nextRenewal, days)
      )
      .map((sub) => ({
        subscriptionId: sub.id,
        name: sub.name,
        amount: sub.amount,
        renewalDate: sub.nextRenewal,
        daysUntil: calculateDaysUntilRenewal(sub.nextRenewal),
      }))
      .sort((a, b) => a.daysUntil - b.daysUntil);
  };
}

// ============================================================================
// Selector Hooks
// ============================================================================

/**
 * Hook to select all subscriptions.
 */
export function useSelectAllSubscriptions(): Subscription[] {
  return useSubscriptionStore(selectAllSubscriptions);
}

/**
 * Hook to select subscription count.
 */
export function useSelectSubscriptionCount(): number {
  return useSubscriptionStore(selectSubscriptionCount);
}

/**
 * Hook to select active subscriptions.
 */
export function useSelectActiveSubscriptions(): Subscription[] {
  return useSubscriptionStore(selectActiveSubscriptions);
}

/**
 * Hook to select active subscription count.
 */
export function useSelectActiveSubscriptionCount(): number {
  return useSubscriptionStore(selectActiveSubscriptionCount);
}

/**
 * Hook to select paused subscriptions.
 */
export function useSelectPausedSubscriptions(): Subscription[] {
  return useSubscriptionStore(selectPausedSubscriptions);
}

/**
 * Hook to select cancelled subscriptions.
 */
export function useSelectCancelledSubscriptions(): Subscription[] {
  return useSubscriptionStore(selectCancelledSubscriptions);
}

/**
 * Hook to select selected subscription.
 */
export function useSelectSelectedSubscription(): Subscription | null {
  return useSubscriptionStore(selectSelectedSubscription);
}

/**
 * Hook to select subscription by ID.
 */
export function useSelectSubscriptionById(id: string): Subscription | undefined {
  return useSubscriptionStore(selectSubscriptionById(id));
}

/**
 * Hook to select subscriptions by category.
 */
export function useSelectSubscriptionsByCategory(categoryId: string): Subscription[] {
  return useSubscriptionStore(selectSubscriptionsByCategory(categoryId));
}

/**
 * Hook to select subscriptions by account.
 */
export function useSelectSubscriptionsByAccount(accountId: string): Subscription[] {
  return useSubscriptionStore(selectSubscriptionsByAccount(accountId));
}

/**
 * Hook to select monthly subscription cost.
 */
export function useSelectMonthlySubscriptionCost(): number {
  return useSubscriptionStore(selectMonthlySubscriptionCost);
}

/**
 * Hook to select yearly subscription cost.
 */
export function useSelectYearlySubscriptionCost(): number {
  return useSubscriptionStore(selectYearlySubscriptionCost);
}

/**
 * Hook to select subscription cost summary.
 */
export function useSelectSubscriptionCostSummary(): SubscriptionCostSummary {
  return useSubscriptionStore(selectSubscriptionCostSummary);
}

/**
 * Hook to select upcoming renewals.
 */
export function useSelectUpcomingRenewals(): UpcomingRenewal[] {
  return useSubscriptionStore(selectUpcomingRenewals);
}

/**
 * Hook to select upcoming renewal count.
 */
export function useSelectUpcomingRenewalCount(): number {
  return useSubscriptionStore(selectUpcomingRenewalCount);
}

/**
 * Hook to select overdue renewals.
 */
export function useSelectOverdueRenewals(): Subscription[] {
  return useSubscriptionStore(selectOverdueRenewals);
}

/**
 * Hook to select loading state.
 */
export function useSelectSubscriptionLoading(): boolean {
  return useSubscriptionStore(selectSubscriptionIsLoading);
}

/**
 * Hook to select hydration status.
 */
export function useSelectSubscriptionHydrated(): boolean {
  return useSubscriptionStore(selectSubscriptionHasHydrated);
}
