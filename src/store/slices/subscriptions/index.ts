/**
 * Subscription Store Module.
 * Central export point for subscription functionality.
 */

// Types
export type {
  CreateSubscriptionDTO,
  UpdateSubscriptionDTO,
  SubscriptionWithMeta,
  SubscriptionCategoryTotal,
  SubscriptionCostSummary,
  UpcomingRenewal,
} from './types';

export {
  DEFAULT_REMINDER_DAYS,
  CYCLE_TO_MONTHS,
  CYCLE_NAMES,
  STATUS_NAMES,
  generateSubscriptionId,
  calculateMonthlyCost,
  calculateYearlyCost,
  calculateNextRenewal,
  calculateDaysUntilRenewal,
  isRenewalUpcoming,
  isRenewalOverdue,
  formatCycle,
  formatStatus,
  validateSubscriptionData,
} from './types';

// Store
export {
  useSubscriptionStore,
  type SubscriptionState,
  type SubscriptionActions,
  type SubscriptionStore,
} from './useSubscriptionStore';

// Selectors
export {
  // Basic selectors
  selectSubscriptions,
  selectSubscriptionIds,
  selectSubscriptionIsLoading,
  selectSelectedSubscriptionId,
  selectSubscriptionHasHydrated,
  // Computed selectors
  selectAllSubscriptions,
  selectSubscriptionCount,
  selectActiveSubscriptions,
  selectActiveSubscriptionCount,
  selectPausedSubscriptions,
  selectCancelledSubscriptions,
  selectSelectedSubscription,
  selectSubscriptionById,
  selectSubscriptionsByStatus,
  selectSubscriptionsByCategory,
  selectSubscriptionsByAccount,
  // Cost selectors
  selectMonthlySubscriptionCost,
  selectYearlySubscriptionCost,
  selectSubscriptionCostSummary,
  // Renewal selectors
  selectUpcomingRenewals,
  selectUpcomingRenewalCount,
  selectOverdueRenewals,
  selectUpcomingRenewalsWithinDays,
  // Hooks
  useSelectAllSubscriptions,
  useSelectSubscriptionCount,
  useSelectActiveSubscriptions,
  useSelectActiveSubscriptionCount,
  useSelectPausedSubscriptions,
  useSelectCancelledSubscriptions,
  useSelectSelectedSubscription,
  useSelectSubscriptionById,
  useSelectSubscriptionsByCategory,
  useSelectSubscriptionsByAccount,
  useSelectMonthlySubscriptionCost,
  useSelectYearlySubscriptionCost,
  useSelectSubscriptionCostSummary,
  useSelectUpcomingRenewals,
  useSelectUpcomingRenewalCount,
  useSelectOverdueRenewals,
  useSelectSubscriptionLoading,
  useSelectSubscriptionHydrated,
} from './selectors';
