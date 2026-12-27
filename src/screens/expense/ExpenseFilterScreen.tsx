/**
 * ExpenseFilterScreen
 * Full-screen filter for expenses (standalone version)
 */

import React, { useState, useCallback } from 'react';
import { View, StyleSheet } from 'react-native';
import { useThemeColors } from '../../theme';
import { spacing } from '../../theme/tokens';
import { ScreenContainer } from '../../components/layout/ScreenContainer';
import { Header } from '../../components/layout/Header';
import { Button } from '../../components/ui/Button';
import {
  ExpenseFilter,
  ExpenseFilters,
  DEFAULT_FILTERS,
  DEFAULT_EXPENSE_CATEGORIES,
} from '../../components/expense';
import { DEFAULT_PAYMENT_METHODS } from '../../components/expense/PaymentMethodPicker';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../../navigation/types';

// =============================================================================
// TYPES
// =============================================================================

type Props = NativeStackScreenProps<RootStackParamList, 'ExpenseFilter'>;

// =============================================================================
// COMPONENT
// =============================================================================

export const ExpenseFilterScreen: React.FC<Props> = ({ navigation, route }) => {
  const colors = useThemeColors();

  // Get initial filters from route params
  const initialFilters = route.params?.currentFilters || DEFAULT_FILTERS;

  // Local state
  const [filters, setFilters] = useState<ExpenseFilters>(initialFilters);

  // Handle apply
  const handleApply = useCallback(() => {
    // Pass filters back via navigation params or a callback
    if (route.params?.onApply) {
      route.params.onApply(filters);
    }
    navigation.goBack();
  }, [filters, navigation, route.params]);

  // Handle reset
  const handleReset = useCallback(() => {
    setFilters(DEFAULT_FILTERS);
  }, []);

  // Handle close
  const handleClose = useCallback(() => {
    navigation.goBack();
  }, [navigation]);

  // Count active filters
  const activeFilterCount = React.useMemo(() => {
    let count = 0;
    if (filters.dateRange.startDate || filters.dateRange.endDate) count++;
    if (filters.categories.length > 0) count++;
    if (filters.paymentMethods.length > 0) count++;
    if (filters.accounts.length > 0) count++;
    if (filters.amountRange.min !== null || filters.amountRange.max !== null) count++;
    if (filters.tags.length > 0) count++;
    return count;
  }, [filters]);

  return (
    <ScreenContainer>
      <Header
        title="Filter Expenses"
        onBack={handleClose}
        rightActions={
          activeFilterCount > 0
            ? [
                {
                  label: 'Reset',
                  onPress: handleReset,
                },
              ]
            : undefined
        }
      />

      <ExpenseFilter
        filters={filters}
        onFiltersChange={setFilters}
        categories={DEFAULT_EXPENSE_CATEGORIES}
        paymentMethods={DEFAULT_PAYMENT_METHODS}
        asModal={false}
      />

      {/* Footer is handled by ExpenseFilter when asModal is false */}
    </ScreenContainer>
  );
};

// =============================================================================
// STYLES
// =============================================================================

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});

// =============================================================================
// DEFAULT EXPORT
// =============================================================================

export default ExpenseFilterScreen;
