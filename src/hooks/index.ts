/**
 * Hooks Module for Elephinance.
 * Central export point for all custom hooks.
 */

// ============================================================================
// Feature Flag Hooks
// ============================================================================
export {
  // Basic feature hooks
  useFeatureEnabled,
  useAllFeaturesEnabled,
  useAnyFeatureEnabled,
  // Feature actions
  useFeatureActions,
  // Category hooks
  useEnabledFeaturesInCategory,
  useAllCategoryFeaturesEnabled,
  useFeatureStats,
  // Premium feature hooks
  useHasPremiumFeatures,
  useDisabledPremiumFeatures,
  // Feature info hooks
  useFeatureInfo,
  useAllFeaturesWithInfo,
  useFeaturesByCategory,
  // Conditional rendering hooks
  useFeatureGate,
  useFeatureRequirement,
  // Hydration hook
  useFeatureFlagsReady,
  useAllFeatureFlags,
} from './useFeatureEnabled';

// ============================================================================
// Theme Hooks
// ============================================================================
export {
  // Main theme hook
  useTheme,
  // Simplified theme hooks
  useThemeColors,
  useIsDarkMode,
  useThemeSetting,
  useToggleTheme,
  // Color hooks
  useThemeColor,
  useThemeColorSet,
  // Status bar hook
  useStatusBarStyle,
  // System theme hooks
  useSystemColorScheme,
  useSystemThemeListener,
  // Theme color constants
  LIGHT_THEME_COLORS,
  DARK_THEME_COLORS,
  // Utility functions
  getSystemColorScheme,
  getContrastTextColor,
  withAlpha,
  createElevationStyle,
  // Types
  type ThemeContextValue,
} from './useTheme';

// ============================================================================
// Transaction Filtering Hooks
// ============================================================================
export {
  useFilteredTransactions,
  DEFAULT_TRANSACTION_FILTERS,
  type TransactionFilters,
  type UseFilteredTransactionsOptions,
  type UseFilteredTransactionsResult,
} from './useFilteredTransactions';
