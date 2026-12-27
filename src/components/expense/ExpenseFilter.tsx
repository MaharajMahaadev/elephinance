/**
 * ExpenseFilter Component
 * Filter controls for expense list
 */

import React, { useState, useCallback, useMemo } from 'react';
import {
  View,
  ScrollView,
  Pressable,
  StyleSheet,
  Modal,
} from 'react-native';
import { useThemeColors } from '../../theme';
import { spacing, borderRadius } from '../../theme/tokens';
import { Text } from '../ui/Text';
import { Button } from '../ui/Button';
import { Divider } from '../ui/Divider';
import { CategoryPicker, Category, DEFAULT_EXPENSE_CATEGORIES } from './CategoryPicker';
import { PaymentMethodPicker, DEFAULT_PAYMENT_METHODS, PaymentMethodOption } from './PaymentMethodPicker';
import type { PaymentMethod, Account } from '../../types';

// =============================================================================
// TYPES
// =============================================================================

export interface DateRange {
  startDate: string | null;
  endDate: string | null;
}

export interface AmountRange {
  min: number | null;
  max: number | null;
}

export interface ExpenseFilters {
  /** Date range filter */
  dateRange: DateRange;
  /** Selected category IDs */
  categories: string[];
  /** Selected payment methods */
  paymentMethods: PaymentMethod[];
  /** Selected account IDs */
  accounts: string[];
  /** Amount range */
  amountRange: AmountRange;
  /** Search query */
  searchQuery: string;
  /** Tags */
  tags: string[];
}

export interface ExpenseFilterProps {
  /** Current filters */
  filters: ExpenseFilters;
  /** Filter change handler */
  onFiltersChange: (filters: ExpenseFilters) => void;
  /** Available categories */
  categories?: Category[];
  /** Available payment methods */
  paymentMethods?: PaymentMethodOption[];
  /** Available accounts */
  accounts?: Account[];
  /** Available tags */
  availableTags?: string[];
  /** Currency symbol */
  currencySymbol?: string;
  /** Show as bottom sheet modal */
  asModal?: boolean;
  /** Modal visible state */
  visible?: boolean;
  /** Close modal handler */
  onClose?: () => void;
}

// =============================================================================
// DEFAULT FILTERS
// =============================================================================

export const DEFAULT_FILTERS: ExpenseFilters = {
  dateRange: { startDate: null, endDate: null },
  categories: [],
  paymentMethods: [],
  accounts: [],
  amountRange: { min: null, max: null },
  searchQuery: '',
  tags: [],
};

// =============================================================================
// DATE PRESETS
// =============================================================================

export interface DatePreset {
  label: string;
  value: string;
  getRange: () => DateRange;
}

export const DATE_PRESETS: DatePreset[] = [
  {
    label: 'Today',
    value: 'today',
    getRange: () => {
      const today = new Date().toISOString().split('T')[0];
      return { startDate: today, endDate: today };
    },
  },
  {
    label: 'Yesterday',
    value: 'yesterday',
    getRange: () => {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const date = yesterday.toISOString().split('T')[0];
      return { startDate: date, endDate: date };
    },
  },
  {
    label: 'This Week',
    value: 'this_week',
    getRange: () => {
      const now = new Date();
      const startOfWeek = new Date(now);
      startOfWeek.setDate(now.getDate() - now.getDay());
      return {
        startDate: startOfWeek.toISOString().split('T')[0],
        endDate: now.toISOString().split('T')[0],
      };
    },
  },
  {
    label: 'This Month',
    value: 'this_month',
    getRange: () => {
      const now = new Date();
      const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
      return {
        startDate: startOfMonth.toISOString().split('T')[0],
        endDate: now.toISOString().split('T')[0],
      };
    },
  },
  {
    label: 'Last Month',
    value: 'last_month',
    getRange: () => {
      const now = new Date();
      const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
      const endOfLastMonth = new Date(now.getFullYear(), now.getMonth(), 0);
      return {
        startDate: startOfLastMonth.toISOString().split('T')[0],
        endDate: endOfLastMonth.toISOString().split('T')[0],
      };
    },
  },
  {
    label: 'Last 30 Days',
    value: 'last_30_days',
    getRange: () => {
      const now = new Date();
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(now.getDate() - 30);
      return {
        startDate: thirtyDaysAgo.toISOString().split('T')[0],
        endDate: now.toISOString().split('T')[0],
      };
    },
  },
];

// =============================================================================
// FILTER CHIPS (Quick Filter Bar)
// =============================================================================

export interface FilterChipsProps {
  filters: ExpenseFilters;
  onFiltersChange: (filters: ExpenseFilters) => void;
  onOpenFullFilter: () => void;
}

export const FilterChips: React.FC<FilterChipsProps> = ({
  filters,
  onFiltersChange,
  onOpenFullFilter,
}) => {
  const colors = useThemeColors();

  // Count active filters
  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (filters.dateRange.startDate || filters.dateRange.endDate) count++;
    if (filters.categories.length > 0) count++;
    if (filters.paymentMethods.length > 0) count++;
    if (filters.accounts.length > 0) count++;
    if (filters.amountRange.min !== null || filters.amountRange.max !== null) count++;
    if (filters.tags.length > 0) count++;
    return count;
  }, [filters]);

  const clearAllFilters = useCallback(() => {
    onFiltersChange(DEFAULT_FILTERS);
  }, [onFiltersChange]);

  return (
    <View style={styles.chipsContainer}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chipsScroll}
      >
        {/* Filter button */}
        <Pressable
          onPress={onOpenFullFilter}
          style={[
            styles.filterChip,
            {
              backgroundColor: activeFilterCount > 0 ? colors.primary : colors.backgroundSecondary,
            },
          ]}
        >
          <Text style={styles.filterIcon}>⚙️</Text>
          <Text
            variant="bodySmall"
            weight="medium"
            style={{ color: activeFilterCount > 0 ? '#FFFFFF' : colors.text }}
          >
            Filters
          </Text>
          {activeFilterCount > 0 && (
            <View style={[styles.badge, { backgroundColor: '#FFFFFF' }]}>
              <Text variant="caption" weight="semiBold" style={{ color: colors.primary }}>
                {activeFilterCount}
              </Text>
            </View>
          )}
        </Pressable>

        {/* Date preset chips */}
        {DATE_PRESETS.slice(0, 4).map((preset) => {
          const range = preset.getRange();
          const isSelected =
            filters.dateRange.startDate === range.startDate &&
            filters.dateRange.endDate === range.endDate;

          return (
            <Pressable
              key={preset.value}
              onPress={() =>
                onFiltersChange({
                  ...filters,
                  dateRange: isSelected ? { startDate: null, endDate: null } : range,
                })
              }
              style={[
                styles.filterChip,
                {
                  backgroundColor: isSelected ? colors.primary : colors.backgroundSecondary,
                },
              ]}
            >
              <Text
                variant="bodySmall"
                weight={isSelected ? 'semiBold' : 'medium'}
                style={{ color: isSelected ? '#FFFFFF' : colors.text }}
              >
                {preset.label}
              </Text>
            </Pressable>
          );
        })}

        {/* Clear all button */}
        {activeFilterCount > 0 && (
          <Pressable
            onPress={clearAllFilters}
            style={[styles.filterChip, { backgroundColor: colors.errorLight }]}
          >
            <Text variant="bodySmall" weight="medium" style={{ color: colors.error }}>
              Clear All
            </Text>
          </Pressable>
        )}
      </ScrollView>
    </View>
  );
};

// =============================================================================
// FULL FILTER PANEL
// =============================================================================

export const ExpenseFilter: React.FC<ExpenseFilterProps> = ({
  filters,
  onFiltersChange,
  categories = DEFAULT_EXPENSE_CATEGORIES,
  paymentMethods = DEFAULT_PAYMENT_METHODS,
  accounts = [],
  availableTags = [],
  currencySymbol = '₹',
  asModal = false,
  visible = true,
  onClose,
}) => {
  const colors = useThemeColors();
  const [localFilters, setLocalFilters] = useState(filters);

  // Update local filters when props change
  React.useEffect(() => {
    setLocalFilters(filters);
  }, [filters]);

  const handleApply = useCallback(() => {
    onFiltersChange(localFilters);
    onClose?.();
  }, [localFilters, onFiltersChange, onClose]);

  const handleReset = useCallback(() => {
    setLocalFilters(DEFAULT_FILTERS);
  }, []);

  const toggleCategory = useCallback((categoryId: string) => {
    setLocalFilters((prev) => ({
      ...prev,
      categories: prev.categories.includes(categoryId)
        ? prev.categories.filter((id) => id !== categoryId)
        : [...prev.categories, categoryId],
    }));
  }, []);

  const togglePaymentMethod = useCallback((method: PaymentMethod) => {
    setLocalFilters((prev) => ({
      ...prev,
      paymentMethods: prev.paymentMethods.includes(method)
        ? prev.paymentMethods.filter((m) => m !== method)
        : [...prev.paymentMethods, method],
    }));
  }, []);

  const setDatePreset = useCallback((preset: DatePreset) => {
    setLocalFilters((prev) => ({
      ...prev,
      dateRange: preset.getRange(),
    }));
  }, []);

  const content = (
    <ScrollView
      style={styles.filterContent}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={styles.filterContentContainer}
    >
      {/* Date Range */}
      <View style={styles.section}>
        <Text variant="body" weight="semiBold" style={styles.sectionTitle}>
          Date Range
        </Text>
        <View style={styles.datePresets}>
          {DATE_PRESETS.map((preset) => {
            const range = preset.getRange();
            const isSelected =
              localFilters.dateRange.startDate === range.startDate &&
              localFilters.dateRange.endDate === range.endDate;

            return (
              <Pressable
                key={preset.value}
                onPress={() => setDatePreset(preset)}
                style={[
                  styles.presetChip,
                  {
                    backgroundColor: isSelected ? colors.primary : colors.backgroundSecondary,
                  },
                ]}
              >
                <Text
                  variant="bodySmall"
                  weight={isSelected ? 'semiBold' : 'medium'}
                  style={{ color: isSelected ? '#FFFFFF' : colors.text }}
                >
                  {preset.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <Divider spacing={spacing[4]} />

      {/* Categories */}
      <View style={styles.section}>
        <Text variant="body" weight="semiBold" style={styles.sectionTitle}>
          Categories
        </Text>
        <View style={styles.multiSelectGrid}>
          {categories.map((category) => {
            const isSelected = localFilters.categories.includes(category.id);
            return (
              <Pressable
                key={category.id}
                onPress={() => toggleCategory(category.id)}
                style={[
                  styles.multiSelectChip,
                  {
                    backgroundColor: isSelected
                      ? category.color || colors.primary
                      : colors.backgroundSecondary,
                  },
                ]}
              >
                <Text style={styles.chipIcon}>{category.icon}</Text>
                <Text
                  variant="caption"
                  weight={isSelected ? 'semiBold' : 'medium'}
                  style={{ color: isSelected ? '#FFFFFF' : colors.text }}
                >
                  {category.name}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <Divider spacing={spacing[4]} />

      {/* Payment Methods */}
      <View style={styles.section}>
        <Text variant="body" weight="semiBold" style={styles.sectionTitle}>
          Payment Methods
        </Text>
        <View style={styles.multiSelectGrid}>
          {paymentMethods.map((method) => {
            const isSelected = localFilters.paymentMethods.includes(method.value);
            return (
              <Pressable
                key={method.value}
                onPress={() => togglePaymentMethod(method.value)}
                style={[
                  styles.multiSelectChip,
                  {
                    backgroundColor: isSelected ? colors.primary : colors.backgroundSecondary,
                  },
                ]}
              >
                <Text style={styles.chipIcon}>{method.icon}</Text>
                <Text
                  variant="caption"
                  weight={isSelected ? 'semiBold' : 'medium'}
                  style={{ color: isSelected ? '#FFFFFF' : colors.text }}
                >
                  {method.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      {/* Tags */}
      {availableTags.length > 0 && (
        <>
          <Divider spacing={spacing[4]} />
          <View style={styles.section}>
            <Text variant="body" weight="semiBold" style={styles.sectionTitle}>
              Tags
            </Text>
            <View style={styles.multiSelectGrid}>
              {availableTags.map((tag) => {
                const isSelected = localFilters.tags.includes(tag);
                return (
                  <Pressable
                    key={tag}
                    onPress={() =>
                      setLocalFilters((prev) => ({
                        ...prev,
                        tags: isSelected
                          ? prev.tags.filter((t) => t !== tag)
                          : [...prev.tags, tag],
                      }))
                    }
                    style={[
                      styles.multiSelectChip,
                      {
                        backgroundColor: isSelected ? colors.primary : colors.backgroundSecondary,
                      },
                    ]}
                  >
                    <Text
                      variant="caption"
                      weight={isSelected ? 'semiBold' : 'medium'}
                      style={{ color: isSelected ? '#FFFFFF' : colors.text }}
                    >
                      #{tag}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        </>
      )}
    </ScrollView>
  );

  const footer = (
    <View style={[styles.footer, { borderTopColor: colors.border }]}>
      <Button variant="ghost" onPress={handleReset} style={styles.footerButton}>
        Reset
      </Button>
      <Button variant="primary" onPress={handleApply} style={styles.footerButton}>
        Apply Filters
      </Button>
    </View>
  );

  if (asModal) {
    return (
      <Modal
        visible={visible}
        transparent
        animationType="slide"
        onRequestClose={onClose}
      >
        <Pressable style={styles.modalBackdrop} onPress={onClose}>
          <Pressable style={[styles.modalContent, { backgroundColor: colors.surface }]}>
            {/* Header */}
            <View style={styles.modalHeader}>
              <Text variant="h4" weight="semiBold">
                Filter Expenses
              </Text>
              <Pressable onPress={onClose} style={styles.closeButton}>
                <Text style={{ fontSize: 20, color: colors.textMuted }}>✕</Text>
              </Pressable>
            </View>
            <Divider spacing={0} />
            {content}
            {footer}
          </Pressable>
        </Pressable>
      </Modal>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.surface }]}>
      {content}
      {footer}
    </View>
  );
};

// =============================================================================
// STYLES
// =============================================================================

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  // Chips bar
  chipsContainer: {
    paddingVertical: spacing[2],
  },
  chipsScroll: {
    paddingHorizontal: spacing[4],
    gap: spacing[2],
  },
  filterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing[3],
    paddingVertical: spacing[2],
    borderRadius: borderRadius.full,
    gap: spacing[1.5],
  },
  filterIcon: {
    fontSize: 14,
  },
  badge: {
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  // Modal
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    maxHeight: '85%',
    borderTopLeftRadius: borderRadius.xl,
    borderTopRightRadius: borderRadius.xl,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[4],
  },
  closeButton: {
    padding: spacing[2],
    marginRight: -spacing[2],
  },
  // Filter content
  filterContent: {
    flex: 1,
  },
  filterContentContainer: {
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[4],
  },
  section: {
    marginBottom: spacing[2],
  },
  sectionTitle: {
    marginBottom: spacing[3],
  },
  datePresets: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing[2],
  },
  presetChip: {
    paddingHorizontal: spacing[3],
    paddingVertical: spacing[2],
    borderRadius: borderRadius.full,
  },
  multiSelectGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing[2],
  },
  multiSelectChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing[2.5],
    paddingVertical: spacing[2],
    borderRadius: borderRadius.full,
    gap: spacing[1],
  },
  chipIcon: {
    fontSize: 14,
  },
  // Footer
  footer: {
    flexDirection: 'row',
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[4],
    borderTopWidth: 1,
    gap: spacing[3],
  },
  footerButton: {
    flex: 1,
  },
});

// =============================================================================
// DEFAULT EXPORT
// =============================================================================

export default ExpenseFilter;
