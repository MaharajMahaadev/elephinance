/**
 * Settings Store for Elephinance.
 * Manages user preferences with persistence and cross-store synchronization.
 */

import type {
  Currency,
  Theme,
  BiometricType,
  SyncStatus,
  SettingsState,
  ISODateString,
  Timestamp,
  ThemeChangedPayload,
  CurrencyChangedPayload,
  StoreSubscription,
  FeatureFlagChangedPayload,
  DateFormat,
  TimeFormat,
  WeekStartDay,
  NumberFormat,
} from '../../../types';
import { DEFAULT_SETTINGS, CURRENCY_CONFIGS } from '../../../types';
import { createAppStore, createPersistConfig } from '../../core/createStore';
import { STORE_KEYS } from '../../storage/storageKeys';

// ============================================================================
// Types
// ============================================================================

/**
 * Extended settings state with all preferences.
 */
export interface SettingsStoreState extends SettingsState {
  /** Settings version for migrations */
  readonly _version: number;
}

/**
 * Settings store actions.
 */
export interface SettingsActions {
  // Theme
  /**
   * Set the theme mode.
   * @param theme - Theme to set ('light', 'dark', or 'system')
   */
  setTheme: (theme: Theme) => void;

  // Currency
  /**
   * Set the currency.
   * @param currency - Currency code
   */
  setCurrency: (currency: Currency) => void;

  // Locale
  /**
   * Set the locale.
   * @param locale - Locale string (e.g., 'en-IN', 'en-US')
   */
  setLocale: (locale: string) => void;

  /**
   * Set the date format.
   * @param format - Date format string
   */
  setDateFormat: (format: DateFormat) => void;

  /**
   * Set the time format.
   * @param format - Time format ('12h' or '24h')
   */
  setTimeFormat: (format: TimeFormat) => void;

  /**
   * Set the week start day.
   * @param day - Day of week (0 = Sunday, 1 = Monday, 6 = Saturday)
   */
  setWeekStartsOn: (day: WeekStartDay) => void;

  /**
   * Set the number format.
   * @param format - Number format ('indian' or 'international')
   */
  setNumberFormat: (format: NumberFormat) => void;

  /**
   * Set date and time format together.
   * @param dateFormat - Date format string
   * @param timeFormat - Time format
   */
  setDateTimeFormat: (dateFormat: DateFormat, timeFormat: TimeFormat) => void;

  // Onboarding
  /**
   * Mark first launch as completed.
   */
  markFirstLaunchComplete: () => void;

  /**
   * Complete the onboarding process.
   */
  completeOnboarding: () => void;

  /**
   * Reset onboarding state (for testing or re-onboarding).
   */
  resetOnboarding: () => void;

  // Security
  /**
   * Enable or disable biometric authentication.
   * @param enabled - Whether to enable biometrics
   * @param type - Type of biometric (fingerprint, face, iris)
   */
  setBiometricEnabled: (enabled: boolean, type?: BiometricType) => void;

  /**
   * Set auto-lock settings.
   * @param enabled - Whether auto-lock is enabled
   * @param timeout - Lock timeout in milliseconds
   */
  setAutoLock: (enabled: boolean, timeout?: number) => void;

  // Notifications
  /**
   * Enable or disable notifications.
   * @param enabled - Whether notifications are enabled
   */
  setNotificationsEnabled: (enabled: boolean) => void;

  /**
   * Set the daily reminder time.
   * @param time - Time string in HH:mm format
   */
  setReminderTime: (time: string) => void;

  // Sync
  /**
   * Enable or disable cloud sync.
   * @param enabled - Whether cloud sync is enabled
   */
  setCloudSyncEnabled: (enabled: boolean) => void;

  /**
   * Update sync status.
   * @param status - New sync status
   */
  updateSyncStatus: (status: SyncStatus) => void;

  /**
   * Update last sync timestamp.
   * @param timestamp - ISO date string of last sync
   */
  updateLastSyncAt: (timestamp: ISODateString) => void;

  // Defaults
  /**
   * Set the default account ID.
   * @param accountId - Account ID or null to clear
   */
  setDefaultAccount: (accountId: string | null) => void;

  /**
   * Set the default payment method.
   * @param method - Payment method or null to clear
   */
  setDefaultPaymentMethod: (method: string | null) => void;

  // Reset
  /**
   * Reset all settings to defaults.
   */
  resetSettings: () => void;

  /**
   * Reset sync-related settings only.
   */
  resetSyncSettings: () => void;

  // Getters
  /**
   * Get formatted currency symbol.
   */
  getCurrencySymbol: () => string;

  /**
   * Get currency configuration.
   */
  getCurrencyConfig: () => typeof CURRENCY_CONFIGS[Currency];

  /**
   * Check if dark mode is active (considering system theme).
   * @param systemIsDark - Whether system is in dark mode
   */
  isDarkMode: (systemIsDark: boolean) => boolean;
}

/**
 * Initial state for settings.
 */
const initialState: SettingsStoreState = {
  ...DEFAULT_SETTINGS,
  _version: 1,
};

// ============================================================================
// Store Subscriptions
// ============================================================================

/**
 * Event subscriptions for cross-store sync.
 */
const subscriptions: readonly StoreSubscription[] = [
  // Listen for feature flag changes to sync cloud sync setting
  {
    event: 'FEATURE_FLAG_CHANGED',
    handler: (payload: unknown, get, set) => {
      const featurePayload = payload as FeatureFlagChangedPayload;
      const state = get() as SettingsStoreState;

      // If cloudSync feature is disabled, disable cloud sync in settings
      if (featurePayload.key === 'cloudSync' && featurePayload.value === false) {
        if (state.cloudSyncEnabled) {
          set({
            cloudSyncEnabled: false,
            syncStatus: 'idle' as SyncStatus,
          });
        }
      }
    },
  },
  // Listen for auth logout to reset sync status
  {
    event: 'AUTH_LOGOUT',
    handler: (_payload, get, set) => {
      const state = get() as SettingsStoreState;
      if (state.cloudSyncEnabled || state.syncStatus !== 'idle') {
        set({
          cloudSyncEnabled: false,
          syncStatus: 'idle' as SyncStatus,
          lastSyncAt: null,
        });
      }
    },
  },
  // Listen for sync events
  {
    event: 'SYNC_STARTED',
    handler: (_payload, _get, set) => {
      set({ syncStatus: 'syncing' as SyncStatus });
    },
  },
  {
    event: 'SYNC_COMPLETED',
    handler: (_payload, _get, set) => {
      set({
        syncStatus: 'idle' as SyncStatus,
        lastSyncAt: new Date().toISOString() as ISODateString,
      });
    },
  },
  {
    event: 'SYNC_FAILED',
    handler: (_payload, _get, set) => {
      set({ syncStatus: 'error' as SyncStatus });
    },
  },
];

// ============================================================================
// Store Creation
// ============================================================================

/**
 * Settings store hook.
 * Use this to access and modify app settings throughout the app.
 *
 * @example
 * ```tsx
 * // In a component
 * const { theme, setTheme, currency } = useSettingsStore();
 *
 * // Get specific settings
 * const theme = useSettingsStore(state => state.theme);
 * const currencySymbol = useSettingsStore(state => state.currencySymbol);
 *
 * // Update settings
 * const setTheme = useSettingsStore(state => state.setTheme);
 * setTheme('dark');
 * ```
 */
export const useSettingsStore = createAppStore<SettingsStoreState, SettingsActions>({
  name: 'settings',
  initialState,
  actions: (set, get, emit) => ({
    // Theme
    setTheme: (theme: Theme) => {
      const previousTheme = get().theme;
      if (previousTheme === theme) return;

      set({ theme });

      const payload: ThemeChangedPayload = {
        previousTheme,
        newTheme: theme,
      };
      emit('THEME_CHANGED', payload);
      emit('SETTINGS_CHANGED', { key: 'theme', value: theme });
    },

    // Currency
    setCurrency: (currency: Currency) => {
      const state = get();
      const previousCurrency = state.currency;
      if (previousCurrency === currency) return;

      const config = CURRENCY_CONFIGS[currency];
      const newSymbol = config.symbol;

      set({
        currency,
        currencySymbol: newSymbol,
      });

      const payload: CurrencyChangedPayload = {
        previousCurrency,
        newCurrency: currency,
        newSymbol,
      };
      emit('CURRENCY_CHANGED', payload);
      emit('SETTINGS_CHANGED', { key: 'currency', value: currency });
    },

    // Locale
    setLocale: (locale: string) => {
      set({ locale });
      emit('LOCALE_CHANGED', { locale });
      emit('SETTINGS_CHANGED', { key: 'locale', value: locale });
    },

    setDateFormat: (format: DateFormat) => {
      set({ dateFormat: format });
      emit('SETTINGS_CHANGED', { key: 'dateFormat', value: format });
    },

    setTimeFormat: (format: TimeFormat) => {
      set({ timeFormat: format });
      emit('SETTINGS_CHANGED', { key: 'timeFormat', value: format });
    },

    setWeekStartsOn: (day: WeekStartDay) => {
      set({ weekStartsOn: day });
      emit('SETTINGS_CHANGED', { key: 'weekStartsOn', value: day });
    },

    setNumberFormat: (format: NumberFormat) => {
      set({ numberFormat: format });
      emit('SETTINGS_CHANGED', { key: 'numberFormat', value: format });
    },

    setDateTimeFormat: (dateFormat: DateFormat, timeFormat: TimeFormat) => {
      set({ dateFormat, timeFormat });
      emit('SETTINGS_CHANGED', {
        key: 'dateTimeFormat',
        value: { dateFormat, timeFormat },
      });
    },

    // Onboarding
    markFirstLaunchComplete: () => {
      set({ isFirstLaunch: false });
      emit('SETTINGS_CHANGED', { key: 'isFirstLaunch', value: false });
    },

    completeOnboarding: () => {
      set({
        hasCompletedOnboarding: true,
        isFirstLaunch: false,
      });
      emit('SETTINGS_CHANGED', { key: 'hasCompletedOnboarding', value: true });
    },

    resetOnboarding: () => {
      set({
        hasCompletedOnboarding: false,
        isFirstLaunch: true,
      });
      emit('SETTINGS_CHANGED', { key: 'onboardingReset', value: true });
    },

    // Security
    setBiometricEnabled: (enabled: boolean, type?: BiometricType) => {
      set({
        biometricEnabled: enabled,
        biometricType: enabled ? (type ?? get().biometricType) : null,
      });
      emit('SETTINGS_CHANGED', {
        key: 'biometricEnabled',
        value: { enabled, type },
      });
    },

    setAutoLock: (enabled: boolean, timeout?: number) => {
      set({
        autoLockEnabled: enabled,
        autoLockTimeout: timeout ?? get().autoLockTimeout,
      });
      emit('SETTINGS_CHANGED', {
        key: 'autoLock',
        value: { enabled, timeout },
      });
    },

    // Notifications
    setNotificationsEnabled: (enabled: boolean) => {
      set({ notificationsEnabled: enabled });
      emit('SETTINGS_CHANGED', { key: 'notificationsEnabled', value: enabled });
    },

    setReminderTime: (time: string) => {
      set({ reminderTime: time });
      emit('SETTINGS_CHANGED', { key: 'reminderTime', value: time });
    },

    // Sync
    setCloudSyncEnabled: (enabled: boolean) => {
      set({
        cloudSyncEnabled: enabled,
        syncStatus: enabled ? 'idle' : 'idle',
      });
      emit('SETTINGS_CHANGED', { key: 'cloudSyncEnabled', value: enabled });
    },

    updateSyncStatus: (status: SyncStatus) => {
      set({ syncStatus: status });
    },

    updateLastSyncAt: (timestamp: ISODateString) => {
      set({ lastSyncAt: timestamp });
    },

    // Defaults
    setDefaultAccount: (accountId: string | null) => {
      set({ defaultAccountId: accountId });
      emit('SETTINGS_CHANGED', { key: 'defaultAccountId', value: accountId });
    },

    setDefaultPaymentMethod: (method: string | null) => {
      set({ defaultPaymentMethod: method });
      emit('SETTINGS_CHANGED', { key: 'defaultPaymentMethod', value: method });
    },

    // Reset
    resetSettings: () => {
      set({
        ...DEFAULT_SETTINGS,
        _version: initialState._version,
      });
      emit('SETTINGS_CHANGED', { key: 'reset', value: true });
    },

    resetSyncSettings: () => {
      set({
        cloudSyncEnabled: false,
        syncStatus: 'idle',
        lastSyncAt: null,
      });
      emit('SETTINGS_CHANGED', { key: 'syncReset', value: true });
    },

    // Getters
    getCurrencySymbol: (): string => {
      return get().currencySymbol;
    },

    getCurrencyConfig: () => {
      return CURRENCY_CONFIGS[get().currency];
    },

    isDarkMode: (systemIsDark: boolean): boolean => {
      const { theme } = get();
      if (theme === 'system') {
        return systemIsDark;
      }
      return theme === 'dark';
    },
  }),

  persist: createPersistConfig<SettingsStoreState>(STORE_KEYS.settings, {
    version: 1,
    partialize: (state) => ({
      // Persist user preferences
      theme: state.theme,
      currency: state.currency,
      currencySymbol: state.currencySymbol,
      locale: state.locale,
      numberFormat: state.numberFormat,
      dateFormat: state.dateFormat,
      timeFormat: state.timeFormat,
      weekStartsOn: state.weekStartsOn,
      isFirstLaunch: state.isFirstLaunch,
      hasCompletedOnboarding: state.hasCompletedOnboarding,
      biometricEnabled: state.biometricEnabled,
      biometricType: state.biometricType,
      autoLockEnabled: state.autoLockEnabled,
      autoLockTimeout: state.autoLockTimeout,
      notificationsEnabled: state.notificationsEnabled,
      reminderTime: state.reminderTime,
      cloudSyncEnabled: state.cloudSyncEnabled,
      lastSyncAt: state.lastSyncAt,
      defaultAccountId: state.defaultAccountId,
      defaultPaymentMethod: state.defaultPaymentMethod,
      _version: state._version,
    }),
    merge: (persisted, current) => ({
      ...current,
      ...persisted,
      // Always use current version from initial state
      _version: current._version,
      // Don't persist syncStatus - always start as idle
      syncStatus: 'idle' as SyncStatus,
    }),
    migrate: (persistedState: unknown, version: number) => {
      const state = persistedState as Partial<SettingsStoreState>;

      if (version === 0) {
        // Migration from version 0 to 1
        // Add any new fields that didn't exist before
        return {
          ...initialState,
          ...state,
          // Ensure currency symbol is set if currency exists
          currencySymbol: state.currency
            ? CURRENCY_CONFIGS[state.currency].symbol
            : DEFAULT_SETTINGS.currencySymbol,
          _version: 1,
        };
      }

      // Return state as-is for current version
      return {
        ...initialState,
        ...state,
      };
    },
  }),

  subscriptions,
  dependencies: ['featureFlags'], // Settings depends on feature flags
});

// ============================================================================
// Utility Types
// ============================================================================

/**
 * Settings store type.
 */
export type SettingsStore = SettingsStoreState & SettingsActions;

// ============================================================================
// Constants
// ============================================================================

/**
 * Available locales.
 */
export const AVAILABLE_LOCALES = [
  { code: 'en-IN', name: 'English (India)', flag: '🇮🇳' },
  { code: 'en-US', name: 'English (US)', flag: '🇺🇸' },
  { code: 'en-GB', name: 'English (UK)', flag: '🇬🇧' },
  { code: 'hi-IN', name: 'Hindi', flag: '🇮🇳' },
] as const;

/**
 * Available date formats.
 */
export const AVAILABLE_DATE_FORMATS: { format: DateFormat; example: string }[] = [
  { format: 'DD/MM/YYYY', example: '25/12/2024' },
  { format: 'MM/DD/YYYY', example: '12/25/2024' },
  { format: 'YYYY-MM-DD', example: '2024-12-25' },
];

/**
 * Available time formats.
 */
export const AVAILABLE_TIME_FORMATS: { format: TimeFormat; example: string }[] = [
  { format: '12h', example: '2:30 PM' },
  { format: '24h', example: '14:30' },
];

/**
 * Week start day options.
 */
export const WEEK_START_OPTIONS: { day: WeekStartDay; name: string }[] = [
  { day: 0, name: 'Sunday' },
  { day: 1, name: 'Monday' },
  { day: 6, name: 'Saturday' },
];

/**
 * Auto-lock timeout options (in milliseconds).
 */
export const AUTO_LOCK_TIMEOUTS: { value: number; label: string }[] = [
  { value: 0, label: 'Immediately' },
  { value: 30000, label: '30 seconds' },
  { value: 60000, label: '1 minute' },
  { value: 300000, label: '5 minutes' },
  { value: 600000, label: '10 minutes' },
  { value: 1800000, label: '30 minutes' },
];
