/**
 * Feature Flags Store Module.
 * Central export point for feature flag functionality.
 */

// Store
export {
  useFeatureFlagStore,
  type FeatureFlagState,
  type FeatureFlagActions,
  type FeatureFlagStore,
  type FeatureCategory,
  // Feature categories
  CORE_FEATURES,
  OPTIONAL_FEATURES,
  PREMIUM_FEATURES,
  EXPERIMENTAL_FEATURES,
  // Utility functions
  getFeatureCategory,
  getFeaturesByCategory,
  // Feature info
  FEATURE_FLAG_INFO,
  type FeatureFlagInfo,
} from './useFeatureFlagStore';

// Selectors
export {
  // Basic selectors
  selectFeatureFlags,
  selectIsLoading,
  selectLastUpdated,
  selectHasHydrated,
  // Feature-specific selectors
  selectIsFeatureEnabled,
  selectExpenseTracking,
  selectIncomeTracking,
  selectSubscriptionManagement,
  selectBillReminders,
  selectLoanTracking,
  selectInvestmentPortfolio,
  selectBudgetPlanning,
  selectGroupExpenses,
  selectRecurringTransactions,
  selectSplitExpenses,
  selectCloudSync,
  selectBiometricAuth,
  selectDarkMode,
  selectAdvancedAnalytics,
  selectExportData,
  selectMultiCurrency,
  selectAiInsights,
  selectVoiceInput,
  selectOcrScanning,
  selectNotificationReading,
  selectBetaFeatures,
  // Category selectors
  selectEnabledFeatures,
  selectDisabledFeatures,
  selectCoreFeatures,
  selectOptionalFeatures,
  selectPremiumFeatures,
  selectExperimentalFeatures,
  selectEnabledCoreFeatures,
  selectEnabledOptionalFeatures,
  selectEnabledPremiumFeatures,
  // Computed selectors
  selectHasAnyPremiumFeature,
  selectAllCoreFeaturesEnabled,
  selectFeatureCount,
  selectFeatureCountByCategory,
  // Selector hooks
  useSelectFeatureFlags,
  useSelectIsFeatureEnabled,
  useSelectEnabledFeatures,
  useSelectCoreFeatures,
  useSelectPremiumFeatures,
  useSelectHasAnyPremiumFeature,
  useSelectFeatureCount,
  // Utility functions
  createCompoundFeatureSelector,
  createFilteredFeatureSelector,
} from './selectors';
