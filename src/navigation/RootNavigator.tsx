/**
 * RootNavigator Component
 * Root navigation container with all stacks
 */

import React, { useMemo } from 'react';
import { StatusBar, Platform, View } from 'react-native';
import {
  NavigationContainer,
  Theme,
} from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useThemeContext, useThemeColors } from '../theme';
import { RootStackParamList, ROUTES } from './types';
import { DrawerNavigator } from './DrawerNavigator';
import { Text } from '../components/ui/Text';

// Lazy-loaded screen imports (defers loading until needed)
import {
  AddExpenseScreen,
  ExpenseDetailScreen,
  EditExpenseScreen,
  ExpenseSearchScreen,
  ExpenseFilterScreen,
  AddSubscriptionScreen,
  SubscriptionDetailScreen,
  EditSubscriptionScreen,
  ProfileScreen,
  PreferencesScreen,
  NotificationSettingsScreen,
  SecuritySettingsScreen,
  CategoryManagementScreen,
  AccountManagementScreen,
  DataManagementScreen,
  AboutScreen,
  PrivacyPolicyScreen,
  TermsScreen,
  AnalyticsScreen,
  CategoryDetailScreen,
  TrendReportScreen,
  ComparisonScreen,
  ExportReportScreen,
} from './LazyScreens';

// =============================================================================
// PLACEHOLDER SCREENS (to be implemented later)
// =============================================================================

const PlaceholderScreen: React.FC<{ title: string }> = ({ title }) => {
  const colors = useThemeColors();
  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.background }}>
      <Text variant="h3">{title}</Text>
      <Text variant="body" color="muted" style={{ marginTop: 8 }}>
        Coming soon
      </Text>
    </View>
  );
};

// Auth screens (to be implemented)
const OnboardingScreen = () => <PlaceholderScreen title="Onboarding" />;
const SetupPinScreen = () => <PlaceholderScreen title="Setup PIN" />;
const EnterPinScreen = () => <PlaceholderScreen title="Enter PIN" />;
const BiometricSetupScreen = () => <PlaceholderScreen title="Biometric Setup" />;

// Other screens (to be implemented)
const AddIncomeScreen = () => <PlaceholderScreen title="Add Income" />;
const CategoryPickerScreen = () => <PlaceholderScreen title="Select Category" />;
const DateRangePickerScreen = () => <PlaceholderScreen title="Select Date Range" />;
const SearchScreen = () => <PlaceholderScreen title="Search" />;
const ExportDataScreen = () => <PlaceholderScreen title="Export Data" />;
const ImportDataScreen = () => <PlaceholderScreen title="Import Data" />;

// =============================================================================
// STACK NAVIGATOR
// =============================================================================

const Stack = createNativeStackNavigator<RootStackParamList>();

// =============================================================================
// NAVIGATION THEME
// =============================================================================

const useNavigationTheme = (): Theme => {
  const { isDark: isDarkMode } = useThemeContext();
  const colors = useThemeColors();

  return useMemo(
    () => ({
      dark: isDarkMode,
      colors: {
        primary: colors.primary,
        background: colors.background,
        card: colors.card,
        text: colors.text,
        border: colors.border,
        notification: colors.error,
      },
      fonts: {
        regular: {
          fontFamily: 'System',
          fontWeight: '400' as const,
        },
        medium: {
          fontFamily: 'System',
          fontWeight: '500' as const,
        },
        bold: {
          fontFamily: 'System',
          fontWeight: '700' as const,
        },
        heavy: {
          fontFamily: 'System',
          fontWeight: '800' as const,
        },
      },
    }),
    [isDarkMode, colors]
  );
};

// =============================================================================
// ROOT NAVIGATOR
// =============================================================================

export const RootNavigator: React.FC = () => {
  console.log('[RootNavigator] Rendering');
  const { isDark: isDarkMode } = useThemeContext();
  const colors = useThemeColors();
  const navigationTheme = useNavigationTheme();

  // TODO: Add authentication state check
  const isAuthenticated = true; // Placeholder
  const hasCompletedOnboarding = true; // Placeholder

  const screenOptions = useMemo(
    () => ({
      headerShown: false,
      animation: 'slide_from_right' as const,
      contentStyle: {
        backgroundColor: colors.background,
      },
    }),
    [colors]
  );

  const modalScreenOptions = useMemo(
    () => ({
      presentation: 'modal' as const,
      animation: 'slide_from_bottom' as const,
      headerShown: false,
    }),
    []
  );

  const fullScreenModalOptions = useMemo(
    () => ({
      presentation: 'fullScreenModal' as const,
      animation: 'slide_from_bottom' as const,
      headerShown: false,
    }),
    []
  );

  const cardScreenOptions = useMemo(
    () => ({
      animation: 'slide_from_right' as const,
      headerShown: false,
    }),
    []
  );

  return (
    <NavigationContainer theme={navigationTheme}>
      <StatusBar
        barStyle={isDarkMode ? 'light-content' : 'dark-content'}
        backgroundColor={colors.background}
        translucent={Platform.OS === 'android'}
      />

      <Stack.Navigator screenOptions={screenOptions}>
        {/* Auth Flow */}
        {!hasCompletedOnboarding && (
          <Stack.Screen
            name={ROUTES.ONBOARDING}
            component={OnboardingScreen}
          />
        )}

        {!isAuthenticated && (
          <>
            <Stack.Screen
              name={ROUTES.SETUP_PIN}
              component={SetupPinScreen}
            />
            <Stack.Screen
              name={ROUTES.ENTER_PIN}
              component={EnterPinScreen}
            />
            <Stack.Screen
              name={ROUTES.BIOMETRIC_SETUP}
              component={BiometricSetupScreen}
            />
          </>
        )}

        {/* Main App (wrapped in Drawer) */}
        <Stack.Screen
          name={ROUTES.MAIN}
          component={DrawerNavigator}
        />

        {/* Expense Screens */}
        <Stack.Screen
          name={ROUTES.ADD_EXPENSE}
          component={AddExpenseScreen}
          options={fullScreenModalOptions}
        />
        <Stack.Screen
          name={ROUTES.EXPENSE_DETAIL}
          component={ExpenseDetailScreen}
          options={cardScreenOptions}
        />
        <Stack.Screen
          name={ROUTES.EDIT_EXPENSE}
          component={EditExpenseScreen}
          options={cardScreenOptions}
        />
        <Stack.Screen
          name={ROUTES.EXPENSE_SEARCH}
          component={ExpenseSearchScreen}
          options={fullScreenModalOptions}
        />
        <Stack.Screen
          name={ROUTES.EXPENSE_FILTER}
          component={ExpenseFilterScreen}
          options={modalScreenOptions}
        />

        {/* Income Screens */}
        <Stack.Screen
          name={ROUTES.ADD_INCOME}
          component={AddIncomeScreen}
          options={fullScreenModalOptions}
        />

        {/* Subscription Screens */}
        <Stack.Screen
          name={ROUTES.ADD_SUBSCRIPTION}
          component={AddSubscriptionScreen}
          options={fullScreenModalOptions}
        />
        <Stack.Screen
          name={ROUTES.SUBSCRIPTION_DETAIL}
          component={SubscriptionDetailScreen}
          options={cardScreenOptions}
        />
        <Stack.Screen
          name={ROUTES.EDIT_SUBSCRIPTION}
          component={EditSubscriptionScreen}
          options={cardScreenOptions}
        />

        {/* Settings Screens */}
        <Stack.Screen
          name={ROUTES.PROFILE}
          component={ProfileScreen}
          options={cardScreenOptions}
        />
        <Stack.Screen
          name={ROUTES.APPEARANCE}
          component={PreferencesScreen}
          options={cardScreenOptions}
        />
        <Stack.Screen
          name={ROUTES.NOTIFICATIONS}
          component={NotificationSettingsScreen}
          options={cardScreenOptions}
        />
        <Stack.Screen
          name={ROUTES.SECURITY}
          component={SecuritySettingsScreen}
          options={cardScreenOptions}
        />
        <Stack.Screen
          name={ROUTES.CATEGORIES}
          component={CategoryManagementScreen}
          options={cardScreenOptions}
        />
        <Stack.Screen
          name="Accounts"
          component={AccountManagementScreen}
          options={cardScreenOptions}
        />
        <Stack.Screen
          name={ROUTES.DATA_MANAGEMENT}
          component={DataManagementScreen}
          options={cardScreenOptions}
        />
        <Stack.Screen
          name={ROUTES.ABOUT}
          component={AboutScreen}
          options={cardScreenOptions}
        />
        <Stack.Screen
          name={ROUTES.PRIVACY_POLICY}
          component={PrivacyPolicyScreen}
          options={cardScreenOptions}
        />
        <Stack.Screen
          name={ROUTES.TERMS_OF_SERVICE}
          component={TermsScreen}
          options={cardScreenOptions}
        />

        {/* Analytics Screens */}
        <Stack.Screen
          name={ROUTES.ANALYTICS}
          component={AnalyticsScreen}
          options={cardScreenOptions}
        />
        <Stack.Screen
          name={ROUTES.CATEGORY_DETAIL}
          component={CategoryDetailScreen}
          options={cardScreenOptions}
        />
        <Stack.Screen
          name={ROUTES.TREND_REPORT}
          component={TrendReportScreen}
          options={cardScreenOptions}
        />
        <Stack.Screen
          name={ROUTES.COMPARISON}
          component={ComparisonScreen}
          options={cardScreenOptions}
        />
        <Stack.Screen
          name={ROUTES.EXPORT_REPORT}
          component={ExportReportScreen}
          options={cardScreenOptions}
        />

        {/* Picker Screens */}
        <Stack.Screen
          name={ROUTES.CATEGORY_PICKER}
          component={CategoryPickerScreen}
          options={modalScreenOptions}
        />
        <Stack.Screen
          name={ROUTES.DATE_RANGE_PICKER}
          component={DateRangePickerScreen}
          options={modalScreenOptions}
        />
        <Stack.Screen
          name={ROUTES.FILTER_EXPENSES}
          component={ExpenseFilterScreen}
          options={modalScreenOptions}
        />

        {/* Utility Screens */}
        <Stack.Screen
          name={ROUTES.SEARCH}
          component={SearchScreen}
          options={fullScreenModalOptions}
        />
        <Stack.Screen
          name={ROUTES.EXPORT_DATA}
          component={ExportDataScreen}
          options={modalScreenOptions}
        />
        <Stack.Screen
          name={ROUTES.IMPORT_DATA}
          component={ImportDataScreen}
          options={modalScreenOptions}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
};

// =============================================================================
// DEFAULT EXPORT
// =============================================================================

export default RootNavigator;
