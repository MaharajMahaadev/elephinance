/**
 * Feature Flag Store for Elephinance.
 * Manages feature toggles with persistence and cross-store synchronization.
 */

import type {
  FeatureFlags,
  FeatureFlagKey,
  FeatureFlagChangedPayload,
  StoreSubscription,
  Timestamp,
} from '../../../types';
import { DEFAULT_FEATURE_FLAGS } from '../../../types';
import { createAppStore, createPersistConfig } from '../../core/createStore';
import { STORE_KEYS } from '../../storage/storageKeys';

// ============================================================================
// Types
// ============================================================================

/**
 * Feature flag store state.
 */
export interface FeatureFlagState {
  /** All feature flags */
  readonly flags: FeatureFlags;
  /** Whether flags are being loaded */
  readonly isLoading: boolean;
  /** Last time flags were updated */
  readonly lastUpdated: Timestamp | null;
}

/**
 * Feature flag store actions.
 */
export interface FeatureFlagActions {
  /**
   * Set a single feature flag.
   * @param key - Feature flag key
   * @param value - New value
   */
  setFlag: (key: FeatureFlagKey, value: boolean) => void;

  /**
   * Set multiple feature flags at once.
   * @param flags - Partial flags object
   */
  setFlags: (flags: Partial<FeatureFlags>) => void;

  /**
   * Reset all flags to defaults.
   */
  resetFlags: () => void;

  /**
   * Check if a feature is enabled.
   * @param key - Feature flag key
   * @returns Boolean indicating if feature is enabled
   */
  isEnabled: (key: FeatureFlagKey) => boolean;

  /**
   * Toggle a feature flag.
   * @param key - Feature flag key
   */
  toggleFlag: (key: FeatureFlagKey) => void;

  /**
   * Enable a feature.
   * @param key - Feature flag key
   */
  enableFeature: (key: FeatureFlagKey) => void;

  /**
   * Disable a feature.
   * @param key - Feature flag key
   */
  disableFeature: (key: FeatureFlagKey) => void;

  /**
   * Get all enabled feature keys.
   * @returns Array of enabled feature keys
   */
  getEnabledFeatures: () => FeatureFlagKey[];

  /**
   * Get all disabled feature keys.
   * @returns Array of disabled feature keys
   */
  getDisabledFeatures: () => FeatureFlagKey[];

  /**
   * Check if multiple features are all enabled.
   * @param keys - Array of feature flag keys
   * @returns Boolean indicating if all features are enabled
   */
  areAllEnabled: (keys: FeatureFlagKey[]) => boolean;

  /**
   * Check if any of the features is enabled.
   * @param keys - Array of feature flag keys
   * @returns Boolean indicating if any feature is enabled
   */
  isAnyEnabled: (keys: FeatureFlagKey[]) => boolean;
}

/**
 * Initial state for feature flags.
 */
const initialState: FeatureFlagState = {
  flags: DEFAULT_FEATURE_FLAGS,
  isLoading: false,
  lastUpdated: null,
};

// ============================================================================
// Feature Categories
// ============================================================================

/**
 * Core features that are always available.
 */
export const CORE_FEATURES: readonly FeatureFlagKey[] = [
  'expenseTracking',
  'incomeTracking',
  'subscriptionManagement',
  'billReminders',
  'loanTracking',
  'investmentPortfolio',
  'budgetPlanning',
  'groupExpenses',
  'recurringTransactions',
] as const;

/**
 * Optional features that can be enabled.
 */
export const OPTIONAL_FEATURES: readonly FeatureFlagKey[] = [
  'splitExpenses',
  'cloudSync',
  'biometricAuth',
  'darkMode',
  'voiceInput',
  'ocrScanning',
  'notificationReading',
] as const;

/**
 * Premium features that require subscription.
 */
export const PREMIUM_FEATURES: readonly FeatureFlagKey[] = [
  'advancedAnalytics',
  'exportData',
  'multiCurrency',
  'aiInsights',
] as const;

/**
 * Experimental/beta features.
 */
export const EXPERIMENTAL_FEATURES: readonly FeatureFlagKey[] = [
  'betaFeatures',
] as const;

// ============================================================================
// Store Subscriptions
// ============================================================================

/**
 * Event subscriptions for cross-store sync.
 */
/**
 * Mutable feature flags type for internal updates.
 */
type MutableFeatureFlags = { -readonly [K in keyof FeatureFlags]: FeatureFlags[K] };

const subscriptions: readonly StoreSubscription[] = [
  // Listen for auth logout to potentially reset premium features
  {
    event: 'AUTH_LOGOUT',
    handler: (_payload, get, set) => {
      const state = get() as FeatureFlagState & FeatureFlagActions;
      // Disable premium features on logout
      const premiumToDisable: Partial<MutableFeatureFlags> = {};
      for (const key of PREMIUM_FEATURES) {
        if (state.flags[key]) {
          premiumToDisable[key] = false;
        }
      }
      if (Object.keys(premiumToDisable).length > 0) {
        set({
          flags: { ...state.flags, ...premiumToDisable } as FeatureFlags,
          lastUpdated: Date.now() as Timestamp,
        });
      }
    },
  },
];

// ============================================================================
// Store Creation
// ============================================================================

/**
 * Feature flag store hook.
 * Use this to access and modify feature flags throughout the app.
 *
 * @example
 * ```tsx
 * // In a component
 * const { flags, setFlag } = useFeatureFlagStore();
 *
 * // Check if feature is enabled
 * const isDarkModeEnabled = useFeatureFlagStore(state => state.flags.darkMode);
 *
 * // Toggle a feature
 * const toggleDarkMode = useFeatureFlagStore(state => state.toggleFlag);
 * toggleDarkMode('darkMode');
 * ```
 */
export const useFeatureFlagStore = createAppStore<FeatureFlagState, FeatureFlagActions>({
  name: 'featureFlags',
  initialState,
  actions: (set, get, emit) => ({
    setFlag: (key: FeatureFlagKey, value: boolean) => {
      const currentState = get();
      const currentValue = currentState.flags[key];

      // Skip if value hasn't changed
      if (currentValue === value) {
        return;
      }

      const newFlags = {
        ...currentState.flags,
        [key]: value,
      };

      set({
        flags: newFlags,
        lastUpdated: Date.now() as Timestamp,
      });

      // Emit event for cross-store sync
      const payload: FeatureFlagChangedPayload = {
        key,
        value,
        flags: newFlags,
      };
      emit('FEATURE_FLAG_CHANGED', payload);
    },

    setFlags: (flagsToSet: Partial<FeatureFlags>) => {
      const currentState = get();
      const changedKeys: FeatureFlagKey[] = [];

      // Find which flags actually changed
      for (const [key, value] of Object.entries(flagsToSet)) {
        if (currentState.flags[key as FeatureFlagKey] !== value) {
          changedKeys.push(key as FeatureFlagKey);
        }
      }

      // Skip if nothing changed
      if (changedKeys.length === 0) {
        return;
      }

      const newFlags = {
        ...currentState.flags,
        ...flagsToSet,
      };

      set({
        flags: newFlags,
        lastUpdated: Date.now() as Timestamp,
      });

      // Emit event with all changed keys
      const payload: FeatureFlagChangedPayload = {
        keys: changedKeys,
        flags: newFlags,
      };
      emit('FEATURE_FLAG_CHANGED', payload);
    },

    resetFlags: () => {
      set({
        flags: DEFAULT_FEATURE_FLAGS,
        lastUpdated: Date.now() as Timestamp,
      });

      const payload: FeatureFlagChangedPayload = {
        reset: true,
        flags: DEFAULT_FEATURE_FLAGS,
      };
      emit('FEATURE_FLAG_CHANGED', payload);
    },

    isEnabled: (key: FeatureFlagKey): boolean => {
      return get().flags[key];
    },

    toggleFlag: (key: FeatureFlagKey) => {
      const currentState = get();
      const currentValue = currentState.flags[key];
      get().setFlag(key, !currentValue);
    },

    enableFeature: (key: FeatureFlagKey) => {
      get().setFlag(key, true);
    },

    disableFeature: (key: FeatureFlagKey) => {
      get().setFlag(key, false);
    },

    getEnabledFeatures: (): FeatureFlagKey[] => {
      const { flags } = get();
      return (Object.keys(flags) as FeatureFlagKey[]).filter((key) => flags[key]);
    },

    getDisabledFeatures: (): FeatureFlagKey[] => {
      const { flags } = get();
      return (Object.keys(flags) as FeatureFlagKey[]).filter((key) => !flags[key]);
    },

    areAllEnabled: (keys: FeatureFlagKey[]): boolean => {
      const { flags } = get();
      return keys.every((key) => flags[key]);
    },

    isAnyEnabled: (keys: FeatureFlagKey[]): boolean => {
      const { flags } = get();
      return keys.some((key) => flags[key]);
    },
  }),

  persist: createPersistConfig<FeatureFlagState>(STORE_KEYS.featureFlags, {
    version: 1,
    partialize: (state) => ({
      flags: state.flags,
      lastUpdated: state.lastUpdated,
    }),
    merge: (persisted, current) => ({
      ...current,
      flags: {
        ...DEFAULT_FEATURE_FLAGS,
        ...(persisted.flags ?? {}),
      },
      lastUpdated: persisted.lastUpdated ?? null,
    }),
    migrate: (persistedState: unknown, version: number) => {
      const state = persistedState as Partial<FeatureFlagState>;

      if (version === 0) {
        // Migration from version 0 to 1
        // Add any new flags that didn't exist before
        return {
          ...initialState,
          flags: {
            ...DEFAULT_FEATURE_FLAGS,
            ...(state.flags ?? {}),
          },
          lastUpdated: state.lastUpdated ?? null,
        };
      }

      // Return state as-is for current version
      return {
        ...initialState,
        ...state,
        flags: {
          ...DEFAULT_FEATURE_FLAGS,
          ...(state.flags ?? {}),
        },
      };
    },
  }),

  subscriptions,
});

// ============================================================================
// Utility Types
// ============================================================================

/**
 * Feature flag store type.
 */
export type FeatureFlagStore = FeatureFlagState & FeatureFlagActions;

/**
 * Feature category type.
 */
export type FeatureCategory = 'core' | 'optional' | 'premium' | 'experimental';

/**
 * Get the category of a feature.
 * @param key - Feature flag key
 * @returns Feature category
 */
export function getFeatureCategory(key: FeatureFlagKey): FeatureCategory {
  if (CORE_FEATURES.includes(key)) return 'core';
  if (OPTIONAL_FEATURES.includes(key)) return 'optional';
  if (PREMIUM_FEATURES.includes(key)) return 'premium';
  if (EXPERIMENTAL_FEATURES.includes(key)) return 'experimental';
  return 'optional'; // Default fallback
}

/**
 * Get features by category.
 * @param category - Feature category
 * @returns Array of feature keys
 */
export function getFeaturesByCategory(category: FeatureCategory): readonly FeatureFlagKey[] {
  switch (category) {
    case 'core':
      return CORE_FEATURES;
    case 'optional':
      return OPTIONAL_FEATURES;
    case 'premium':
      return PREMIUM_FEATURES;
    case 'experimental':
      return EXPERIMENTAL_FEATURES;
    default:
      return [];
  }
}

/**
 * Feature flag display info.
 */
export interface FeatureFlagInfo {
  key: FeatureFlagKey;
  name: string;
  description: string;
  category: FeatureCategory;
  requiresPremium: boolean;
}

/**
 * Get display info for all feature flags.
 */
export const FEATURE_FLAG_INFO: Record<FeatureFlagKey, FeatureFlagInfo> = {
  expenseTracking: {
    key: 'expenseTracking',
    name: 'Expense Tracking',
    description: 'Track your daily expenses and spending',
    category: 'core',
    requiresPremium: false,
  },
  incomeTracking: {
    key: 'incomeTracking',
    name: 'Income Tracking',
    description: 'Track your income sources',
    category: 'core',
    requiresPremium: false,
  },
  subscriptionManagement: {
    key: 'subscriptionManagement',
    name: 'Subscription Management',
    description: 'Manage recurring subscriptions',
    category: 'core',
    requiresPremium: false,
  },
  billReminders: {
    key: 'billReminders',
    name: 'Bill Reminders',
    description: 'Get reminders for upcoming bills',
    category: 'core',
    requiresPremium: false,
  },
  loanTracking: {
    key: 'loanTracking',
    name: 'Loan Tracking',
    description: 'Track loans and EMI payments',
    category: 'core',
    requiresPremium: false,
  },
  investmentPortfolio: {
    key: 'investmentPortfolio',
    name: 'Investment Portfolio',
    description: 'Track your investments',
    category: 'core',
    requiresPremium: false,
  },
  budgetPlanning: {
    key: 'budgetPlanning',
    name: 'Budget Planning',
    description: 'Set and track budgets',
    category: 'core',
    requiresPremium: false,
  },
  groupExpenses: {
    key: 'groupExpenses',
    name: 'Group Expenses',
    description: 'Organize expenses by groups',
    category: 'core',
    requiresPremium: false,
  },
  recurringTransactions: {
    key: 'recurringTransactions',
    name: 'Recurring Transactions',
    description: 'Set up recurring transactions',
    category: 'core',
    requiresPremium: false,
  },
  splitExpenses: {
    key: 'splitExpenses',
    name: 'Split Expenses',
    description: 'Split expenses with friends',
    category: 'optional',
    requiresPremium: false,
  },
  cloudSync: {
    key: 'cloudSync',
    name: 'Cloud Sync',
    description: 'Sync data across devices',
    category: 'optional',
    requiresPremium: false,
  },
  biometricAuth: {
    key: 'biometricAuth',
    name: 'Biometric Authentication',
    description: 'Use fingerprint or face to unlock',
    category: 'optional',
    requiresPremium: false,
  },
  darkMode: {
    key: 'darkMode',
    name: 'Dark Mode',
    description: 'Enable dark theme',
    category: 'optional',
    requiresPremium: false,
  },
  advancedAnalytics: {
    key: 'advancedAnalytics',
    name: 'Advanced Analytics',
    description: 'Detailed spending insights',
    category: 'premium',
    requiresPremium: true,
  },
  exportData: {
    key: 'exportData',
    name: 'Export Data',
    description: 'Export your data to CSV/PDF',
    category: 'premium',
    requiresPremium: true,
  },
  multiCurrency: {
    key: 'multiCurrency',
    name: 'Multi-Currency',
    description: 'Support for multiple currencies',
    category: 'premium',
    requiresPremium: true,
  },
  aiInsights: {
    key: 'aiInsights',
    name: 'AI Insights',
    description: 'AI-powered spending insights',
    category: 'premium',
    requiresPremium: true,
  },
  voiceInput: {
    key: 'voiceInput',
    name: 'Voice Input',
    description: 'Add expenses by voice',
    category: 'optional',
    requiresPremium: false,
  },
  ocrScanning: {
    key: 'ocrScanning',
    name: 'Receipt Scanning',
    description: 'Scan receipts to add expenses',
    category: 'optional',
    requiresPremium: false,
  },
  notificationReading: {
    key: 'notificationReading',
    name: 'Notification Reading',
    description: 'Auto-track from payment notifications',
    category: 'optional',
    requiresPremium: false,
  },
  betaFeatures: {
    key: 'betaFeatures',
    name: 'Beta Features',
    description: 'Try experimental features',
    category: 'experimental',
    requiresPremium: false,
  },
};
