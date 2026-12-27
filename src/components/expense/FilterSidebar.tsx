/**
 * FilterSidebar Component
 * Right-side sliding panel with comprehensive filter options
 */

import React, { useRef, useEffect, useCallback, useState } from 'react';
import {
  View,
  Modal,
  Pressable,
  StyleSheet,
  Animated,
  Dimensions,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import {
  IconX,
  IconSearch,
  IconCalendar,
  IconCategory,
  IconCreditCard,
  IconCurrencyRupee,
  IconFilter,
  IconFilterOff,
} from '@tabler/icons-react-native';
import { useThemeColors } from '../../theme';
import { spacing, borderRadius } from '../../theme/tokens';
import { Text } from '../ui/Text';
import { Button } from '../ui/Button';
import { TextInput } from '../form/TextInput';
import { ChipGroup } from '../ui/Chip';
import { DatePicker } from '../form/DatePicker';
import type { TransactionFilters } from '../../hooks/useFilteredTransactions';
import type { Account, AccountType, PaymentMethod } from '../../types';
import { DEFAULT_EXPENSE_CATEGORIES } from './CategoryPicker';
import { ALL_PAYMENT_METHODS } from './PaymentMethodPicker';

// =============================================================================
// TYPES
// =============================================================================

export interface FilterSidebarProps {
  /** Whether the sidebar is visible */
  visible: boolean;
  /** Callback to close the sidebar */
  onClose: () => void;
  /** Current filters */
  filters: TransactionFilters;
  /** Callback when filters change */
  onFiltersChange: (filters: TransactionFilters) => void;
  /** Available accounts for filtering */
  accounts: Account[];
  /** Currency symbol for amount display */
  currencySymbol: string;
  /** Number of active filters */
  filterCount?: number;
}

// =============================================================================
// CONSTANTS
// =============================================================================

const SCREEN_WIDTH = Dimensions.get('window').width;
const SIDEBAR_WIDTH = Math.min(SCREEN_WIDTH * 0.85, 400);

const ACCOUNT_TYPE_OPTIONS: { value: AccountType; label: string }[] = [
  { value: 'savings', label: 'Savings' },
  { value: 'current', label: 'Current' },
  { value: 'cash', label: 'Cash' },
  { value: 'credit_card', label: 'Credit Card' },
  { value: 'wallet', label: 'Wallet' },
];

// =============================================================================
// SECTION COMPONENT
// =============================================================================

interface FilterSectionProps {
  title: string;
  icon: React.ComponentType<{ size: number; color: string; strokeWidth?: number }>;
  children: React.ReactNode;
}

const FilterSection: React.FC<FilterSectionProps> = ({
  title,
  icon: Icon,
  children,
}) => {
  const colors = useThemeColors();

  return (
    <View style={styles.section}>
      <View style={styles.sectionHeader}>
        <Icon size={18} color={colors.textMuted} strokeWidth={1.5} />
        <Text variant="body" weight="semiBold" style={styles.sectionTitle}>
          {title}
        </Text>
      </View>
      {children}
    </View>
  );
};

// =============================================================================
// MAIN COMPONENT
// =============================================================================

export const FilterSidebar: React.FC<FilterSidebarProps> = ({
  visible,
  onClose,
  filters,
  onFiltersChange,
  accounts,
  currencySymbol,
  filterCount = 0,
}) => {
  const colors = useThemeColors();
  const slideAnim = useRef(new Animated.Value(SIDEBAR_WIDTH)).current;
  const backdropAnim = useRef(new Animated.Value(0)).current;

  // Local state for form values
  const [localFilters, setLocalFilters] = useState<TransactionFilters>(filters);

  // Sync local filters when props change
  useEffect(() => {
    setLocalFilters(filters);
  }, [filters]);

  // Animation
  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.spring(slideAnim, {
          toValue: 0,
          useNativeDriver: true,
          friction: 8,
          tension: 65,
        }),
        Animated.timing(backdropAnim, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      Animated.parallel([
        Animated.spring(slideAnim, {
          toValue: SIDEBAR_WIDTH,
          useNativeDriver: true,
          friction: 8,
          tension: 65,
        }),
        Animated.timing(backdropAnim, {
          toValue: 0,
          duration: 150,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [visible, slideAnim, backdropAnim]);

  // Handlers
  const handleApply = useCallback(() => {
    onFiltersChange(localFilters);
    onClose();
  }, [localFilters, onFiltersChange, onClose]);

  const handleReset = useCallback(() => {
    const resetFilters: TransactionFilters = {
      searchQuery: '',
      dateRange: { start: null, end: null },
      accountTypes: [],
      categories: [],
      paymentMethods: [],
      amountRange: { min: null, max: null },
      tags: [],
    };
    setLocalFilters(resetFilters);
    onFiltersChange(resetFilters);
  }, [onFiltersChange]);

  const updateFilter = useCallback(
    <K extends keyof TransactionFilters>(key: K, value: TransactionFilters[K]) => {
      setLocalFilters((prev) => ({ ...prev, [key]: value }));
    },
    []
  );

  // Convert string date to Date object
  const parseDate = (dateStr: string | null): Date | null => {
    if (!dateStr) return null;
    return new Date(dateStr);
  };

  // Convert Date object to string (YYYY-MM-DD format)
  const formatDateToString = (date: Date | null): string | null => {
    if (!date) return null;
    return date.toISOString().split('T')[0];
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.modalContainer}
      >
        {/* Backdrop */}
        <Animated.View
          style={[
            styles.backdrop,
            {
              backgroundColor: colors.overlay,
              opacity: backdropAnim,
            },
          ]}
        >
          <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
        </Animated.View>

        {/* Sidebar */}
        <Animated.View
          style={[
            styles.sidebar,
            {
              width: SIDEBAR_WIDTH,
              backgroundColor: colors.card,
              borderLeftColor: colors.border,
              transform: [{ translateX: slideAnim }],
            },
          ]}
        >
          {/* Header */}
          <View style={[styles.header, { borderBottomColor: colors.border }]}>
            <View style={styles.headerTitle}>
              <IconFilter size={20} color={colors.primary} strokeWidth={2} />
              <Text variant="h4" weight="semiBold" style={styles.title}>
                Filters
              </Text>
              {filterCount > 0 && (
                <View style={[styles.badge, { backgroundColor: colors.primary }]}>
                  <Text variant="caption" weight="semiBold" style={{ color: '#fff' }}>
                    {filterCount}
                  </Text>
                </View>
              )}
            </View>
            <Pressable onPress={onClose} hitSlop={10}>
              <IconX size={24} color={colors.textMuted} strokeWidth={1.5} />
            </Pressable>
          </View>

          {/* Content */}
          <ScrollView
            style={styles.content}
            contentContainerStyle={styles.contentContainer}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            {/* Search */}
            <FilterSection title="Search" icon={IconSearch}>
              <TextInput
                placeholder="Search merchant, category, notes..."
                value={localFilters.searchQuery}
                onChangeText={(text) => updateFilter('searchQuery', text)}
                variant="filled"
                clearable
              />
            </FilterSection>

            {/* Date Range */}
            <FilterSection title="Date Range" icon={IconCalendar}>
              <View style={styles.dateRow}>
                <View style={styles.dateField}>
                  <DatePicker
                    label="From"
                    value={parseDate(localFilters.dateRange.start)}
                    onChange={(date) => {
                      updateFilter('dateRange', {
                        ...localFilters.dateRange,
                        start: formatDateToString(date),
                      });
                    }}
                    placeholder="Start date"
                    showQuickSelects={false}
                  />
                </View>
                <View style={styles.dateField}>
                  <DatePicker
                    label="To"
                    value={parseDate(localFilters.dateRange.end)}
                    onChange={(date) => {
                      updateFilter('dateRange', {
                        ...localFilters.dateRange,
                        end: formatDateToString(date),
                      });
                    }}
                    placeholder="End date"
                    showQuickSelects={false}
                    minDate={parseDate(localFilters.dateRange.start) || undefined}
                  />
                </View>
              </View>
            </FilterSection>

            {/* Account Types */}
            <FilterSection title="Account Type" icon={IconCreditCard}>
              <ChipGroup
                options={ACCOUNT_TYPE_OPTIONS.map((opt) => ({
                  label: opt.label,
                  value: opt.value,
                }))}
                value={localFilters.accountTypes}
                onChange={(value) => {
                  updateFilter('accountTypes', value as AccountType[]);
                }}
                multiple
              />
            </FilterSection>

            {/* Categories */}
            <FilterSection title="Categories" icon={IconCategory}>
              <ChipGroup
                options={DEFAULT_EXPENSE_CATEGORIES.slice(0, 12).map((cat) => ({
                  label: cat.name,
                  value: cat.id,
                }))}
                value={localFilters.categories}
                onChange={(value) => {
                  updateFilter('categories', value as string[]);
                }}
                multiple
              />
            </FilterSection>

            {/* Payment Methods */}
            <FilterSection title="Payment Method" icon={IconCreditCard}>
              <ChipGroup
                options={ALL_PAYMENT_METHODS.map((method) => ({
                  label: method.label,
                  value: method.value,
                }))}
                value={localFilters.paymentMethods}
                onChange={(value) => {
                  updateFilter('paymentMethods', value as PaymentMethod[]);
                }}
                multiple
              />
            </FilterSection>

            {/* Amount Range */}
            <FilterSection title="Amount Range" icon={IconCurrencyRupee}>
              <View style={styles.amountRow}>
                <View style={styles.amountField}>
                  <TextInput
                    placeholder="Min"
                    value={
                      localFilters.amountRange.min !== null
                        ? String(localFilters.amountRange.min)
                        : ''
                    }
                    onChangeText={(text) => {
                      const num = text ? parseFloat(text) : null;
                      updateFilter('amountRange', {
                        ...localFilters.amountRange,
                        min: num,
                      });
                    }}
                    keyboardType="numeric"
                    variant="filled"
                    leftIcon={
                      <Text variant="body" color="muted">
                        {currencySymbol}
                      </Text>
                    }
                  />
                </View>
                <Text variant="body" color="muted" style={styles.amountSeparator}>
                  to
                </Text>
                <View style={styles.amountField}>
                  <TextInput
                    placeholder="Max"
                    value={
                      localFilters.amountRange.max !== null
                        ? String(localFilters.amountRange.max)
                        : ''
                    }
                    onChangeText={(text) => {
                      const num = text ? parseFloat(text) : null;
                      updateFilter('amountRange', {
                        ...localFilters.amountRange,
                        max: num,
                      });
                    }}
                    keyboardType="numeric"
                    variant="filled"
                    leftIcon={
                      <Text variant="body" color="muted">
                        {currencySymbol}
                      </Text>
                    }
                  />
                </View>
              </View>
            </FilterSection>
          </ScrollView>

          {/* Footer */}
          <View style={[styles.footer, { borderTopColor: colors.border }]}>
            <Button
              variant="outline"
              onPress={handleReset}
              style={styles.footerButton}
              leftIcon={<IconFilterOff size={18} color={colors.textMuted} />}
            >
              Reset
            </Button>
            <Button
              variant="primary"
              onPress={handleApply}
              style={styles.footerButton}
            >
              Apply Filters
            </Button>
          </View>
        </Animated.View>

      </KeyboardAvoidingView>
    </Modal>
  );
};

// =============================================================================
// STYLES
// =============================================================================

const styles = StyleSheet.create({
  modalContainer: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
  },
  sidebar: {
    height: '100%',
    borderLeftWidth: StyleSheet.hairlineWidth,
    shadowColor: '#000',
    shadowOffset: { width: -2, height: 0 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 16,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[4],
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  headerTitle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[2],
  },
  title: {
    marginLeft: spacing[1],
  },
  badge: {
    paddingHorizontal: spacing[2],
    paddingVertical: 2,
    borderRadius: borderRadius.full,
    minWidth: 20,
    alignItems: 'center',
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    padding: spacing[4],
    paddingBottom: spacing[6],
  },
  section: {
    marginBottom: spacing[5],
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing[3],
    gap: spacing[2],
  },
  sectionTitle: {
    flex: 1,
  },
  dateRow: {
    flexDirection: 'row',
    gap: spacing[3],
  },
  dateField: {
    flex: 1,
  },
  amountRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[2],
  },
  amountField: {
    flex: 1,
  },
  amountSeparator: {
    paddingHorizontal: spacing[1],
  },
  footer: {
    flexDirection: 'row',
    gap: spacing[3],
    padding: spacing[4],
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  footerButton: {
    flex: 1,
  },
});

// =============================================================================
// DEFAULT EXPORT
// =============================================================================

export default FilterSidebar;
