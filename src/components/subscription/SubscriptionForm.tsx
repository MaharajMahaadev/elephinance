/**
 * SubscriptionForm Component
 * Form for adding/editing subscriptions
 */

import React, { useState, useCallback, useMemo } from 'react';
import {
  View,
  ScrollView,
  Pressable,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import {
  IconMovie,
  IconBulb,
  IconToolsKitchen2,
  IconFirstAidKit,
  IconBook,
  IconDeviceLaptop,
  IconNews,
  IconBox,
} from '@tabler/icons-react-native';
import { useThemeColors } from '../../theme';

// Icon component type
type IconComponent = React.ComponentType<{ size?: number; color?: string; strokeWidth?: number }>;
import { spacing, borderRadius } from '../../theme/tokens';
import { Text } from '../ui/Text';
import { Button } from '../ui/Button';
import { TextInput } from '../form/TextInput';
import { CategoryPicker, Category, DEFAULT_EXPENSE_CATEGORIES } from '../expense/CategoryPicker';
import { AccountPicker } from '../expense/AccountPicker';
import type { SubscriptionCycle, Account } from '../../types';

// =============================================================================
// TYPES
// =============================================================================

export interface SubscriptionFormData {
  name: string;
  amount: number;
  cycle: SubscriptionCycle;
  billingDay: number;
  categoryId: string;
  accountId: string;
  reminderDays: number[];
  autoRenew: boolean;
  notes: string;
  websiteUrl: string;
}

export interface SubscriptionFormProps {
  /** Initial values (for editing) */
  initialValues?: Partial<SubscriptionFormData>;
  /** Submit handler */
  onSubmit: (data: SubscriptionFormData) => void;
  /** Cancel handler */
  onCancel?: () => void;
  /** Available accounts */
  accounts: Account[];
  /** Available categories */
  categories?: Category[];
  /** Currency symbol */
  currencySymbol?: string;
  /** Loading state */
  isLoading?: boolean;
  /** Submit button label */
  submitLabel?: string;
  /** Form mode */
  mode?: 'add' | 'edit';
}

// =============================================================================
// CONSTANTS
// =============================================================================

const BILLING_CYCLES: { value: SubscriptionCycle; label: string }[] = [
  { value: 'monthly', label: 'Monthly' },
  { value: 'quarterly', label: 'Quarterly' },
  { value: 'yearly', label: 'Yearly' },
  { value: 'weekly', label: 'Weekly' },
];

const REMINDER_OPTIONS = [
  { days: 7, label: '1 week before' },
  { days: 3, label: '3 days before' },
  { days: 1, label: '1 day before' },
  { days: 0, label: 'On the day' },
];

const DEFAULT_SUBSCRIPTION_CATEGORIES: Category[] = [
  { id: 'entertainment', name: 'Entertainment', color: '#E74C3C' },
  { id: 'utilities', name: 'Utilities', color: '#3498DB' },
  { id: 'food', name: 'Food', color: '#E67E22' },
  { id: 'health', name: 'Health', color: '#27AE60' },
  { id: 'education', name: 'Education', color: '#9B59B6' },
  { id: 'software', name: 'Software', color: '#1ABC9C' },
  { id: 'news', name: 'News', color: '#34495E' },
  { id: 'other', name: 'Other', color: '#95A5A6' },
];

// =============================================================================
// DEFAULT VALUES
// =============================================================================

const getDefaultValues = (accounts: Account[]): SubscriptionFormData => ({
  name: '',
  amount: 0,
  cycle: 'monthly',
  billingDay: new Date().getDate(),
  categoryId: 'entertainment',
  accountId: accounts.find((a) => a.isDefault)?.id || accounts[0]?.id || '',
  reminderDays: [3, 1],
  autoRenew: true,
  notes: '',
  websiteUrl: '',
});

// =============================================================================
// CYCLE SELECTOR
// =============================================================================

interface CycleSelectorProps {
  selected: SubscriptionCycle;
  onSelect: (cycle: SubscriptionCycle) => void;
}

const CycleSelector: React.FC<CycleSelectorProps> = ({ selected, onSelect }) => {
  const colors = useThemeColors();

  return (
    <View style={styles.cycleContainer}>
      {BILLING_CYCLES.map((cycle) => (
        <Pressable
          key={cycle.value}
          onPress={() => onSelect(cycle.value)}
          style={[
            styles.cycleButton,
            {
              backgroundColor:
                selected === cycle.value ? colors.primary : colors.backgroundSecondary,
            },
          ]}
        >
          <Text
            variant="bodySmall"
            weight={selected === cycle.value ? 'semiBold' : 'medium'}
            style={{ color: selected === cycle.value ? '#FFFFFF' : colors.text }}
          >
            {cycle.label}
          </Text>
        </Pressable>
      ))}
    </View>
  );
};

// =============================================================================
// BILLING DAY SELECTOR
// =============================================================================

interface BillingDaySelectorProps {
  value: number;
  onChange: (day: number) => void;
}

const BillingDaySelector: React.FC<BillingDaySelectorProps> = ({ value, onChange }) => {
  const colors = useThemeColors();

  // Common billing days
  const commonDays = [1, 5, 10, 15, 20, 25, 28];
  const showCustom = !commonDays.includes(value);

  return (
    <View>
      <View style={styles.billingDayContainer}>
        {commonDays.map((day) => (
          <Pressable
            key={day}
            onPress={() => onChange(day)}
            style={[
              styles.billingDayButton,
              {
                backgroundColor: value === day ? colors.primary : colors.backgroundSecondary,
              },
            ]}
          >
            <Text
              variant="bodySmall"
              weight={value === day ? 'semiBold' : 'medium'}
              style={{ color: value === day ? '#FFFFFF' : colors.text }}
            >
              {day}
            </Text>
          </Pressable>
        ))}
      </View>
      {showCustom && (
        <Text variant="caption" color="muted" style={styles.customDayText}>
          Custom day: {value}
        </Text>
      )}
    </View>
  );
};

// =============================================================================
// REMINDER SELECTOR
// =============================================================================

interface ReminderSelectorProps {
  selected: number[];
  onToggle: (days: number) => void;
}

const ReminderSelector: React.FC<ReminderSelectorProps> = ({ selected, onToggle }) => {
  const colors = useThemeColors();

  return (
    <View style={styles.reminderContainer}>
      {REMINDER_OPTIONS.map((option) => (
        <Pressable
          key={option.days}
          onPress={() => onToggle(option.days)}
          style={[
            styles.reminderChip,
            {
              backgroundColor: selected.includes(option.days)
                ? colors.primary
                : colors.backgroundSecondary,
            },
          ]}
        >
          <Text
            variant="bodySmall"
            weight={selected.includes(option.days) ? 'semiBold' : 'medium'}
            style={{
              color: selected.includes(option.days) ? '#FFFFFF' : colors.text,
            }}
          >
            {option.label}
          </Text>
        </Pressable>
      ))}
    </View>
  );
};

// =============================================================================
// COMPONENT
// =============================================================================

export const SubscriptionForm: React.FC<SubscriptionFormProps> = ({
  initialValues,
  onSubmit,
  onCancel,
  accounts,
  categories = DEFAULT_SUBSCRIPTION_CATEGORIES,
  currencySymbol = '₹',
  isLoading = false,
  submitLabel = 'Save Subscription',
  mode = 'add',
}) => {
  const colors = useThemeColors();

  // Form state
  const [formData, setFormData] = useState<SubscriptionFormData>(() => ({
    ...getDefaultValues(accounts),
    ...initialValues,
  }));

  // Validation
  const errors = useMemo(() => {
    const errs: Partial<Record<keyof SubscriptionFormData, string>> = {};
    if (!formData.name.trim()) errs.name = 'Name is required';
    if (formData.amount <= 0) errs.amount = 'Amount must be greater than 0';
    if (!formData.categoryId) errs.categoryId = 'Category is required';
    if (!formData.accountId) errs.accountId = 'Account is required';
    return errs;
  }, [formData]);

  const isValid = Object.keys(errors).length === 0;

  // Handle field changes
  const updateField = useCallback(
    <K extends keyof SubscriptionFormData>(field: K, value: SubscriptionFormData[K]) => {
      setFormData((prev) => ({ ...prev, [field]: value }));
    },
    []
  );

  // Handle reminder toggle
  const toggleReminder = useCallback((days: number) => {
    setFormData((prev) => ({
      ...prev,
      reminderDays: prev.reminderDays.includes(days)
        ? prev.reminderDays.filter((d) => d !== days)
        : [...prev.reminderDays, days].sort((a, b) => b - a),
    }));
  }, []);

  // Handle category selection
  const handleCategorySelect = useCallback((category: Category) => {
    updateField('categoryId', category.id);
  }, [updateField]);

  // Handle account selection
  const handleAccountSelect = useCallback((account: Account) => {
    updateField('accountId', account.id);
  }, [updateField]);

  // Handle submit
  const handleSubmit = useCallback(() => {
    if (isValid && !isLoading) {
      onSubmit(formData);
    }
  }, [isValid, isLoading, onSubmit, formData]);

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={styles.container}
    >
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Name */}
        <TextInput
          value={formData.name}
          onChangeText={(text) => updateField('name', text)}
          label="Subscription Name"
          placeholder="e.g., Netflix, Spotify"
          error={errors.name}
          autoCapitalize="words"
        />

        {/* Amount */}
        <TextInput
          value={formData.amount > 0 ? formData.amount.toString() : ''}
          onChangeText={(text) => {
            const num = parseFloat(text) || 0;
            updateField('amount', num);
          }}
          label="Amount"
          placeholder="0"
          keyboardType="numeric"
          leftIcon={<Text>{currencySymbol}</Text>}
          error={errors.amount}
        />

        {/* Billing Cycle */}
        <View style={styles.field}>
          <Text variant="bodySmall" weight="medium" color="muted" style={styles.label}>
            Billing Cycle
          </Text>
          <CycleSelector
            selected={formData.cycle}
            onSelect={(cycle) => updateField('cycle', cycle)}
          />
        </View>

        {/* Billing Day */}
        <View style={styles.field}>
          <Text variant="bodySmall" weight="medium" color="muted" style={styles.label}>
            Billing Day
          </Text>
          <BillingDaySelector
            value={formData.billingDay}
            onChange={(day) => updateField('billingDay', day)}
          />
        </View>

        {/* Category */}
        <CategoryPicker
          categories={categories}
          selectedId={formData.categoryId}
          onSelect={handleCategorySelect}
          label="Category"
        />

        {/* Account */}
        <AccountPicker
          accounts={accounts}
          selectedId={formData.accountId}
          onSelect={handleAccountSelect}
          currencySymbol={currencySymbol}
          label="Payment Account"
          error={errors.accountId}
        />

        {/* Reminders */}
        <View style={styles.field}>
          <Text variant="bodySmall" weight="medium" color="muted" style={styles.label}>
            Remind Me
          </Text>
          <ReminderSelector
            selected={formData.reminderDays}
            onToggle={toggleReminder}
          />
        </View>

        {/* Auto Renew Toggle */}
        <Pressable
          onPress={() => updateField('autoRenew', !formData.autoRenew)}
          style={[styles.toggleRow, { backgroundColor: colors.backgroundSecondary }]}
        >
          <View>
            <Text variant="body" weight="medium">
              Auto Renew
            </Text>
            <Text variant="caption" color="muted">
              Mark as renewed automatically
            </Text>
          </View>
          <View
            style={[
              styles.toggle,
              {
                backgroundColor: formData.autoRenew ? colors.primary : colors.border,
              },
            ]}
          >
            <View
              style={[
                styles.toggleKnob,
                { transform: [{ translateX: formData.autoRenew ? 18 : 2 }] },
              ]}
            />
          </View>
        </Pressable>

        {/* Notes */}
        <TextInput
          value={formData.notes}
          onChangeText={(text) => updateField('notes', text)}
          label="Notes"
          placeholder="Add a note (optional)"
          multiline
          numberOfLines={2}
        />

        {/* Website URL */}
        <TextInput
          value={formData.websiteUrl}
          onChangeText={(text) => updateField('websiteUrl', text)}
          label="Website URL"
          placeholder="https://..."
          keyboardType="url"
          autoCapitalize="none"
        />

        {/* Spacer */}
        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Footer */}
      <View style={[styles.footer, { backgroundColor: colors.surface, borderTopColor: colors.border }]}>
        {onCancel && (
          <Button
            variant="ghost"
            onPress={onCancel}
            style={styles.footerButton}
            disabled={isLoading}
          >
            Cancel
          </Button>
        )}
        <Button
          variant="primary"
          onPress={handleSubmit}
          style={[styles.footerButton, !onCancel && styles.fullWidthButton]}
          disabled={!isValid}
          loading={isLoading}
        >
          {submitLabel}
        </Button>
      </View>
    </KeyboardAvoidingView>
  );
};

// =============================================================================
// STYLES
// =============================================================================

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: spacing[4],
    paddingTop: spacing[4],
  },
  field: {
    marginVertical: spacing[2],
  },
  label: {
    marginBottom: spacing[2],
  },
  // Cycle selector
  cycleContainer: {
    flexDirection: 'row',
    gap: spacing[2],
  },
  cycleButton: {
    flex: 1,
    paddingVertical: spacing[2.5],
    borderRadius: borderRadius.lg,
    alignItems: 'center',
  },
  // Billing day selector
  billingDayContainer: {
    flexDirection: 'row',
    gap: spacing[2],
  },
  billingDayButton: {
    width: 40,
    height: 40,
    borderRadius: borderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  customDayText: {
    marginTop: spacing[2],
  },
  // Reminder selector
  reminderContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing[2],
  },
  reminderChip: {
    paddingHorizontal: spacing[3],
    paddingVertical: spacing[2],
    borderRadius: borderRadius.full,
  },
  // Toggle
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: spacing[4],
    borderRadius: borderRadius.lg,
    marginVertical: spacing[2],
  },
  toggle: {
    width: 44,
    height: 26,
    borderRadius: 13,
    justifyContent: 'center',
  },
  toggleKnob: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: '#FFFFFF',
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
  fullWidthButton: {
    flex: 1,
  },
});

// =============================================================================
// DEFAULT EXPORT
// =============================================================================

export default SubscriptionForm;
