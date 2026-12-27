/**
 * Lazy-loaded Screens
 * Uses React.lazy() to defer loading of screens until they're needed
 */

import React, { Suspense } from 'react';
import { View, ActivityIndicator, StyleSheet, useColorScheme } from 'react-native';

// =============================================================================
// SUSPENSE FALLBACK
// =============================================================================

export const ScreenLoader: React.FC = () => {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  return (
    <View style={[
      styles.loader,
      { backgroundColor: isDark ? '#0F172A' : '#FFFFFF' }
    ]}>
      <ActivityIndicator size="large" color="#8B5CF6" />
    </View>
  );
};

const styles = StyleSheet.create({
  loader: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});

// =============================================================================
// LAZY SCREEN WRAPPER
// =============================================================================

/**
 * Wraps a lazy component with Suspense fallback
 */
function withSuspense<P extends object>(
  LazyComponent: React.LazyExoticComponent<React.ComponentType<P>>
): React.FC<P> {
  return function SuspenseWrapper(props: P) {
    return (
      <Suspense fallback={<ScreenLoader />}>
        <LazyComponent {...props} />
      </Suspense>
    );
  };
}

// =============================================================================
// LAZY SCREEN IMPORTS
// =============================================================================

// Home (keep eager - it's the first screen)
export { default as HomeScreen } from '../screens/HomeScreen';

// Expense Screens (lazy)
const LazyAddExpenseScreen = React.lazy(() => import('../screens/expense/AddExpenseScreen'));
const LazyExpenseDetailScreen = React.lazy(() => import('../screens/expense/ExpenseDetailScreen'));
const LazyEditExpenseScreen = React.lazy(() => import('../screens/expense/EditExpenseScreen'));
const LazyExpenseSearchScreen = React.lazy(() => import('../screens/expense/ExpenseSearchScreen'));
const LazyExpenseFilterScreen = React.lazy(() => import('../screens/expense/ExpenseFilterScreen'));
const LazyExpenseListScreen = React.lazy(() => import('../screens/expense/ExpenseListScreen'));

// Subscription Screens (lazy)
const LazyAddSubscriptionScreen = React.lazy(() => import('../screens/subscription/AddSubscriptionScreen'));
const LazySubscriptionDetailScreen = React.lazy(() => import('../screens/subscription/SubscriptionDetailScreen'));
const LazyEditSubscriptionScreen = React.lazy(() => import('../screens/subscription/EditSubscriptionScreen'));
const LazySubscriptionListScreen = React.lazy(() => import('../screens/subscription/SubscriptionListScreen'));

// Settings Screens (lazy)
const LazySettingsScreen = React.lazy(() => import('../screens/settings/SettingsScreen'));
const LazyProfileScreen = React.lazy(() => import('../screens/settings/ProfileScreen'));
const LazyPreferencesScreen = React.lazy(() => import('../screens/settings/PreferencesScreen'));
const LazyNotificationSettingsScreen = React.lazy(() => import('../screens/settings/NotificationSettingsScreen'));
const LazySecuritySettingsScreen = React.lazy(() => import('../screens/settings/SecuritySettingsScreen'));
const LazyCategoryManagementScreen = React.lazy(() => import('../screens/settings/CategoryManagementScreen'));
const LazyAccountManagementScreen = React.lazy(() => import('../screens/settings/AccountManagementScreen'));
const LazyDataManagementScreen = React.lazy(() => import('../screens/settings/DataManagementScreen'));
const LazyAboutScreen = React.lazy(() => import('../screens/settings/AboutScreen'));
const LazyPrivacyPolicyScreen = React.lazy(() => import('../screens/settings/PrivacyPolicyScreen'));
const LazyTermsScreen = React.lazy(() => import('../screens/settings/TermsScreen'));

// Analytics Screens (lazy)
const LazyAnalyticsScreen = React.lazy(() => import('../screens/analytics/AnalyticsScreen'));
const LazyCategoryDetailScreen = React.lazy(() => import('../screens/analytics/CategoryDetailScreen'));
const LazyTrendReportScreen = React.lazy(() => import('../screens/analytics/TrendReportScreen'));
const LazyComparisonScreen = React.lazy(() => import('../screens/analytics/ComparisonScreen'));
const LazyExportReportScreen = React.lazy(() => import('../screens/analytics/ExportReportScreen'));

// =============================================================================
// WRAPPED EXPORTS (with Suspense)
// =============================================================================

// Expense
export const AddExpenseScreen = withSuspense(LazyAddExpenseScreen);
export const ExpenseDetailScreen = withSuspense(LazyExpenseDetailScreen);
export const EditExpenseScreen = withSuspense(LazyEditExpenseScreen);
export const ExpenseSearchScreen = withSuspense(LazyExpenseSearchScreen);
export const ExpenseFilterScreen = withSuspense(LazyExpenseFilterScreen);
export const ExpenseListScreen = withSuspense(LazyExpenseListScreen);

// Subscription
export const AddSubscriptionScreen = withSuspense(LazyAddSubscriptionScreen);
export const SubscriptionDetailScreen = withSuspense(LazySubscriptionDetailScreen);
export const EditSubscriptionScreen = withSuspense(LazyEditSubscriptionScreen);
export const SubscriptionListScreen = withSuspense(LazySubscriptionListScreen);

// Settings
export const SettingsScreen = withSuspense(LazySettingsScreen);
export const ProfileScreen = withSuspense(LazyProfileScreen);
export const PreferencesScreen = withSuspense(LazyPreferencesScreen);
export const NotificationSettingsScreen = withSuspense(LazyNotificationSettingsScreen);
export const SecuritySettingsScreen = withSuspense(LazySecuritySettingsScreen);
export const CategoryManagementScreen = withSuspense(LazyCategoryManagementScreen);
export const AccountManagementScreen = withSuspense(LazyAccountManagementScreen);
export const DataManagementScreen = withSuspense(LazyDataManagementScreen);
export const AboutScreen = withSuspense(LazyAboutScreen);
export const PrivacyPolicyScreen = withSuspense(LazyPrivacyPolicyScreen);
export const TermsScreen = withSuspense(LazyTermsScreen);

// Analytics
export const AnalyticsScreen = withSuspense(LazyAnalyticsScreen);
export const CategoryDetailScreen = withSuspense(LazyCategoryDetailScreen);
export const TrendReportScreen = withSuspense(LazyTrendReportScreen);
export const ComparisonScreen = withSuspense(LazyComparisonScreen);
export const ExportReportScreen = withSuspense(LazyExportReportScreen);
