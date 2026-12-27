/**
 * Feature Flag Hooks for Elephinance.
 * Convenient hooks for checking feature availability throughout the app.
 */

import { useCallback, useMemo } from 'react';
import type { FeatureFlagKey, FeatureFlags } from '../types';
import {
  useFeatureFlagStore,
  getFeatureCategory,
  CORE_FEATURES,
  OPTIONAL_FEATURES,
  PREMIUM_FEATURES,
  EXPERIMENTAL_FEATURES,
  FEATURE_FLAG_INFO,
  type FeatureCategory,
  type FeatureFlagInfo,
} from '../store/slices/featureFlags';

// ============================================================================
// Basic Feature Hooks
// ============================================================================

/**
 * Check if a single feature is enabled.
 *
 * @param key - Feature flag key to check
 * @returns Boolean indicating if feature is enabled
 *
 * @example
 * ```tsx
 * function MyComponent() {
 *   const isDarkModeEnabled = useFeatureEnabled('darkMode');
 *
 *   if (!isDarkModeEnabled) {
 *     return null;
 *   }
 *
 *   return <DarkModeToggle />;
 * }
 * ```
 */
export function useFeatureEnabled(key: FeatureFlagKey): boolean {
  return useFeatureFlagStore((state) => state.flags[key]);
}

/**
 * Check if multiple features are all enabled.
 *
 * @param keys - Array of feature flag keys to check
 * @returns Boolean indicating if ALL features are enabled
 *
 * @example
 * ```tsx
 * function PremiumFeature() {
 *   const hasAllPremium = useAllFeaturesEnabled(['advancedAnalytics', 'exportData']);
 *
 *   if (!hasAllPremium) {
 *     return <UpgradePrompt />;
 *   }
 *
 *   return <PremiumContent />;
 * }
 * ```
 */
export function useAllFeaturesEnabled(keys: FeatureFlagKey[]): boolean {
  const flags = useFeatureFlagStore((state) => state.flags);
  return useMemo(() => keys.every((key) => flags[key]), [flags, keys]);
}

/**
 * Check if any of the specified features is enabled.
 *
 * @param keys - Array of feature flag keys to check
 * @returns Boolean indicating if ANY feature is enabled
 *
 * @example
 * ```tsx
 * function InputOptions() {
 *   const hasAnyInputMethod = useAnyFeatureEnabled(['voiceInput', 'ocrScanning']);
 *
 *   if (!hasAnyInputMethod) {
 *     return <ManualInputOnly />;
 *   }
 *
 *   return <SmartInputOptions />;
 * }
 * ```
 */
export function useAnyFeatureEnabled(keys: FeatureFlagKey[]): boolean {
  const flags = useFeatureFlagStore((state) => state.flags);
  return useMemo(() => keys.some((key) => flags[key]), [flags, keys]);
}

// ============================================================================
// Feature Actions Hooks
// ============================================================================

/**
 * Get actions to toggle features.
 *
 * @returns Object with feature toggle actions
 *
 * @example
 * ```tsx
 * function FeatureSettings() {
 *   const { toggleFeature, enableFeature, disableFeature } = useFeatureActions();
 *
 *   return (
 *     <Button onPress={() => toggleFeature('darkMode')}>
 *       Toggle Dark Mode
 *     </Button>
 *   );
 * }
 * ```
 */
export function useFeatureActions() {
  const toggleFlag = useFeatureFlagStore((state) => state.toggleFlag);
  const enableFeature = useFeatureFlagStore((state) => state.enableFeature);
  const disableFeature = useFeatureFlagStore((state) => state.disableFeature);
  const setFlag = useFeatureFlagStore((state) => state.setFlag);
  const setFlags = useFeatureFlagStore((state) => state.setFlags);
  const resetFlags = useFeatureFlagStore((state) => state.resetFlags);

  return useMemo(
    () => ({
      toggleFeature: toggleFlag,
      enableFeature,
      disableFeature,
      setFeature: setFlag,
      setFeatures: setFlags,
      resetFeatures: resetFlags,
    }),
    [toggleFlag, enableFeature, disableFeature, setFlag, setFlags, resetFlags]
  );
}

// ============================================================================
// Category Hooks
// ============================================================================

/**
 * Get all enabled features in a category.
 *
 * @param category - Feature category
 * @returns Array of enabled feature keys in that category
 */
export function useEnabledFeaturesInCategory(category: FeatureCategory): FeatureFlagKey[] {
  const flags = useFeatureFlagStore((state) => state.flags);

  return useMemo(() => {
    let categoryFeatures: readonly FeatureFlagKey[];
    switch (category) {
      case 'core':
        categoryFeatures = CORE_FEATURES;
        break;
      case 'optional':
        categoryFeatures = OPTIONAL_FEATURES;
        break;
      case 'premium':
        categoryFeatures = PREMIUM_FEATURES;
        break;
      case 'experimental':
        categoryFeatures = EXPERIMENTAL_FEATURES;
        break;
      default:
        categoryFeatures = [];
    }
    return categoryFeatures.filter((key) => flags[key]) as FeatureFlagKey[];
  }, [flags, category]);
}

/**
 * Check if all features in a category are enabled.
 *
 * @param category - Feature category
 * @returns Boolean indicating if all features in category are enabled
 */
export function useAllCategoryFeaturesEnabled(category: FeatureCategory): boolean {
  const flags = useFeatureFlagStore((state) => state.flags);

  return useMemo(() => {
    let categoryFeatures: readonly FeatureFlagKey[];
    switch (category) {
      case 'core':
        categoryFeatures = CORE_FEATURES;
        break;
      case 'optional':
        categoryFeatures = OPTIONAL_FEATURES;
        break;
      case 'premium':
        categoryFeatures = PREMIUM_FEATURES;
        break;
      case 'experimental':
        categoryFeatures = EXPERIMENTAL_FEATURES;
        break;
      default:
        return false;
    }
    return categoryFeatures.every((key) => flags[key]);
  }, [flags, category]);
}

/**
 * Get feature count statistics.
 *
 * @returns Object with feature counts
 */
export function useFeatureStats() {
  const flags = useFeatureFlagStore((state) => state.flags);

  return useMemo(() => {
    const all = Object.keys(flags) as FeatureFlagKey[];
    const enabled = all.filter((key) => flags[key]);
    const disabled = all.filter((key) => !flags[key]);

    return {
      total: all.length,
      enabled: enabled.length,
      disabled: disabled.length,
      enabledPercentage: Math.round((enabled.length / all.length) * 100),
      byCategory: {
        core: {
          total: CORE_FEATURES.length,
          enabled: CORE_FEATURES.filter((key) => flags[key]).length,
        },
        optional: {
          total: OPTIONAL_FEATURES.length,
          enabled: OPTIONAL_FEATURES.filter((key) => flags[key]).length,
        },
        premium: {
          total: PREMIUM_FEATURES.length,
          enabled: PREMIUM_FEATURES.filter((key) => flags[key]).length,
        },
        experimental: {
          total: EXPERIMENTAL_FEATURES.length,
          enabled: EXPERIMENTAL_FEATURES.filter((key) => flags[key]).length,
        },
      },
    };
  }, [flags]);
}

// ============================================================================
// Premium Feature Hooks
// ============================================================================

/**
 * Check if user has any premium features enabled.
 *
 * @returns Boolean indicating if any premium feature is enabled
 */
export function useHasPremiumFeatures(): boolean {
  const flags = useFeatureFlagStore((state) => state.flags);
  return useMemo(() => PREMIUM_FEATURES.some((key) => flags[key]), [flags]);
}

/**
 * Get list of premium features that are disabled (for upsell).
 *
 * @returns Array of disabled premium feature keys
 */
export function useDisabledPremiumFeatures(): FeatureFlagKey[] {
  const flags = useFeatureFlagStore((state) => state.flags);
  return useMemo(
    () => PREMIUM_FEATURES.filter((key) => !flags[key]) as FeatureFlagKey[],
    [flags]
  );
}

// ============================================================================
// Feature Info Hooks
// ============================================================================

/**
 * Get display info for a feature.
 *
 * @param key - Feature flag key
 * @returns Feature info object
 */
export function useFeatureInfo(key: FeatureFlagKey): FeatureFlagInfo & { enabled: boolean } {
  const isEnabled = useFeatureFlagStore((state) => state.flags[key]);
  const info = FEATURE_FLAG_INFO[key];

  return useMemo(
    () => ({
      ...info,
      enabled: isEnabled,
    }),
    [info, isEnabled]
  );
}

/**
 * Get all features with their info and enabled status.
 *
 * @returns Array of all features with info
 */
export function useAllFeaturesWithInfo(): Array<FeatureFlagInfo & { enabled: boolean }> {
  const flags = useFeatureFlagStore((state) => state.flags);

  return useMemo(() => {
    const keys = Object.keys(flags) as FeatureFlagKey[];
    return keys.map((key) => ({
      ...FEATURE_FLAG_INFO[key],
      enabled: flags[key],
    }));
  }, [flags]);
}

/**
 * Get features grouped by category with info.
 *
 * @returns Object with features grouped by category
 */
export function useFeaturesByCategory(): Record<
  FeatureCategory,
  Array<FeatureFlagInfo & { enabled: boolean }>
> {
  const flags = useFeatureFlagStore((state) => state.flags);

  return useMemo(() => {
    const createCategoryList = (keys: readonly FeatureFlagKey[]) =>
      keys.map((key) => ({
        ...FEATURE_FLAG_INFO[key],
        enabled: flags[key],
      }));

    return {
      core: createCategoryList(CORE_FEATURES),
      optional: createCategoryList(OPTIONAL_FEATURES),
      premium: createCategoryList(PREMIUM_FEATURES),
      experimental: createCategoryList(EXPERIMENTAL_FEATURES),
    };
  }, [flags]);
}

// ============================================================================
// Conditional Rendering Hooks
// ============================================================================

/**
 * Hook for conditional rendering based on feature flag.
 * Returns both the enabled status and a render helper.
 *
 * @param key - Feature flag key
 * @returns Object with enabled status and render helper
 *
 * @example
 * ```tsx
 * function MyComponent() {
 *   const { enabled, renderIf } = useFeatureGate('darkMode');
 *
 *   return (
 *     <View>
 *       {renderIf(<DarkModeToggle />)}
 *       {!enabled && <Text>Dark mode not available</Text>}
 *     </View>
 *   );
 * }
 * ```
 */
export function useFeatureGate(key: FeatureFlagKey) {
  const enabled = useFeatureEnabled(key);

  const renderIf = useCallback(
    <T extends React.ReactNode>(content: T): T | null => {
      return enabled ? content : null;
    },
    [enabled]
  );

  const renderUnless = useCallback(
    <T extends React.ReactNode>(content: T): T | null => {
      return enabled ? null : content;
    },
    [enabled]
  );

  return useMemo(
    () => ({
      enabled,
      renderIf,
      renderUnless,
    }),
    [enabled, renderIf, renderUnless]
  );
}

/**
 * Hook for feature requirement checking.
 * Useful for showing upgrade prompts or feature gates.
 *
 * @param requiredFeatures - Features required for access
 * @param mode - 'all' requires all features, 'any' requires at least one
 * @returns Object with access status and missing features
 */
export function useFeatureRequirement(
  requiredFeatures: FeatureFlagKey[],
  mode: 'all' | 'any' = 'all'
) {
  const flags = useFeatureFlagStore((state) => state.flags);

  return useMemo(() => {
    const enabledRequired = requiredFeatures.filter((key) => flags[key]);
    const missingFeatures = requiredFeatures.filter((key) => !flags[key]);

    const hasAccess =
      mode === 'all'
        ? missingFeatures.length === 0
        : enabledRequired.length > 0;

    return {
      hasAccess,
      enabledFeatures: enabledRequired,
      missingFeatures,
      missingCount: missingFeatures.length,
      requiresPremium: missingFeatures.some((key) =>
        PREMIUM_FEATURES.includes(key)
      ),
    };
  }, [flags, requiredFeatures, mode]);
}

// ============================================================================
// Hydration Hook
// ============================================================================

/**
 * Check if feature flags are hydrated and ready.
 *
 * @returns Boolean indicating if flags are loaded
 */
export function useFeatureFlagsReady(): boolean {
  return useFeatureFlagStore((state) => state._hasHydrated);
}

/**
 * Get all flags (for debugging or feature management UI).
 *
 * @returns All feature flags
 */
export function useAllFeatureFlags(): FeatureFlags {
  return useFeatureFlagStore((state) => state.flags);
}
