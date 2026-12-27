import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

export type Theme = 'light' | 'dark' | 'system';
export type Currency = 'INR' | 'USD' | 'EUR' | 'GBP';

interface SettingsState {
  theme: Theme;
  currency: Currency;
  currencySymbol: string;
  isFirstLaunch: boolean;
  biometricEnabled: boolean;
  notificationsEnabled: boolean;
  cloudSyncEnabled: boolean;
  _hasHydrated: boolean;

  // Actions
  setTheme: (theme: Theme) => void;
  setCurrency: (currency: Currency) => void;
  setFirstLaunch: (value: boolean) => void;
  setBiometricEnabled: (value: boolean) => void;
  setNotificationsEnabled: (value: boolean) => void;
  setCloudSyncEnabled: (value: boolean) => void;
  setHasHydrated: (value: boolean) => void;
}

const currencySymbols: Record<Currency, string> = {
  INR: '₹',
  USD: '$',
  EUR: '€',
  GBP: '£',
};

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      theme: 'system',
      currency: 'INR',
      currencySymbol: '₹',
      isFirstLaunch: true,
      biometricEnabled: false,
      notificationsEnabled: true,
      cloudSyncEnabled: false,
      _hasHydrated: false,

      setTheme: (theme) => set({ theme }),

      setCurrency: (currency) =>
        set({ currency, currencySymbol: currencySymbols[currency] }),

      setFirstLaunch: (value) => set({ isFirstLaunch: value }),

      setBiometricEnabled: (value) => set({ biometricEnabled: value }),

      setNotificationsEnabled: (value) => set({ notificationsEnabled: value }),

      setCloudSyncEnabled: (value) => set({ cloudSyncEnabled: value }),

      setHasHydrated: (value) => set({ _hasHydrated: value }),
    }),
    {
      name: 'elephinance-settings',
      storage: createJSONStorage(() => AsyncStorage),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    }
  )
);
