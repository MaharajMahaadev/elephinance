/**
 * Navigation Barrel Export
 * Navigation components and types for Elephinance
 */

// =============================================================================
// NAVIGATORS
// =============================================================================

export { RootNavigator, default as RootNavigatorComponent } from './RootNavigator';
export { BottomTabNavigator, default as BottomTabNavigatorComponent } from './BottomTabNavigator';

// =============================================================================
// TYPES
// =============================================================================

export type {
  RootStackParamList,
  BottomTabParamList,
  ExpensesStackParamList,
  SettingsStackParamList,
  ExpenseFilters,
  RootStackScreenProps,
  BottomTabScreenPropsType,
  ExpensesStackScreenProps,
  SettingsStackScreenProps,
  RouteNames,
} from './types';

// =============================================================================
// CONSTANTS
// =============================================================================

export { ROUTES } from './types';

// =============================================================================
// HOOKS (for navigation)
// =============================================================================

import { useNavigation, useRoute, useFocusEffect } from '@react-navigation/native';
import type { RootStackParamList } from './types';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

// Re-export navigation hooks with proper typing
export { useNavigation, useRoute, useFocusEffect };

// Typed navigation hook
export const useAppNavigation = () => {
  return useNavigation<NativeStackNavigationProp<RootStackParamList>>();
};
