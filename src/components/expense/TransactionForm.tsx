/**
 * TransactionForm Component
 * Unified form for adding/editing both expenses (debit) and income (credit)
 */

import React, { useState, useCallback, useMemo } from 'react';
import {
  View,
  ScrollView,
  Pressable,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  Modal,
  FlatList,
} from 'react-native';
import {
  IconChevronDown,
  IconCheck,
  IconReceipt,
  IconRepeat,
} from '@tabler/icons-react-native';
import { useThemeColors } from '../../theme';
import { spacing, borderRadius } from '../../theme/tokens';
import { Text } from '../ui/Text';
import { TextInput } from '../form/TextInput';
import { Numpad, NumpadKey } from '../form/Numpad';
import { DatePicker } from '../form/DatePicker';
import { TimePicker } from '../form/TimePicker';
import { TransactionTypeToggle, TransactionType } from '../form/TransactionTypeToggle';
import { PaymentSourcePicker } from './PaymentSourcePicker';
import { Category, DEFAULT_EXPENSE_CATEGORIES, DEFAULT_INCOME_CATEGORIES } from './CategoryPicker';
import { CategoryIcon } from '../../utils/categoryIcons';
import type { PaymentMethod, Account } from '../../types';

// =============================================================================
// TYPES
// =============================================================================

export type EntryType = 'expense' | 'subscription';

interface EntryTypeOption {
  value: EntryType;
  label: string;
  icon: React.ComponentType<{ size?: number; color?: string; strokeWidth?: number }>;
}

const ENTRY_TYPES: EntryTypeOption[] = [
  { value: 'expense', label: 'Expense', icon: IconReceipt },
  { value: 'subscription', label: 'Subscription', icon: IconRepeat },
];

export interface TransactionFormData {
  transactionType: TransactionType;
  amount: number;
  paymentMethod: PaymentMethod;
  accountId: string;
  category: string;
  counterparty: string;
  notes: string;
  date: string;
  time: string;
}

export interface TransactionFormProps {
  /** Initial values (for editing) */
  initialValues?: Partial<TransactionFormData>;
  /** Submit handler */
  onSubmit: (data: TransactionFormData) => void;
  /** Cancel handler */
  onCancel?: () => void;
  /** Available accounts */
  accounts: Account[];
  /** Expense categories */
  expenseCategories?: Category[];
  /** Income categories */
  incomeCategories?: Category[];
  /** Callback to add new account */
  onAddNewAccount?: () => void;
  /** Callback when entry type changes (for navigation to subscription screen etc.) */
  onEntryTypeChange?: (entryType: EntryType) => void;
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

function formatAmountDisplay(amount: number, symbol: string): string {
  if (amount === 0) return `${symbol}0`;
  const formatted = amount.toLocaleString('en-IN', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  });
  return `${symbol}${formatted}`;
}

function getTodayDate(): string {
  return new Date().toISOString().split('T')[0];
}

function getCurrentTime(): string {
  const now = new Date();
  return `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
}


// =============================================================================
// DEFAULT VALUES
// =============================================================================

const getDefaultValues = (accounts: Account[]): TransactionFormData => ({
  transactionType: 'debit',
  amount: 0,
  paymentMethod: 'upi',
  accountId: accounts.find((a) => a.isActive)?.id || accounts[0]?.id || '',
  category: 'food',
  counterparty: '',
  notes: '',
  date: getTodayDate(),
  time: getCurrentTime(),
});

// =============================================================================
// AMOUNT DISPLAY
// =============================================================================

interface AmountDisplayProps {
  amount: number;
  currencySymbol: string;
  transactionType: TransactionType;
  onPress?: () => void;
}

const AmountDisplay: React.FC<AmountDisplayProps> = ({
  amount,
  currencySymbol,
  transactionType,
  onPress,
}) => {
  const colors = useThemeColors();
  const amountColor = transactionType === 'debit' ? colors.expense : colors.income;

  return (
    <Pressable onPress={onPress} style={styles.amountContainer}>
      <Text
        style={StyleSheet.flatten([
          styles.amountText,
          { color: amount > 0 ? amountColor : colors.textMuted },
        ])}
      >
        {formatAmountDisplay(amount, currencySymbol)}
      </Text>
      {amount === 0 && (
        <Text variant="caption" color="muted" style={styles.amountHint}>
          Tap to enter amount
        </Text>
      )}
    </Pressable>
  );
};

// =============================================================================
// COMPONENT
// =============================================================================

export const TransactionForm: React.FC<TransactionFormProps> = ({
  initialValues,
  onSubmit,
  onCancel,
  accounts,
  expenseCategories = DEFAULT_EXPENSE_CATEGORIES,
  incomeCategories = DEFAULT_INCOME_CATEGORIES,
  onAddNewAccount,
  onEntryTypeChange,
  currencySymbol = '\u20B9',
  isLoading = false,
  submitLabel,
  mode = 'add',
}) => {
  const colors = useThemeColors();

  // Form state
  const [formData, setFormData] = useState<TransactionFormData>(() => ({
    ...getDefaultValues(accounts),
    ...initialValues,
  }));

  // UI state
  const [entryType, setEntryType] = useState<EntryType>('expense');
  const [showEntryTypeModal, setShowEntryTypeModal] = useState(false);
  const [amountString, setAmountString] = useState(
    initialValues?.amount ? initialValues.amount.toString() : ''
  );
  const [showNumpad, setShowNumpad] = useState(mode === 'add');
  const [showCategoryModal, setShowCategoryModal] = useState(false);

  // Current entry type option
  const currentEntryType = useMemo(
    () => ENTRY_TYPES.find((t) => t.value === entryType) || ENTRY_TYPES[0],
    [entryType]
  );

  // Get current categories based on transaction type
  const currentCategories = useMemo(() => {
    return formData.transactionType === 'debit' ? expenseCategories : incomeCategories;
  }, [formData.transactionType, expenseCategories, incomeCategories]);

  // Get selected category
  const selectedCategory = useMemo(() => {
    return currentCategories.find(c => c.id === formData.category);
  }, [currentCategories, formData.category]);


  // Validation
  const errors = useMemo(() => {
    const errs: Partial<Record<keyof TransactionFormData, string>> = {};
    if (formData.amount <= 0) errs.amount = 'Amount is required';
    if (!formData.category) errs.category = 'Category is required';
    if (!formData.accountId) errs.accountId = 'Account is required';
    return errs;
  }, [formData]);

  const isValid = Object.keys(errors).length === 0;

  // Dynamic submit label
  const buttonLabel = submitLabel || 'Save';

  // Handle transaction type change
  const handleTypeChange = useCallback((type: TransactionType) => {
    setFormData((prev) => ({
      ...prev,
      transactionType: type,
      category: type === 'debit' ? 'food' : 'salary',
    }));
  }, []);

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
        const decimalIndex = prev.indexOf('.');
        if (decimalIndex !== -1) {
          const decimals = prev.length - decimalIndex - 1;
          if (decimals >= 2) return prev;
        }
        if (prev.replace('.', '').length >= 10) return prev;
        newStr = prev + key;
      }

      const numValue = parseFloat(newStr || '0');
      setFormData((fd) => ({ ...fd, amount: numValue }));

      return newStr;
    });
  }, []);

  // Handle field changes
  const updateField = useCallback(
    <K extends keyof TransactionFormData>(field: K, value: TransactionFormData[K]) => {
      setFormData((prev) => ({ ...prev, [field]: value }));
    },
    []
  );

  // Handle submit
  const handleSubmit = useCallback(() => {
    console.log('[TransactionForm] handleSubmit called, isValid:', isValid, 'isLoading:', isLoading);
    console.log('[TransactionForm] formData:', formData);
    if (isValid && !isLoading) {
      onSubmit(formData);
    }
  }, [isValid, isLoading, onSubmit, formData]);

  // Counterparty label based on transaction type
  const counterpartyLabel = formData.transactionType === 'debit' ? 'Paid to' : 'Received from';
  const counterpartyPlaceholder = formData.transactionType === 'debit'
    ? 'Enter merchant or person (optional)'
    : 'Enter source (optional)';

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
        {/* Entry Type Selector */}
        <Pressable
          style={[
            styles.entryTypeSelector,
            { backgroundColor: colors.backgroundSecondary, borderColor: colors.border },
          ]}
          onPress={() => setShowEntryTypeModal(true)}
        >
          <View style={styles.entryTypeSelectorContent}>
            <currentEntryType.icon size={20} color={colors.primary} strokeWidth={2} />
            <Text variant="body" weight="semiBold" style={{ color: colors.text }}>
              {currentEntryType.label}
            </Text>
          </View>
          <IconChevronDown size={20} color={colors.textMuted} strokeWidth={1.5} />
        </Pressable>

        {/* Transaction Type Toggle */}
        <View style={styles.toggleContainer}>
          <TransactionTypeToggle
            type={formData.transactionType}
            onTypeChange={handleTypeChange}
          />
        </View>

        {/* Amount Display */}
        <AmountDisplay
          amount={formData.amount}
          currencySymbol={currencySymbol}
          transactionType={formData.transactionType}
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

        {/* Payment Source (Method + Account) */}
        <PaymentSourcePicker
          paymentMethod={formData.paymentMethod}
          accountId={formData.accountId}
          accounts={accounts}
          onPaymentMethodChange={(method) => updateField('paymentMethod', method)}
          onAccountChange={(id) => updateField('accountId', id)}
          onAddNewAccount={onAddNewAccount}
        />

        {/* Category Dropdown */}
        <View style={styles.fieldContainer}>
          <Text variant="caption" color="muted" style={styles.label}>
            Category
          </Text>
          <Pressable
            style={[
              styles.dropdown,
              { backgroundColor: colors.backgroundSecondary, borderColor: colors.border },
            ]}
            onPress={() => setShowCategoryModal(true)}
          >
            {selectedCategory ? (
              <View style={styles.dropdownContent}>
                <CategoryIcon
                  categoryId={selectedCategory.id}
                  size={20}
                  color={selectedCategory.color || colors.primary}
                />
                <Text variant="body" style={styles.dropdownText}>
                  {selectedCategory.name}
                </Text>
              </View>
            ) : (
              <Text variant="body" color="muted">
                Select category
              </Text>
            )}
            <IconChevronDown size={20} color={colors.textMuted} />
          </Pressable>
        </View>

        {/* Counterparty (Paid to / Received from) */}
        <TextInput
          value={formData.counterparty}
          onChangeText={(text) => updateField('counterparty', text)}
          label={counterpartyLabel}
          placeholder={counterpartyPlaceholder}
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

        {/* Date & Time Row */}
        <View style={styles.row}>
          <View style={styles.halfField}>
            <DatePicker
              label="Date"
              value={formData.date ? new Date(formData.date) : null}
              onChange={(date) => {
                if (date) {
                  updateField('date', date.toISOString().split('T')[0]);
                }
              }}
              format="DD MMM YYYY"
              showQuickSelects
            />
          </View>

          <View style={styles.halfField}>
            <TimePicker
              label="Time"
              value={(() => {
                if (!formData.time) return null;
                const [hours, minutes] = formData.time.split(':').map(Number);
                const d = new Date();
                d.setHours(hours, minutes, 0, 0);
                return d;
              })()}
              onChange={(date) => {
                if (date) {
                  const hours = String(date.getHours()).padStart(2, '0');
                  const minutes = String(date.getMinutes()).padStart(2, '0');
                  updateField('time', `${hours}:${minutes}`);
                }
              }}
              format="12h"
              minuteInterval={5}
            />
          </View>
        </View>

        {/* Bottom spacing for floating buttons */}
        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Floating Action Buttons */}
      <View style={styles.floatingButtons}>
        {onCancel && (
          <Pressable
            onPress={onCancel}
            disabled={isLoading}
            android_ripple={{ color: 'rgba(0,0,0,0.1)' }}
            style={{
              paddingHorizontal: spacing[5],
              paddingVertical: spacing[3],
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: 999,
              backgroundColor: colors.card,
              elevation: 6,
            }}
          >
            <Text variant="body" weight="semiBold" color="muted">Cancel</Text>
          </Pressable>
        )}
        <Pressable
          onPress={handleSubmit}
          disabled={!isValid || isLoading}
          android_ripple={{ color: 'rgba(255,255,255,0.2)' }}
          style={{
            paddingHorizontal: spacing[6],
            paddingVertical: spacing[3],
            alignItems: 'center',
            justifyContent: 'center',
            borderRadius: 999,
            backgroundColor: colors.primary,
            opacity: (!isValid || isLoading) ? 0.5 : 1,
            elevation: 8,
          }}
        >
          <Text variant="body" weight="semiBold" style={{ color: '#FFFFFF' }}>
            {buttonLabel}
          </Text>
        </Pressable>
      </View>

      {/* Entry Type Modal */}
      <Modal
        visible={showEntryTypeModal}
        animationType="slide"
        transparent
        onRequestClose={() => setShowEntryTypeModal(false)}
      >
        <Pressable
          style={styles.modalOverlay}
          onPress={() => setShowEntryTypeModal(false)}
        >
          <View style={[styles.modalContent, { backgroundColor: colors.card }]}>
            <View style={styles.modalHeader}>
              <Text variant="h4" weight="semiBold">
                What are you adding?
              </Text>
            </View>
            {ENTRY_TYPES.map((type) => {
              const isSelected = type.value === entryType;
              const Icon = type.icon;
              return (
                <Pressable
                  key={type.value}
                  style={[
                    styles.modalItem,
                    isSelected && { backgroundColor: colors.primaryMuted },
                  ]}
                  onPress={() => {
                    setShowEntryTypeModal(false);
                    if (type.value !== entryType) {
                      if (onEntryTypeChange) {
                        onEntryTypeChange(type.value);
                      } else {
                        setEntryType(type.value);
                      }
                    }
                  }}
                >
                  <Icon
                    size={24}
                    color={isSelected ? colors.primary : colors.textMuted}
                    strokeWidth={isSelected ? 2 : 1.5}
                  />
                  <Text
                    variant="body"
                    weight={isSelected ? 'semiBold' : 'regular'}
                    style={styles.modalItemText}
                  >
                    {type.label}
                  </Text>
                  {isSelected && (
                    <IconCheck size={20} color={colors.primary} strokeWidth={2} />
                  )}
                </Pressable>
              );
            })}
          </View>
        </Pressable>
      </Modal>

      {/* Category Modal */}
      <Modal
        visible={showCategoryModal}
        animationType="slide"
        transparent
        onRequestClose={() => setShowCategoryModal(false)}
      >
        <Pressable
          style={styles.modalOverlay}
          onPress={() => setShowCategoryModal(false)}
        >
          <View style={[styles.modalContent, { backgroundColor: colors.card }]}>
            <View style={styles.modalHeader}>
              <Text variant="h4" weight="semiBold">
                Select Category
              </Text>
            </View>
            <FlatList
              data={currentCategories}
              keyExtractor={(item) => item.id}
              renderItem={({ item }) => {
                const isSelected = item.id === formData.category;
                return (
                  <Pressable
                    style={[
                      styles.modalItem,
                      isSelected && { backgroundColor: colors.primaryMuted },
                    ]}
                    onPress={() => {
                      updateField('category', item.id);
                      setShowCategoryModal(false);
                    }}
                  >
                    <CategoryIcon
                      categoryId={item.id}
                      size={24}
                      color={item.color || colors.primary}
                    />
                    <Text
                      variant="body"
                      weight={isSelected ? 'semiBold' : 'regular'}
                      style={styles.modalItemText}
                    >
                      {item.name}
                    </Text>
                    {isSelected && (
                      <IconCheck size={20} color={colors.primary} />
                    )}
                  </Pressable>
                );
              }}
            />
          </View>
        </Pressable>
      </Modal>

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
  entryTypeSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: spacing[3],
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    marginBottom: spacing[4],
  },
  entryTypeSelectorContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[2.5],
  },
  toggleContainer: {
    marginBottom: spacing[4],
  },
  amountContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 100,
    paddingVertical: spacing[5],
    paddingHorizontal: spacing[4],
    borderRadius: borderRadius.xl,
    marginBottom: spacing[4],
  },
  amountText: {
    fontSize: 36,
    fontWeight: '600',
    lineHeight: 48,
    fontVariant: ['tabular-nums'],
  },
  amountHint: {
    marginTop: spacing[1],
  },
  numpadContainer: {
    marginBottom: spacing[4],
  },
  fieldContainer: {
    marginBottom: spacing[3],
  },
  label: {
    marginBottom: spacing[1.5],
    paddingHorizontal: spacing[1],
  },
  dropdown: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: spacing[3],
    borderRadius: borderRadius.lg,
    borderWidth: 1,
  },
  dropdownContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[2],
  },
  dropdownText: {
    marginLeft: spacing[1],
  },
  row: {
    flexDirection: 'row',
    gap: spacing[3],
    marginVertical: spacing[2],
  },
  halfField: {
    flex: 1,
  },
  floatingButtons: {
    position: 'absolute',
    bottom: spacing[8],
    right: spacing[4],
    flexDirection: 'row',
    gap: spacing[3],
  },
  cancelButton: {
    paddingHorizontal: spacing[5],
    paddingVertical: spacing[3],
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: borderRadius.full,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 6,
  },
  saveButton: {
    paddingHorizontal: spacing[6],
    paddingVertical: spacing[3],
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: borderRadius.full,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 8,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    borderTopLeftRadius: borderRadius['2xl'],
    borderTopRightRadius: borderRadius['2xl'],
    maxHeight: '70%',
    paddingBottom: spacing[8],
  },
  modalHeader: {
    padding: spacing[4],
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: 'rgba(0,0,0,0.1)',
  },
  modalItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing[4],
    gap: spacing[3],
  },
  modalItemText: {
    flex: 1,
  },
});

export default TransactionForm;
