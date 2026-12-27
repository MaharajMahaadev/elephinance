/**
 * Store Initialization
 * Imports all stores to trigger their registration with the store registry.
 * This must be imported before HydrationGate to ensure stores are available.
 */

// Import store hooks directly to ensure they're created
// Order matters - featureFlags must come first as other stores depend on it
import { useFeatureFlagStore } from './slices/featureFlags/useFeatureFlagStore';
import { useSettingsStore } from './slices/settings/useSettingsStore';
import { useAccountStore } from './slices/accounts/useAccountStore';
import { useExpenseStore } from './slices/expenses/useExpenseStore';
import { useIncomeStore } from './slices/income/useIncomeStore';
import { useSubscriptionStore } from './slices/subscriptions/useSubscriptionStore';
import { useBillStore } from './slices/bills/useBillStore';

// Reference stores to ensure they're not tree-shaken
const _stores = {
  useFeatureFlagStore,
  useSettingsStore,
  useAccountStore,
  useExpenseStore,
  useIncomeStore,
  useSubscriptionStore,
  useBillStore,
};

// Export a flag to indicate initialization is complete
export const storesInitialized = true;

if (__DEV__) {
  console.log('[initStores] All stores imported:', Object.keys(_stores));
}

declare const __DEV__: boolean;
