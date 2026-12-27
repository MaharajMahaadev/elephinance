/**
 * Settings Selectors for Elephinance.
 * Memoized selectors for accessing settings state.
 */

import type {
  Currency,
  Theme,
  BiometricType,
  SyncStatus,
  DateFormat,
  TimeFormat,
  WeekStartDay,
  NumberFormat,
  CurrencyConfig,
  BaseStoreState,
} from '../../../types';
import { CURRENCY_CONFIGS } from '../../../types';
import {
  useSettingsStore,
  type SettingsStoreState,
  type SettingsActions,
} from './useSettingsStore';

// ============================================================================
// Types
// ============================================================================

/**
 * Full settings store state with actions.
 */
type SettingsStoreFullState = SettingsStoreState & SettingsActions & BaseStoreState;

/**
 * Selector function type.
 */
type Selector<T> = (state: SettingsStoreFullState) => T;

// ============================================================================
// Theme Selectors
// ============================================================================

/**
 * Select current theme setting.
 */
export const selectTheme: Selector<Theme> = (state) => state.theme;

/**
 * Create a selector that determines if dark mode is active.
 * @param systemIsDark - Whether system is in dark mode
 * @returns Selector that returns boolean
 */
export function selectIsDarkMode(systemIsDark: boolean): Selector<boolean> {
  return (state) => {
    if (state.theme === 'system') {
      return systemIsDark;
    }
    return state.theme === 'dark';
  };
}

/**
 * Select if theme is set to follow system.
 */
export const selectIsSystemTheme: Selector<boolean> = (state) => state.theme === 'system';

// ============================================================================
// Currency Selectors
// ============================================================================

/**
 * Select current currency code.
 */
export const selectCurrency: Selector<Currency> = (state) => state.currency;

/**
 * Select current currency symbol.
 */
export const selectCurrencySymbol: Selector<string> = (state) => state.currencySymbol;

/**
 * Select full currency configuration.
 */
export const selectCurrencyConfig: Selector<CurrencyConfig> = (state) =>
  CURRENCY_CONFIGS[state.currency];

/**
 * Select currency display info.
 */
export const selectCurrencyDisplay: Selector<{
  code: Currency;
  symbol: string;
  name: string;
}> = (state) => {
  const config = CURRENCY_CONFIGS[state.currency];
  return {
    code: state.currency,
    symbol: state.currencySymbol,
    name: config.name,
  };
};

// ============================================================================
// Locale Selectors
// ============================================================================

/**
 * Select current locale.
 */
export const selectLocale: Selector<string> = (state) => state.locale;

/**
 * Select date format.
 */
export const selectDateFormat: Selector<DateFormat> = (state) => state.dateFormat;

/**
 * Select time format.
 */
export const selectTimeFormat: Selector<TimeFormat> = (state) => state.timeFormat;

/**
 * Select week start day.
 */
export const selectWeekStartsOn: Selector<WeekStartDay> = (state) => state.weekStartsOn;

/**
 * Select number format.
 */
export const selectNumberFormat: Selector<NumberFormat> = (state) => state.numberFormat;

/**
 * Select all date/time formatting settings.
 */
export const selectDateTimeSettings: Selector<{
  dateFormat: DateFormat;
  timeFormat: TimeFormat;
  weekStartsOn: WeekStartDay;
  locale: string;
}> = (state) => ({
  dateFormat: state.dateFormat,
  timeFormat: state.timeFormat,
  weekStartsOn: state.weekStartsOn,
  locale: state.locale,
});

/**
 * Select all formatting settings.
 */
export const selectFormattingSettings: Selector<{
  dateFormat: DateFormat;
  timeFormat: TimeFormat;
  weekStartsOn: WeekStartDay;
  numberFormat: NumberFormat;
  locale: string;
  currency: Currency;
  currencySymbol: string;
}> = (state) => ({
  dateFormat: state.dateFormat,
  timeFormat: state.timeFormat,
  weekStartsOn: state.weekStartsOn,
  numberFormat: state.numberFormat,
  locale: state.locale,
  currency: state.currency,
  currencySymbol: state.currencySymbol,
});

// ============================================================================
// Onboarding Selectors
// ============================================================================

/**
 * Select if this is first launch.
 */
export const selectIsFirstLaunch: Selector<boolean> = (state) => state.isFirstLaunch;

/**
 * Select if onboarding is completed.
 */
export const selectHasCompletedOnboarding: Selector<boolean> = (state) =>
  state.hasCompletedOnboarding;

/**
 * Select onboarding state.
 */
export const selectOnboardingState: Selector<{
  isFirstLaunch: boolean;
  hasCompletedOnboarding: boolean;
  needsOnboarding: boolean;
}> = (state) => ({
  isFirstLaunch: state.isFirstLaunch,
  hasCompletedOnboarding: state.hasCompletedOnboarding,
  needsOnboarding: state.isFirstLaunch || !state.hasCompletedOnboarding,
});

// ============================================================================
// Security Selectors
// ============================================================================

/**
 * Select if biometric authentication is enabled.
 */
export const selectBiometricEnabled: Selector<boolean> = (state) => state.biometricEnabled;

/**
 * Select biometric type.
 */
export const selectBiometricType: Selector<BiometricType | null> = (state) =>
  state.biometricType;

/**
 * Select all biometric settings.
 */
export const selectBiometricSettings: Selector<{
  enabled: boolean;
  type: BiometricType | null;
}> = (state) => ({
  enabled: state.biometricEnabled,
  type: state.biometricType,
});

/**
 * Select if auto-lock is enabled.
 */
export const selectAutoLockEnabled: Selector<boolean> = (state) => state.autoLockEnabled;

/**
 * Select auto-lock timeout.
 */
export const selectAutoLockTimeout: Selector<number> = (state) => state.autoLockTimeout;

/**
 * Select all auto-lock settings.
 */
export const selectAutoLockSettings: Selector<{
  enabled: boolean;
  timeout: number;
}> = (state) => ({
  enabled: state.autoLockEnabled,
  timeout: state.autoLockTimeout,
});

/**
 * Select all security settings.
 */
export const selectSecuritySettings: Selector<{
  biometricEnabled: boolean;
  biometricType: BiometricType | null;
  autoLockEnabled: boolean;
  autoLockTimeout: number;
}> = (state) => ({
  biometricEnabled: state.biometricEnabled,
  biometricType: state.biometricType,
  autoLockEnabled: state.autoLockEnabled,
  autoLockTimeout: state.autoLockTimeout,
});

// ============================================================================
// Notification Selectors
// ============================================================================

/**
 * Select if notifications are enabled.
 */
export const selectNotificationsEnabled: Selector<boolean> = (state) =>
  state.notificationsEnabled;

/**
 * Select reminder time.
 */
export const selectReminderTime: Selector<string> = (state) => state.reminderTime;

/**
 * Select all notification settings.
 */
export const selectNotificationSettings: Selector<{
  enabled: boolean;
  reminderTime: string;
}> = (state) => ({
  enabled: state.notificationsEnabled,
  reminderTime: state.reminderTime,
});

// ============================================================================
// Sync Selectors
// ============================================================================

/**
 * Select if cloud sync is enabled.
 */
export const selectCloudSyncEnabled: Selector<boolean> = (state) => state.cloudSyncEnabled;

/**
 * Select sync status.
 */
export const selectSyncStatus: Selector<SyncStatus> = (state) => state.syncStatus;

/**
 * Select last sync timestamp.
 */
export const selectLastSyncAt: Selector<string | null> = (state) => state.lastSyncAt;

/**
 * Select if currently syncing.
 */
export const selectIsSyncing: Selector<boolean> = (state) => state.syncStatus === 'syncing';

/**
 * Select if sync has error.
 */
export const selectHasSyncError: Selector<boolean> = (state) => state.syncStatus === 'error';

/**
 * Select all sync settings.
 */
export const selectSyncSettings: Selector<{
  enabled: boolean;
  status: SyncStatus;
  lastSyncAt: string | null;
  isSyncing: boolean;
  hasError: boolean;
}> = (state) => ({
  enabled: state.cloudSyncEnabled,
  status: state.syncStatus,
  lastSyncAt: state.lastSyncAt,
  isSyncing: state.syncStatus === 'syncing',
  hasError: state.syncStatus === 'error',
});

// ============================================================================
// Default Selectors
// ============================================================================

/**
 * Select default account ID.
 */
export const selectDefaultAccountId: Selector<string | null> = (state) =>
  state.defaultAccountId;

/**
 * Select default payment method.
 */
export const selectDefaultPaymentMethod: Selector<string | null> = (state) =>
  state.defaultPaymentMethod;

/**
 * Select all default settings.
 */
export const selectDefaults: Selector<{
  accountId: string | null;
  paymentMethod: string | null;
}> = (state) => ({
  accountId: state.defaultAccountId,
  paymentMethod: state.defaultPaymentMethod,
});

// ============================================================================
// Store State Selectors
// ============================================================================

/**
 * Select if settings store has hydrated.
 */
export const selectSettingsHasHydrated: Selector<boolean> = (state) => state._hasHydrated;

/**
 * Select store error.
 */
export const selectError: Selector<Error | null> = (state) => state.error;

/**
 * Select settings version.
 */
export const selectVersion: Selector<number> = (state) => state._version;

// ============================================================================
// Selector Hooks
// ============================================================================

/**
 * Hook to select theme.
 */
export function useSelectTheme(): Theme {
  return useSettingsStore(selectTheme);
}

/**
 * Hook to check if dark mode is active.
 * @param systemIsDark - Whether system is in dark mode
 */
export function useSelectIsDarkMode(systemIsDark: boolean): boolean {
  return useSettingsStore(selectIsDarkMode(systemIsDark));
}

/**
 * Hook to select currency.
 */
export function useSelectCurrency(): Currency {
  return useSettingsStore(selectCurrency);
}

/**
 * Hook to select currency symbol.
 */
export function useSelectCurrencySymbol(): string {
  return useSettingsStore(selectCurrencySymbol);
}

/**
 * Hook to select currency display info.
 */
export function useSelectCurrencyDisplay(): {
  code: Currency;
  symbol: string;
  name: string;
} {
  return useSettingsStore(selectCurrencyDisplay);
}

/**
 * Hook to select locale.
 */
export function useSelectLocale(): string {
  return useSettingsStore(selectLocale);
}

/**
 * Hook to select date/time settings.
 */
export function useSelectDateTimeSettings(): {
  dateFormat: DateFormat;
  timeFormat: TimeFormat;
  weekStartsOn: WeekStartDay;
  locale: string;
} {
  return useSettingsStore(selectDateTimeSettings);
}

/**
 * Hook to select onboarding state.
 */
export function useSelectOnboardingState(): {
  isFirstLaunch: boolean;
  hasCompletedOnboarding: boolean;
  needsOnboarding: boolean;
} {
  return useSettingsStore(selectOnboardingState);
}

/**
 * Hook to select biometric settings.
 */
export function useSelectBiometricSettings(): {
  enabled: boolean;
  type: BiometricType | null;
} {
  return useSettingsStore(selectBiometricSettings);
}

/**
 * Hook to select security settings.
 */
export function useSelectSecuritySettings(): {
  biometricEnabled: boolean;
  biometricType: BiometricType | null;
  autoLockEnabled: boolean;
  autoLockTimeout: number;
} {
  return useSettingsStore(selectSecuritySettings);
}

/**
 * Hook to select notification settings.
 */
export function useSelectNotificationSettings(): {
  enabled: boolean;
  reminderTime: string;
} {
  return useSettingsStore(selectNotificationSettings);
}

/**
 * Hook to select sync settings.
 */
export function useSelectSyncSettings(): {
  enabled: boolean;
  status: SyncStatus;
  lastSyncAt: string | null;
  isSyncing: boolean;
  hasError: boolean;
} {
  return useSettingsStore(selectSyncSettings);
}

/**
 * Hook to check if hydrated.
 */
export function useSelectSettingsHydrated(): boolean {
  return useSettingsStore(selectSettingsHasHydrated);
}

/**
 * Hook to select formatting settings.
 */
export function useSelectFormattingSettings(): {
  dateFormat: DateFormat;
  timeFormat: TimeFormat;
  weekStartsOn: WeekStartDay;
  numberFormat: NumberFormat;
  locale: string;
  currency: Currency;
  currencySymbol: string;
} {
  return useSettingsStore(selectFormattingSettings);
}
