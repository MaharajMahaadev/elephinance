/**
 * PaymentSourcePicker Component
 * Two-level picker: Payment Method → Filtered Account
 */

import React, { useMemo, useState, useCallback } from 'react';
import {
  View,
  Pressable,
  StyleSheet,
  Modal,
  FlatList,
  ScrollView,
} from 'react-native';
import {
  IconCash,
  IconCreditCard,
  IconDeviceMobile,
  IconBuildingBank,
  IconWallet,
  IconChevronDown,
  IconPlus,
  IconCheck,
} from '@tabler/icons-react-native';
import { useThemeColors } from '../../theme';
import { spacing, borderRadius } from '../../theme/tokens';
import { Text } from '../ui/Text';
import type { PaymentMethod, Account, AccountType } from '../../types';

// =============================================================================
// TYPES
// =============================================================================

export interface PaymentSourcePickerProps {
  /** Selected payment method */
  paymentMethod: PaymentMethod;
  /** Selected account ID */
  accountId: string | null;
  /** Available accounts */
  accounts: Account[];
  /** Callback when payment method changes */
  onPaymentMethodChange: (method: PaymentMethod) => void;
  /** Callback when account changes */
  onAccountChange: (accountId: string) => void;
  /** Callback to add new account */
  onAddNewAccount?: () => void;
  /** Whether picker is disabled */
  disabled?: boolean;
}

// =============================================================================
// CONSTANTS
// =============================================================================

interface PaymentMethodOption {
  value: PaymentMethod;
  label: string;
  icon: React.ComponentType<{ size?: number; color?: string; strokeWidth?: number }>;
  accountTypes: AccountType[];
}

const PAYMENT_METHODS: PaymentMethodOption[] = [
  { value: 'cash', label: 'Cash', icon: IconCash, accountTypes: ['cash'] },
  { value: 'upi', label: 'UPI', icon: IconDeviceMobile, accountTypes: ['savings', 'current'] },
  { value: 'card', label: 'Card', icon: IconCreditCard, accountTypes: ['credit_card', 'savings', 'current'] },
  { value: 'bank_transfer', label: 'Bank', icon: IconBuildingBank, accountTypes: ['savings', 'current'] },
  { value: 'wallet', label: 'Wallet', icon: IconWallet, accountTypes: ['wallet'] },
];

const ACCOUNT_TYPE_EMOJI: Record<AccountType, string> = {
  savings: '\u{1F3E6}',     // Bank
  current: '\u{1F3E2}',     // Office building
  cash: '\u{1F4B5}',        // Dollar bill
  credit_card: '\u{1F4B3}', // Credit card
  wallet: '\u{1F4F1}',      // Mobile phone
  loan: '\u{1F4B8}',        // Money with wings
};

// =============================================================================
// COMPONENT
// =============================================================================

export const PaymentSourcePicker: React.FC<PaymentSourcePickerProps> = ({
  paymentMethod,
  accountId,
  accounts,
  onPaymentMethodChange,
  onAccountChange,
  onAddNewAccount,
  disabled = false,
}) => {
  const colors = useThemeColors();
  const [showAccountModal, setShowAccountModal] = useState(false);

  // Get current payment method option
  const currentMethod = useMemo(
    () => PAYMENT_METHODS.find((m) => m.value === paymentMethod) || PAYMENT_METHODS[0],
    [paymentMethod]
  );

  // Filter accounts by payment method
  const filteredAccounts = useMemo(() => {
    return accounts.filter(
      (acc) => currentMethod.accountTypes.includes(acc.type) && acc.isActive
    );
  }, [accounts, currentMethod]);

  // Get selected account
  const selectedAccount = useMemo(
    () => accounts.find((acc) => acc.id === accountId),
    [accounts, accountId]
  );

  // Auto-select first account when payment method changes
  React.useEffect(() => {
    if (filteredAccounts.length > 0 && !filteredAccounts.find((a) => a.id === accountId)) {
      onAccountChange(filteredAccounts[0].id);
    }
  }, [filteredAccounts, accountId, onAccountChange]);

  const handlePaymentMethodPress = useCallback(
    (method: PaymentMethod) => {
      if (!disabled) {
        onPaymentMethodChange(method);
      }
    },
    [disabled, onPaymentMethodChange]
  );

  const handleAccountSelect = useCallback(
    (accId: string) => {
      onAccountChange(accId);
      setShowAccountModal(false);
    },
    [onAccountChange]
  );

  const formatBalance = (balance: number): string => {
    const abs = Math.abs(balance);
    if (abs >= 10000000) return `${(balance / 10000000).toFixed(1)}Cr`;
    if (abs >= 100000) return `${(balance / 100000).toFixed(1)}L`;
    if (abs >= 1000) return `${(balance / 1000).toFixed(1)}K`;
    return balance.toLocaleString('en-IN');
  };

  return (
    <View style={styles.container}>
      {/* Payment Method Selection */}
      <Text variant="caption" color="muted" style={styles.label}>
        Payment Method
      </Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.methodsContainer}
      >
        {PAYMENT_METHODS.map((method) => {
          const isSelected = paymentMethod === method.value;
          const Icon = method.icon;
          return (
            <Pressable
              key={method.value}
              style={[
                styles.methodChip,
                { backgroundColor: colors.backgroundSecondary },
                disabled && styles.disabled,
              ]}
              onPress={() => handlePaymentMethodPress(method.value)}
              disabled={disabled}
            >
              <Icon
                size={18}
                color={isSelected ? colors.primary : colors.textMuted}
                strokeWidth={isSelected ? 2 : 1.5}
              />
              <Text
                variant="bodySmall"
                weight={isSelected ? 'semiBold' : 'regular'}
                style={{ color: isSelected ? colors.primary : colors.text, marginLeft: 6 }}
              >
                {method.label}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      {/* Account Selection */}
      <Text variant="caption" color="muted" style={StyleSheet.flatten([styles.label, { marginTop: spacing[4] }])}>
        Account
      </Text>
      <Pressable
        style={[
          styles.accountSelector,
          { backgroundColor: colors.backgroundSecondary, borderColor: colors.border },
          disabled && styles.disabled,
        ]}
        onPress={() => !disabled && setShowAccountModal(true)}
        disabled={disabled}
      >
        {selectedAccount ? (
          <View style={styles.selectedAccount}>
            <Text style={styles.accountEmoji}>
              {ACCOUNT_TYPE_EMOJI[selectedAccount.type]}
            </Text>
            <View style={styles.accountInfo}>
              <Text variant="body" weight="medium">
                {selectedAccount.name}
              </Text>
              {selectedAccount.last4Digits && (
                <Text variant="caption" color="muted">
                  ••••{selectedAccount.last4Digits}
                </Text>
              )}
            </View>
            <Text variant="bodySmall" color="muted">
              {'\u20B9'}{formatBalance(selectedAccount.balance)}
            </Text>
          </View>
        ) : (
          <Text variant="body" color="muted">
            Select account
          </Text>
        )}
        <IconChevronDown size={20} color={colors.textMuted} strokeWidth={1.5} />
      </Pressable>

      {/* Account Selection Modal */}
      <Modal
        visible={showAccountModal}
        animationType="slide"
        transparent
        onRequestClose={() => setShowAccountModal(false)}
      >
        <Pressable
          style={styles.modalOverlay}
          onPress={() => setShowAccountModal(false)}
        >
          <View
            style={[styles.modalContent, { backgroundColor: colors.card }]}
          >
            <View style={styles.modalHeader}>
              <Text variant="h4" weight="semiBold">
                Select Account
              </Text>
              <Text variant="caption" color="muted">
                {currentMethod.label} accounts
              </Text>
            </View>

            <FlatList
              data={filteredAccounts}
              keyExtractor={(item) => item.id}
              renderItem={({ item }) => {
                const isSelected = item.id === accountId;
                return (
                  <Pressable
                    style={[
                      styles.accountItem,
                      { backgroundColor: isSelected ? colors.primaryMuted : 'transparent' },
                    ]}
                    onPress={() => handleAccountSelect(item.id)}
                  >
                    <Text style={styles.accountEmoji}>
                      {ACCOUNT_TYPE_EMOJI[item.type]}
                    </Text>
                    <View style={styles.accountItemInfo}>
                      <Text variant="body" weight={isSelected ? 'semiBold' : 'regular'}>
                        {item.name}
                      </Text>
                      <Text variant="caption" color="muted">
                        {item.bankName || item.type}
                        {item.last4Digits && ` • ••••${item.last4Digits}`}
                      </Text>
                    </View>
                    <Text variant="body" color="muted">
                      {'\u20B9'}{formatBalance(item.balance)}
                    </Text>
                    {isSelected && (
                      <IconCheck size={20} color={colors.primary} strokeWidth={2} />
                    )}
                  </Pressable>
                );
              }}
              ListEmptyComponent={
                <View style={styles.emptyState}>
                  <Text variant="body" color="muted" style={{ textAlign: 'center' }}>
                    No {currentMethod.label.toLowerCase()} accounts found
                  </Text>
                </View>
              }
              ListFooterComponent={
                onAddNewAccount ? (
                  <Pressable
                    style={[styles.addNewButton, { borderColor: colors.border }]}
                    onPress={() => {
                      setShowAccountModal(false);
                      onAddNewAccount();
                    }}
                  >
                    <IconPlus size={20} color={colors.primary} strokeWidth={2} />
                    <Text variant="body" weight="medium" style={{ color: colors.primary, marginLeft: 8 }}>
                      Add New Account
                    </Text>
                  </Pressable>
                ) : null
              }
            />
          </View>
        </Pressable>
      </Modal>
    </View>
  );
};

// =============================================================================
// STYLES
// =============================================================================

const styles = StyleSheet.create({
  container: {
    marginBottom: spacing[4],
  },
  label: {
    marginBottom: spacing[2],
    paddingHorizontal: spacing[1],
  },
  methodsContainer: {
    flexDirection: 'row',
    gap: spacing[2],
    paddingVertical: spacing[1],
  },
  methodChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing[2],
    paddingHorizontal: spacing[3],
    borderRadius: borderRadius.lg,
  },
  accountSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: spacing[3],
    borderRadius: borderRadius.lg,
    borderWidth: 1,
  },
  selectedAccount: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  accountEmoji: {
    fontSize: 24,
    marginRight: spacing[3],
  },
  accountInfo: {
    flex: 1,
  },
  disabled: {
    opacity: 0.5,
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
  accountItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing[4],
    gap: spacing[3],
  },
  accountItemInfo: {
    flex: 1,
  },
  emptyState: {
    padding: spacing[8],
  },
  addNewButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing[4],
    margin: spacing[4],
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    borderStyle: 'dashed',
  },
});

export default PaymentSourcePicker;
