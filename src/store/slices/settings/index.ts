/**
 * Settings Store Module.
 * Central export point for settings functionality.
 */

// Store
export {
  useSettingsStore,
  type SettingsStoreState,
  type SettingsActions,
  type SettingsStore,
  // Constants
  AVAILABLE_LOCALES,
  AVAILABLE_DATE_FORMATS,
  AVAILABLE_TIME_FORMATS,
  WEEK_START_OPTIONS,
  AUTO_LOCK_TIMEOUTS,
} from './useSettingsStore';

// Selectors
export {
  // Theme selectors
  selectTheme,
  selectIsDarkMode,
  selectIsSystemTheme,
  // Currency selectors
  selectCurrency,
  selectCurrencySymbol,
  selectCurrencyConfig,
  selectCurrencyDisplay,
  // Locale selectors
  selectLocale,
  selectDateFormat,
  selectTimeFormat,
  selectWeekStartsOn,
  selectNumberFormat,
  selectDateTimeSettings,
  selectFormattingSettings,
  // Onboarding selectors
  selectIsFirstLaunch,
  selectHasCompletedOnboarding,
  selectOnboardingState,
  // Security selectors
  selectBiometricEnabled,
  selectBiometricType,
  selectBiometricSettings,
  selectAutoLockEnabled,
  selectAutoLockTimeout,
  selectAutoLockSettings,
  selectSecuritySettings,
  // Notification selectors
  selectNotificationsEnabled,
  selectReminderTime,
  selectNotificationSettings,
  // Sync selectors
  selectCloudSyncEnabled,
  selectSyncStatus,
  selectLastSyncAt,
  selectIsSyncing,
  selectHasSyncError,
  selectSyncSettings,
  // Default selectors
  selectDefaultAccountId,
  selectDefaultPaymentMethod,
  selectDefaults,
  // Store state selectors
  selectSettingsHasHydrated,
  selectError,
  selectVersion,
  // Selector hooks
  useSelectTheme,
  useSelectIsDarkMode,
  useSelectCurrency,
  useSelectCurrencySymbol,
  useSelectCurrencyDisplay,
  useSelectLocale,
  useSelectDateTimeSettings,
  useSelectOnboardingState,
  useSelectBiometricSettings,
  useSelectSecuritySettings,
  useSelectNotificationSettings,
  useSelectSyncSettings,
  useSelectSettingsHydrated,
  useSelectFormattingSettings,
} from './selectors';
