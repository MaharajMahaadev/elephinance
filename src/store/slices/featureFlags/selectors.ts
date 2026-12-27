/**
 * Feature Flag Selectors for Elephinance.
 * Memoized selectors for accessing feature flag state.
 */

import type { FeatureFlags, FeatureFlagKey, BaseStoreState } from '../../../types';
import {
  useFeatureFlagStore,
  type FeatureFlagState,
  type FeatureFlagActions,
  CORE_FEATURES,
  OPTIONAL_FEATURES,
  PREMIUM_FEATURES,
  EXPERIMENTAL_FEATURES,
} from './useFeatureFlagStore';

// ============================================================================
// Types
// ============================================================================

/**
 * Full feature flag store state with actions.
 */
type FeatureFlagStoreState = FeatureFlagState & FeatureFlagActions & BaseStoreState;

/**
 * Selector function type.
 */
type Selector<T> = (state: FeatureFlagStoreState) => T;

// ============================================================================
// Basic Selectors
// ============================================================================

/**
 * Select all feature flags.
 */
export const selectFeatureFlags: Selector<FeatureFlags> = (state) => state.flags;

/**
 * Select whether flags are loading.
 */
export const selectIsLoading: Selector<boolean> = (state) => state.isLoading;

/**
 * Select last updated timestamp.
 */
export const selectLastUpdated: Selector<number | null> = (state) => state.lastUpdated;

/**
 * Select whether store has hydrated.
 */
export const selectHasHydrated: Selector<boolean> = (state) => state._hasHydrated;

// ============================================================================
// Feature-Specific Selectors
// ============================================================================

/**
 * Create a selector for a specific feature flag.
 * @param key - Feature flag key
 * @returns Selector for the feature flag value
 */
export function selectIsFeatureEnabled(key: FeatureFlagKey): Selector<boolean> {
  return (state) => state.flags[key];
}

/**
 * Individual feature selectors for convenience.
 */
export const selectExpenseTracking: Selector<boolean> = (state) => state.flags.expenseTracking;
export const selectIncomeTracking: Selector<boolean> = (state) => state.flags.incomeTracking;
export const selectSubscriptionManagement: Selector<boolean> = (state) => state.flags.subscriptionManagement;
export const selectBillReminders: Selector<boolean> = (state) => state.flags.billReminders;
export const selectLoanTracking: Selector<boolean> = (state) => state.flags.loanTracking;
export const selectInvestmentPortfolio: Selector<boolean> = (state) => state.flags.investmentPortfolio;
export const selectBudgetPlanning: Selector<boolean> = (state) => state.flags.budgetPlanning;
export const selectGroupExpenses: Selector<boolean> = (state) => state.flags.groupExpenses;
export const selectRecurringTransactions: Selector<boolean> = (state) => state.flags.recurringTransactions;
export const selectSplitExpenses: Selector<boolean> = (state) => state.flags.splitExpenses;
export const selectCloudSync: Selector<boolean> = (state) => state.flags.cloudSync;
export const selectBiometricAuth: Selector<boolean> = (state) => state.flags.biometricAuth;
export const selectDarkMode: Selector<boolean> = (state) => state.flags.darkMode;
export const selectAdvancedAnalytics: Selector<boolean> = (state) => state.flags.advancedAnalytics;
export const selectExportData: Selector<boolean> = (state) => state.flags.exportData;
export const selectMultiCurrency: Selector<boolean> = (state) => state.flags.multiCurrency;
export const selectAiInsights: Selector<boolean> = (state) => state.flags.aiInsights;
export const selectVoiceInput: Selector<boolean> = (state) => state.flags.voiceInput;
export const selectOcrScanning: Selector<boolean> = (state) => state.flags.ocrScanning;
export const selectNotificationReading: Selector<boolean> = (state) => state.flags.notificationReading;
export const selectBetaFeatures: Selector<boolean> = (state) => state.flags.betaFeatures;

// ============================================================================
// Category Selectors
// ============================================================================

/**
 * Select all enabled features.
 */
export const selectEnabledFeatures: Selector<FeatureFlagKey[]> = (state) => {
  return (Object.keys(state.flags) as FeatureFlagKey[]).filter(
    (key) => state.flags[key]
  );
};

/**
 * Select all disabled features.
 */
export const selectDisabledFeatures: Selector<FeatureFlagKey[]> = (state) => {
  return (Object.keys(state.flags) as FeatureFlagKey[]).filter(
    (key) => !state.flags[key]
  );
};

/**
 * Select core features status.
 */
export const selectCoreFeatures: Selector<Record<FeatureFlagKey, boolean>> = (state) => {
  const result = {} as Record<FeatureFlagKey, boolean>;
  for (const key of CORE_FEATURES) {
    result[key] = state.flags[key];
  }
  return result;
};

/**
 * Select optional features status.
 */
export const selectOptionalFeatures: Selector<Record<FeatureFlagKey, boolean>> = (state) => {
  const result = {} as Record<FeatureFlagKey, boolean>;
  for (const key of OPTIONAL_FEATURES) {
    result[key] = state.flags[key];
  }
  return result;
};

/**
 * Select premium features status.
 */
export const selectPremiumFeatures: Selector<Record<FeatureFlagKey, boolean>> = (state) => {
  const result = {} as Record<FeatureFlagKey, boolean>;
  for (const key of PREMIUM_FEATURES) {
    result[key] = state.flags[key];
  }
  return result;
};

/**
 * Select experimental features status.
 */
export const selectExperimentalFeatures: Selector<Record<FeatureFlagKey, boolean>> = (state) => {
  const result = {} as Record<FeatureFlagKey, boolean>;
  for (const key of EXPERIMENTAL_FEATURES) {
    result[key] = state.flags[key];
  }
  return result;
};

/**
 * Select enabled core features.
 */
export const selectEnabledCoreFeatures: Selector<FeatureFlagKey[]> = (state) => {
  return CORE_FEATURES.filter((key) => state.flags[key]) as FeatureFlagKey[];
};

/**
 * Select enabled optional features.
 */
export const selectEnabledOptionalFeatures: Selector<FeatureFlagKey[]> = (state) => {
  return OPTIONAL_FEATURES.filter((key) => state.flags[key]) as FeatureFlagKey[];
};

/**
 * Select enabled premium features.
 */
export const selectEnabledPremiumFeatures: Selector<FeatureFlagKey[]> = (state) => {
  return PREMIUM_FEATURES.filter((key) => state.flags[key]) as FeatureFlagKey[];
};

// ============================================================================
// Computed Selectors
// ============================================================================

/**
 * Select whether any premium feature is enabled.
 */
export const selectHasAnyPremiumFeature: Selector<boolean> = (state) => {
  return PREMIUM_FEATURES.some((key) => state.flags[key]);
};

/**
 * Select whether all core features are enabled.
 */
export const selectAllCoreFeaturesEnabled: Selector<boolean> = (state) => {
  return CORE_FEATURES.every((key) => state.flags[key]);
};

/**
 * Select feature count.
 */
export const selectFeatureCount: Selector<{
  total: number;
  enabled: number;
  disabled: number;
}> = (state) => {
  const keys = Object.keys(state.flags) as FeatureFlagKey[];
  const enabled = keys.filter((key) => state.flags[key]).length;
  return {
    total: keys.length,
    enabled,
    disabled: keys.length - enabled,
  };
};

/**
 * Select feature count by category.
 */
export const selectFeatureCountByCategory: Selector<{
  core: { total: number; enabled: number };
  optional: { total: number; enabled: number };
  premium: { total: number; enabled: number };
  experimental: { total: number; enabled: number };
}> = (state) => {
  return {
    core: {
      total: CORE_FEATURES.length,
      enabled: CORE_FEATURES.filter((key) => state.flags[key]).length,
    },
    optional: {
      total: OPTIONAL_FEATURES.length,
      enabled: OPTIONAL_FEATURES.filter((key) => state.flags[key]).length,
    },
    premium: {
      total: PREMIUM_FEATURES.length,
      enabled: PREMIUM_FEATURES.filter((key) => state.flags[key]).length,
    },
    experimental: {
      total: EXPERIMENTAL_FEATURES.length,
      enabled: EXPERIMENTAL_FEATURES.filter((key) => state.flags[key]).length,
    },
  };
};

// ============================================================================
// Selector Hooks
// ============================================================================

/**
 * Hook to select all feature flags.
 */
export function useSelectFeatureFlags(): FeatureFlags {
  return useFeatureFlagStore(selectFeatureFlags);
}

/**
 * Hook to check if a specific feature is enabled.
 * @param key - Feature flag key
 * @returns Boolean indicating if feature is enabled
 */
export function useSelectIsFeatureEnabled(key: FeatureFlagKey): boolean {
  return useFeatureFlagStore((state) => state.flags[key]);
}

/**
 * Hook to select enabled features.
 */
export function useSelectEnabledFeatures(): FeatureFlagKey[] {
  return useFeatureFlagStore(selectEnabledFeatures);
}

/**
 * Hook to select core features.
 */
export function useSelectCoreFeatures(): Record<FeatureFlagKey, boolean> {
  return useFeatureFlagStore(selectCoreFeatures);
}

/**
 * Hook to select premium features.
 */
export function useSelectPremiumFeatures(): Record<FeatureFlagKey, boolean> {
  return useFeatureFlagStore(selectPremiumFeatures);
}

/**
 * Hook to check if any premium feature is enabled.
 */
export function useSelectHasAnyPremiumFeature(): boolean {
  return useFeatureFlagStore(selectHasAnyPremiumFeature);
}

/**
 * Hook to get feature count.
 */
export function useSelectFeatureCount(): {
  total: number;
  enabled: number;
  disabled: number;
} {
  return useFeatureFlagStore(selectFeatureCount);
}

// ============================================================================
// Utility Functions
// ============================================================================

/**
 * Create a compound selector that checks multiple features.
 * @param keys - Array of feature keys
 * @param mode - 'all' requires all features, 'any' requires at least one
 * @returns Selector that returns boolean
 */
export function createCompoundFeatureSelector(
  keys: FeatureFlagKey[],
  mode: 'all' | 'any' = 'all'
): Selector<boolean> {
  return (state) => {
    if (mode === 'all') {
      return keys.every((key) => state.flags[key]);
    }
    return keys.some((key) => state.flags[key]);
  };
}

/**
 * Create a selector that returns features matching a predicate.
 * @param predicate - Function to test each feature
 * @returns Selector that returns matching feature keys
 */
export function createFilteredFeatureSelector(
  predicate: (key: FeatureFlagKey, enabled: boolean) => boolean
): Selector<FeatureFlagKey[]> {
  return (state) => {
    return (Object.keys(state.flags) as FeatureFlagKey[]).filter((key) =>
      predicate(key, state.flags[key])
    );
  };
}
