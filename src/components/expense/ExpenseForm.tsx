/**
 * ExpenseForm Component
 * Form for adding/editing expenses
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
import { useThemeColors } from '../../theme';
import { spacing, borderRadius, fontSize } from '../../theme/tokens';
import { Text } from '../ui/Text';
import { Button } from '../ui/Button';
import { TextInput } from '../form/TextInput';
import { Numpad, NumpadKey } from '../form/Numpad';
import { CategoryPicker, Category, DEFAULT_EXPENSE_CATEGORIES } from './CategoryPicker';
import { PaymentMethodPicker, PaymentMethodOption, DEFAULT_PAYMENT_METHODS } from './PaymentMethodPicker';
import { AccountPicker } from './AccountPicker';
import { MerchantAutocomplete, MerchantSuggestion } from './MerchantAutocomplete';
import type { Expense, PaymentMethod, Account } from '../../types';

// =============================================================================
// TYPES
// =============================================================================

export interface ExpenseFormData {
  amount: number;
  merchant: string;
  category: string;
  date: string;
  time: string;
  accountId: string;
  paymentMethod: PaymentMethod;
  notes: string;
  tags: string[];
}

export interface ExpenseFormProps {
  /** Initial values (for editing) */
  initialValues?: Partial<ExpenseFormData>;
  /** Submit handler */
  onSubmit: (data: ExpenseFormData) => void;
  /** Cancel handler */
  onCancel?: () => void;
  /** Available accounts */
  accounts: Account[];
  /** Available categories */
  categories?: Category[];
  /** Available payment methods */
  paymentMethods?: PaymentMethodOption[];
  /** Recent merchants for autocomplete */
  recentMerchants?: MerchantSuggestion[];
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
// HELPERS
// =============================================================================

/**
 * Format amount for display
 */
function formatAmountDisplay(amount: number, symbol: string): string {
  if (amount === 0) return `${symbol}0`;

  const formatted = amount.toLocaleString('en-IN', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  });

  return `${symbol}${formatted}`;
}

/**
 * Get today's date in ISO format
 */
function getTodayDate(): string {
  return new Date().toISOString().split('T')[0];
}

/**
 * Get current time in HH:MM format
 */
function getCurrentTime(): string {
  const now = new Date();
  return `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
}

/**
 * Format date for display
 */
function formatDateDisplay(dateStr: string): string {
  const date = new Date(dateStr);
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);

  const dateOnly = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const todayOnly = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const yesterdayOnly = new Date(yesterday.getFullYear(), yesterday.getMonth(), yesterday.getDate());

  if (dateOnly.getTime() === todayOnly.getTime()) return 'Today';
  if (dateOnly.getTime() === yesterdayOnly.getTime()) return 'Yesterday';

  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

/**
 * Format time for display
 */
function formatTimeDisplay(timeStr: string): string {
  const [hours, minutes] = timeStr.split(':').map(Number);
  const ampm = hours >= 12 ? 'PM' : 'AM';
  const hour12 = hours % 12 || 12;
  return `${hour12}:${minutes.toString().padStart(2, '0')} ${ampm}`;
}

// =============================================================================
// DEFAULT VALUES
// =============================================================================

const getDefaultValues = (accounts: Account[]): ExpenseFormData => ({
  amount: 0,
  merchant: '',
  category: 'food',
  date: getTodayDate(),
  time: getCurrentTime(),
  accountId: accounts.find((a) => a.isDefault)?.id || accounts[0]?.id || '',
  paymentMethod: 'upi',
  notes: '',
  tags: [],
});

// =============================================================================
// AMOUNT DISPLAY
// =============================================================================

interface AmountDisplayProps {
  amount: number;
  currencySymbol: string;
  onPress?: () => void;
}

const AmountDisplay: React.FC<AmountDisplayProps> = ({
  amount,
  currencySymbol,
  onPress,
}) => {
  const colors = useThemeColors();

  return (
    <Pressable
      onPress={onPress}
      style={[styles.amountContainer, { backgroundColor: colors.backgroundSecondary }]}
    >
      <Text
        style={[
          styles.amountText,
          { color: amount > 0 ? colors.text : colors.textMuted },
        ]}
      >
        {formatAmountDisplay(amount, currencySymbol)}
      </Text>
      {amount === 0 && (
        <Text variant="bodySmall" color="muted" style={styles.amountHint}>
          Tap to enter amount
        </Text>
      )}
    </Pressable>
  );
};

// =============================================================================
// COMPONENT
// =============================================================================

export const ExpenseForm: React.FC<ExpenseFormProps> = ({
  initialValues,
  onSubmit,
  onCancel,
  accounts,
  categories = DEFAULT_EXPENSE_CATEGORIES,
  paymentMethods = DEFAULT_PAYMENT_METHODS,
  recentMerchants = [],
  currencySymbol = '₹',
  isLoading = false,
  submitLabel = 'Save Expense',
  mode = 'add',
}) => {
  const colors = useThemeColors();

  // Form state
  const [formData, setFormData] = useState<ExpenseFormData>(() => ({
    ...getDefaultValues(accounts),
    ...initialValues,
  }));

  // Amount input state
  const [amountString, setAmountString] = useState(
    initialValues?.amount ? initialValues.amount.toString() : ''
  );
  const [showNumpad, setShowNumpad] = useState(mode === 'add');

  // Validation
  const errors = useMemo(() => {
    const errs: Partial<Record<keyof ExpenseFormData, string>> = {};
    if (formData.amount <= 0) errs.amount = 'Amount is required';
    if (!formData.merchant.trim()) errs.merchant = 'Merchant is required';
    if (!formData.category) errs.category = 'Category is required';
    if (!formData.accountId) errs.accountId = 'Account is required';
    return errs;
  }, [formData]);

  const isValid = Object.keys(errors).length === 0;

  // Handle numpad key press
  const handleNumpadKeyPress = useCallback((key: NumpadKey) => {
    setAmountString((prev) => {
      let newStr = prev;

      if (key === 'backspace') {
        newStr = prev.slice(0, -1);
      } else if (key === 'clear') {
        newStr = '';
      } else if (key === '.') {
        if (!prev.includes('.')) {
          newStr = prev === '' ? '0.' : prev + '.';
        }
      } else {
        // Digit - check decimal places
        const decimalIndex = prev.indexOf('.');
        if (decimalIndex !== -1) {
          const decimals = prev.length - decimalIndex - 1;
          if (decimals >= 2) return prev;
        }
        // Limit to reasonable amount
        if (prev.replace('.', '').length >= 10) return prev;
        newStr = prev + key;
      }

      // Update form data
      const numValue = parseFloat(newStr || '0');
      setFormData((fd) => ({ ...fd, amount: numValue }));

      return newStr;
    });
  }, []);

  // Handle field changes
  const updateField = useCallback(
    <K extends keyof ExpenseFormData>(field: K, value: ExpenseFormData[K]) => {
      setFormData((prev) => ({ ...prev, [field]: value }));
    },
    []
  );

  // Handle merchant selection from autocomplete
  const handleMerchantSelect = useCallback((suggestion: MerchantSuggestion) => {
    setFormData((prev) => ({
      ...prev,
      merchant: suggestion.name,
      category: suggestion.categoryId || prev.category,
    }));
  }, []);

  // Handle category selection
  const handleCategorySelect = useCallback((category: Category) => {
    updateField('category', category.id);
  }, [updateField]);

  // Handle payment method selection
  const handlePaymentMethodSelect = useCallback((method: PaymentMethod) => {
    updateField('paymentMethod', method);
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
        {/* Amount Display */}
        <AmountDisplay
          amount={formData.amount}
          currencySymbol={currencySymbol}
          onPress={() => setShowNumpad(!showNumpad)}
        />

        {/* Numpad */}
        {showNumpad && (
          <View style={styles.numpadContainer}>
            <Numpad
              onKeyPress={handleNumpadKeyPress}
              allowDecimal
              maxDecimalPlaces={2}
              buttonHeight={56}
            />
          </View>
        )}

        {/* Merchant */}
        <MerchantAutocomplete
          value={formData.merchant}
          onChangeText={(text) => updateField('merchant', text)}
          onSelect={handleMerchantSelect}
          suggestions={recentMerchants}
          label="Merchant"
          placeholder="Enter merchant name"
          error={errors.merchant}
        />

        {/* Category */}
        <CategoryPicker
          categories={categories}
          selectedId={formData.category}
          onSelect={handleCategorySelect}
          label="Category"
          filterType="expense"
        />

        {/* Date & Time Row */}
        <View style={styles.row}>
          <View style={styles.halfField}>
            <Text variant="bodySmall" weight="medium" color="muted" style={styles.label}>
              Date
            </Text>
            <Pressable
              style={[
                styles.dateTimeButton,
                { backgroundColor: colors.backgroundSecondary, borderColor: colors.border },
              ]}
            >
              <Text style={styles.dateTimeIcon}>📅</Text>
              <Text variant="body">{formatDateDisplay(formData.date)}</Text>
            </Pressable>
          </View>

          <View style={styles.halfField}>
            <Text variant="bodySmall" weight="medium" color="muted" style={styles.label}>
              Time
            </Text>
            <Pressable
              style={[
                styles.dateTimeButton,
                { backgroundColor: colors.backgroundSecondary, borderColor: colors.border },
              ]}
            >
              <Text style={styles.dateTimeIcon}>🕐</Text>
              <Text variant="body">{formatTimeDisplay(formData.time)}</Text>
            </Pressable>
          </View>
        </View>

        {/* Account */}
        <AccountPicker
          accounts={accounts}
          selectedId={formData.accountId}
          onSelect={handleAccountSelect}
          currencySymbol={currencySymbol}
          label="Account"
          showBalance
          error={errors.accountId}
        />

        {/* Payment Method */}
        <PaymentMethodPicker
          selected={formData.paymentMethod}
          onSelect={handlePaymentMethodSelect}
          methods={paymentMethods}
          label="Payment Method"
        />

        {/* Notes */}
        <TextInput
          value={formData.notes}
          onChangeText={(text) => updateField('notes', text)}
          label="Notes"
          placeholder="Add a note (optional)"
          multiline
          numberOfLines={2}
        />

        {/* Spacer for bottom buttons */}
        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Submit Button */}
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
  // Amount display
  amountContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing[6],
    borderRadius: borderRadius.xl,
    marginBottom: spacing[4],
  },
  amountText: {
    fontSize: 40,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  amountHint: {
    marginTop: spacing[1],
  },
  // Numpad
  numpadContainer: {
    marginBottom: spacing[4],
  },
  // Form fields
  label: {
    marginBottom: spacing[1.5],
  },
  row: {
    flexDirection: 'row',
    gap: spacing[3],
    marginVertical: spacing[2],
  },
  halfField: {
    flex: 1,
  },
  dateTimeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing[3],
    paddingVertical: spacing[3],
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    gap: spacing[2],
  },
  dateTimeIcon: {
    fontSize: 16,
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

export default ExpenseForm;
