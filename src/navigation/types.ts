/**
 * Navigation Types
 * Type definitions for all navigation routes and params
 */

import { NavigatorScreenParams, CompositeScreenProps } from '@react-navigation/native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';

// =============================================================================
// ROOT STACK
// =============================================================================

export type RootStackParamList = {
  // Main tab navigator
  Main: NavigatorScreenParams<BottomTabParamList>;

  // Auth screens
  Onboarding: undefined;
  SetupPin: undefined;
  EnterPin: undefined;
  BiometricSetup: undefined;

  // Expense screens
  AddExpense: {
    categoryId?: string;
    prefillAmount?: number;
    duplicateFrom?: {
      amount: number;
      merchant: string;
      category: string;
      accountId: string;
      paymentMethod?: string;
      notes?: string;
      tags?: string[];
    };
  };
  ExpenseList: undefined;
  ExpenseDetail: {
    expenseId: string;
  };
  EditExpense: {
    expenseId: string;
  };
  ExpenseSearch: undefined;
  ExpenseFilter: {
    currentFilters?: ExpenseFilters;
    onApply?: (filters: ExpenseFilters) => void;
  };

  // Income screens
  AddIncome: undefined;

  // Subscription screens
  AddSubscription: {
    editId?: string;
  };
  SubscriptionDetail: {
    subscriptionId: string;
  };
  EditSubscription: {
    subscriptionId: string;
  };

  // Picker screens
  CategoryPicker: {
    selectedId?: string;
    onSelect: (categoryId: string) => void;
  };
  DateRangePicker: {
    startDate?: string;
    endDate?: string;
    onSelect: (startDate: string, endDate: string) => void;
  };

  // Legacy filter (keeping for compatibility)
  FilterExpenses: {
    currentFilters?: ExpenseFilters;
    onApply: (filters: ExpenseFilters) => void;
  };

  // Analytics screens
  Analytics: undefined;
  CategoryDetail: {
    categoryId: string;
    categoryName: string;
  };
  TrendReport: undefined;
  Comparison: undefined;
  ExportReport: undefined;

  // Other screens
  Search: undefined;
  ExportData: undefined;
  ImportData: undefined;

  // Settings sub-screens (registered at root level)
  Accounts: undefined;
  Categories: undefined;
};

// =============================================================================
// BOTTOM TAB
// =============================================================================

export type BottomTabParamList = {
  Home: undefined;
  Expenses: {
    initialFilter?: 'all' | 'today' | 'week' | 'month';
  };
  Add: undefined;
  Subscriptions: undefined;
  Analytics: undefined;
};

// =============================================================================
// EXPENSES STACK (nested in Expenses tab)
// =============================================================================

export type ExpensesStackParamList = {
  ExpensesList: {
    initialFilter?: 'all' | 'today' | 'week' | 'month';
  };
  ExpensesByCategory: {
    categoryId: string;
    categoryName: string;
  };
  ExpensesByDate: {
    date: string;
  };
};

// =============================================================================
// SUBSCRIPTIONS STACK (nested in Subscriptions tab)
// =============================================================================

export type SubscriptionsStackParamList = {
  SubscriptionsList: undefined;
  SubscriptionsByCategory: {
    categoryId: string;
    categoryName: string;
  };
  SubscriptionsByStatus: {
    status: 'active' | 'paused' | 'cancelled' | 'expired';
  };
};

// =============================================================================
// SETTINGS STACK (nested in Settings tab)
// =============================================================================

export type SettingsStackParamList = {
  SettingsMain: undefined;
  Profile: undefined;
  Categories: undefined;
  CategoryEditor: {
    categoryId?: string;
  };
  Appearance: undefined;
  Notifications: undefined;
  Security: undefined;
  Accounts: undefined;
  DataManagement: undefined;
  About: undefined;
  PrivacyPolicy: undefined;
  TermsOfService: undefined;
};

// =============================================================================
// FILTER TYPES
// =============================================================================

export interface ExpenseFilters {
  categoryIds?: string[];
  dateRange?: {
    start: string;
    end: string;
  };
  amountRange?: {
    min?: number;
    max?: number;
  };
  paymentMethods?: string[];
  searchQuery?: string;
}

// =============================================================================
// SCREEN PROPS TYPES
// =============================================================================

// Root Stack screens
export type RootStackScreenProps<T extends keyof RootStackParamList> =
  NativeStackScreenProps<RootStackParamList, T>;

// Bottom Tab screens
export type BottomTabScreenPropsType<T extends keyof BottomTabParamList> =
  CompositeScreenProps<
    BottomTabScreenProps<BottomTabParamList, T>,
    NativeStackScreenProps<RootStackParamList>
  >;

// Expenses Stack screens
export type ExpensesStackScreenProps<T extends keyof ExpensesStackParamList> =
  CompositeScreenProps<
    NativeStackScreenProps<ExpensesStackParamList, T>,
    BottomTabScreenPropsType<'Expenses'>
  >;

// Subscriptions Stack screens
export type SubscriptionsStackScreenProps<T extends keyof SubscriptionsStackParamList> =
  CompositeScreenProps<
    NativeStackScreenProps<SubscriptionsStackParamList, T>,
    BottomTabScreenPropsType<'Subscriptions'>
  >;

// Settings Stack screens (accessed via sidebar, not a tab)
export type SettingsStackScreenProps<T extends keyof SettingsStackParamList> =
  CompositeScreenProps<
    NativeStackScreenProps<SettingsStackParamList, T>,
    BottomTabScreenPropsType<'Home'>
  >;

// =============================================================================
// NAVIGATION HELPERS
// =============================================================================

// Type-safe navigation hook helper
declare global {
  namespace ReactNavigation {
    interface RootParamList extends RootStackParamList {}
  }
}

// =============================================================================
// ROUTE NAMES (for type-safe navigation)
// =============================================================================

export const ROUTES = {
  // Root Stack
  MAIN: 'Main' as const,
  ONBOARDING: 'Onboarding' as const,
  SETUP_PIN: 'SetupPin' as const,
  ENTER_PIN: 'EnterPin' as const,
  BIOMETRIC_SETUP: 'BiometricSetup' as const,

  // Expense routes
  ADD_EXPENSE: 'AddExpense' as const,
  EXPENSE_LIST: 'ExpenseList' as const,
  EXPENSE_DETAIL: 'ExpenseDetail' as const,
  EDIT_EXPENSE: 'EditExpense' as const,
  EXPENSE_SEARCH: 'ExpenseSearch' as const,
  EXPENSE_FILTER: 'ExpenseFilter' as const,

  // Income routes
  ADD_INCOME: 'AddIncome' as const,

  // Subscription routes
  ADD_SUBSCRIPTION: 'AddSubscription' as const,
  SUBSCRIPTION_DETAIL: 'SubscriptionDetail' as const,
  EDIT_SUBSCRIPTION: 'EditSubscription' as const,

  // Picker routes
  CATEGORY_PICKER: 'CategoryPicker' as const,
  DATE_RANGE_PICKER: 'DateRangePicker' as const,

  // Analytics
  ANALYTICS: 'Analytics' as const,
  CATEGORY_DETAIL: 'CategoryDetail' as const,
  TREND_REPORT: 'TrendReport' as const,
  COMPARISON: 'Comparison' as const,
  EXPORT_REPORT: 'ExportReport' as const,

  // Legacy
  FILTER_EXPENSES: 'FilterExpenses' as const,
  SEARCH: 'Search' as const,
  EXPORT_DATA: 'ExportData' as const,
  IMPORT_DATA: 'ImportData' as const,

  // Bottom Tabs
  HOME: 'Home' as const,
  EXPENSES: 'Expenses' as const,
  ADD: 'Add' as const,
  SUBSCRIPTIONS: 'Subscriptions' as const,
  ANALYTICS: 'Analytics' as const,

  // Expenses Stack
  EXPENSES_LIST: 'ExpensesList' as const,
  EXPENSES_BY_CATEGORY: 'ExpensesByCategory' as const,
  EXPENSES_BY_DATE: 'ExpensesByDate' as const,

  // Subscriptions Stack
  SUBSCRIPTIONS_LIST: 'SubscriptionsList' as const,
  SUBSCRIPTIONS_BY_CATEGORY: 'SubscriptionsByCategory' as const,
  SUBSCRIPTIONS_BY_STATUS: 'SubscriptionsByStatus' as const,

  // Settings Stack
  SETTINGS_MAIN: 'SettingsMain' as const,
  PROFILE: 'Profile' as const,
  CATEGORIES: 'Categories' as const,
  CATEGORY_EDITOR: 'CategoryEditor' as const,
  APPEARANCE: 'Appearance' as const,
  NOTIFICATIONS: 'Notifications' as const,
  SECURITY: 'Security' as const,
  DATA_MANAGEMENT: 'DataManagement' as const,
  ABOUT: 'About' as const,
  PRIVACY_POLICY: 'PrivacyPolicy' as const,
  TERMS_OF_SERVICE: 'TermsOfService' as const,
} as const;

export type RouteNames = typeof ROUTES[keyof typeof ROUTES];
