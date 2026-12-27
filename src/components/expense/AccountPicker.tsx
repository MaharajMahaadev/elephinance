/**
 * AccountPicker Component
 * Account selection dropdown/bottom sheet
 */

import React, { useState, useCallback } from 'react';
import {
  View,
  Pressable,
  StyleSheet,
  Modal,
  FlatList,
  ListRenderItem,
} from 'react-native';
import { useThemeColors } from '../../theme';
import { spacing, borderRadius } from '../../theme/tokens';
import { Text } from '../ui/Text';
import { Card } from '../ui/Card';
import { Divider } from '../ui/Divider';
import type { Account, AccountType } from '../../types';

// =============================================================================
// TYPES
// =============================================================================

export interface AccountPickerProps {
  /** Available accounts */
  accounts: Account[];
  /** Selected account ID */
  selectedId?: string | null;
  /** Selection callback */
  onSelect: (account: Account) => void;
  /** Currency symbol */
  currencySymbol?: string;
  /** Placeholder text */
  placeholder?: string;
  /** Label above picker */
  label?: string;
  /** Show account balances */
  showBalance?: boolean;
  /** Disabled state */
  disabled?: boolean;
  /** Error message */
  error?: string;
  /** Filter by account type */
  filterType?: AccountType[];
}

// =============================================================================
// HELPERS
// =============================================================================

/**
 * Get account type icon
 */
function getAccountTypeIcon(type: AccountType): string {
  const icons: Record<AccountType, string> = {
    savings: '🏦',
    current: '🏛️',
    cash: '💵',
    credit_card: '💳',
    wallet: '📱',
    loan: '📋',
  };
  return icons[type] || '💰';
}

/**
 * Get account type label
 */
function getAccountTypeLabel(type: AccountType): string {
  const labels: Record<AccountType, string> = {
    savings: 'Savings',
    current: 'Current',
    cash: 'Cash',
    credit_card: 'Credit Card',
    wallet: 'Wallet',
    loan: 'Loan',
  };
  return labels[type] || type;
}

/**
 * Format balance
 */
function formatBalance(balance: number, symbol: string): string {
  const isNegative = balance < 0;
  const absBalance = Math.abs(balance);

  let formatted: string;
  if (absBalance >= 10000000) {
    formatted = `${(absBalance / 10000000).toFixed(2)}Cr`;
  } else if (absBalance >= 100000) {
    formatted = `${(absBalance / 100000).toFixed(2)}L`;
  } else {
    formatted = absBalance.toLocaleString('en-IN', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    });
  }

  return `${isNegative ? '-' : ''}${symbol}${formatted}`;
}

/**
 * Group accounts by type
 */
function groupAccountsByType(accounts: Account[]): Map<AccountType, Account[]> {
  const groups = new Map<AccountType, Account[]>();
  const typeOrder: AccountType[] = ['cash', 'savings', 'current', 'wallet', 'credit_card', 'loan'];

  typeOrder.forEach((type) => {
    const typeAccounts = accounts.filter((acc) => acc.type === type && acc.isActive);
    if (typeAccounts.length > 0) {
      groups.set(type, typeAccounts);
    }
  });

  return groups;
}

// =============================================================================
// ACCOUNT ITEM
// =============================================================================

interface AccountItemProps {
  account: Account;
  selected: boolean;
  onPress: () => void;
  currencySymbol: string;
  showBalance: boolean;
}

const AccountItem: React.FC<AccountItemProps> = ({
  account,
  selected,
  onPress,
  currencySymbol,
  showBalance,
}) => {
  const colors = useThemeColors();
  const icon = getAccountTypeIcon(account.type);
  const balanceColor = account.balance < 0 ? colors.error : colors.textSecondary;

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.accountItem,
        selected && { backgroundColor: colors.primaryLight },
        pressed && { opacity: 0.7 },
      ]}
    >
      <View
        style={[
          styles.accountIcon,
          { backgroundColor: account.color || colors.backgroundSecondary },
        ]}
      >
        <Text style={styles.accountIconText}>{icon}</Text>
      </View>

      <View style={styles.accountDetails}>
        <Text variant="body" weight={selected ? 'semiBold' : 'medium'} numberOfLines={1}>
          {account.name}
        </Text>
        {account.last4Digits && (
          <Text variant="caption" color="muted">
            ••••{account.last4Digits}
          </Text>
        )}
      </View>

      {showBalance && (
        <Text variant="bodySmall" style={{ color: balanceColor }}>
          {formatBalance(account.balance, currencySymbol)}
        </Text>
      )}

      {selected && (
        <Text style={styles.checkmark}>✓</Text>
      )}
    </Pressable>
  );
};

// =============================================================================
// COMPONENT
// =============================================================================

export const AccountPicker: React.FC<AccountPickerProps> = ({
  accounts,
  selectedId,
  onSelect,
  currencySymbol = '₹',
  placeholder = 'Select Account',
  label,
  showBalance = true,
  disabled = false,
  error,
  filterType,
}) => {
  const colors = useThemeColors();
  const [modalVisible, setModalVisible] = useState(false);

  // Filter accounts
  const filteredAccounts = filterType
    ? accounts.filter((acc) => filterType.includes(acc.type) && acc.isActive)
    : accounts.filter((acc) => acc.isActive);

  // Selected account
  const selectedAccount = selectedId
    ? accounts.find((acc) => acc.id === selectedId)
    : null;

  // Group accounts
  const groupedAccounts = groupAccountsByType(filteredAccounts);

  const openModal = useCallback(() => {
    if (!disabled) {
      setModalVisible(true);
    }
  }, [disabled]);

  const closeModal = useCallback(() => {
    setModalVisible(false);
  }, []);

  const handleSelect = useCallback(
    (account: Account) => {
      onSelect(account);
      closeModal();
    },
    [onSelect, closeModal]
  );

  // Render section
  const renderSection = (type: AccountType, sectionAccounts: Account[]) => (
    <View key={type} style={styles.section}>
      <Text variant="caption" weight="semiBold" color="muted" style={styles.sectionHeader}>
        {getAccountTypeLabel(type).toUpperCase()}
      </Text>
      {sectionAccounts.map((account) => (
        <AccountItem
          key={account.id}
          account={account}
          selected={selectedId === account.id}
          onPress={() => handleSelect(account)}
          currencySymbol={currencySymbol}
          showBalance={showBalance}
        />
      ))}
    </View>
  );

  return (
    <View style={styles.container}>
      {label && (
        <Text variant="bodySmall" weight="medium" color="muted" style={styles.label}>
          {label}
        </Text>
      )}

      {/* Trigger Button */}
      <Pressable
        onPress={openModal}
        disabled={disabled}
        style={({ pressed }) => [
          styles.trigger,
          {
            backgroundColor: colors.backgroundSecondary,
            borderColor: error ? colors.error : colors.border,
          },
          disabled && styles.disabled,
          pressed && { opacity: 0.7 },
        ]}
      >
        {selectedAccount ? (
          <>
            <View
              style={[
                styles.triggerIcon,
                { backgroundColor: selectedAccount.color || colors.background },
              ]}
            >
              <Text style={styles.triggerIconText}>
                {getAccountTypeIcon(selectedAccount.type)}
              </Text>
            </View>
            <View style={styles.triggerDetails}>
              <Text variant="body" weight="medium" numberOfLines={1}>
                {selectedAccount.name}
              </Text>
              {selectedAccount.last4Digits && (
                <Text variant="caption" color="muted">
                  ••••{selectedAccount.last4Digits}
                </Text>
              )}
            </View>
          </>
        ) : (
          <Text variant="body" color="muted">
            {placeholder}
          </Text>
        )}
        <Text style={{ color: colors.textMuted, fontSize: 12 }}>▼</Text>
      </Pressable>

      {error && (
        <Text variant="caption" color="error" style={styles.error}>
          {error}
        </Text>
      )}

      {/* Selection Modal */}
      <Modal
        visible={modalVisible}
        transparent
        animationType="slide"
        onRequestClose={closeModal}
      >
        <Pressable style={styles.modalBackdrop} onPress={closeModal}>
          <Pressable style={[styles.modalContent, { backgroundColor: colors.surface }]}>
            {/* Header */}
            <View style={styles.modalHeader}>
              <Text variant="h4" weight="semiBold">
                Select Account
              </Text>
              <Pressable onPress={closeModal} style={styles.closeButton}>
                <Text style={{ fontSize: 20, color: colors.textMuted }}>✕</Text>
              </Pressable>
            </View>

            <Divider spacing={0} />

            {/* Account List */}
            {filteredAccounts.length === 0 ? (
              <View style={styles.emptyState}>
                <Text variant="body" color="muted" align="center">
                  No accounts available
                </Text>
              </View>
            ) : (
              <FlatList
                data={Array.from(groupedAccounts.entries())}
                keyExtractor={([type]) => type}
                renderItem={({ item: [type, sectionAccounts] }) =>
                  renderSection(type, sectionAccounts)
                }
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.listContent}
              />
            )}
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
};

// =============================================================================
// COMPACT VARIANT
// =============================================================================

export interface AccountChipsProps {
  accounts: Account[];
  selectedId?: string | null;
  onSelect: (account: Account) => void;
  currencySymbol?: string;
}

export const AccountChips: React.FC<AccountChipsProps> = ({
  accounts,
  selectedId,
  onSelect,
  currencySymbol = '₹',
}) => {
  const colors = useThemeColors();

  return (
    <View style={styles.chipsContainer}>
      {accounts.filter((acc) => acc.isActive).map((account) => {
        const selected = selectedId === account.id;

        return (
          <Pressable
            key={account.id}
            onPress={() => onSelect(account)}
            style={({ pressed }) => [
              styles.accountChip,
              {
                backgroundColor: selected
                  ? account.color || colors.primary
                  : colors.backgroundSecondary,
              },
              pressed && { opacity: 0.7 },
            ]}
          >
            <Text style={styles.chipIcon}>{getAccountTypeIcon(account.type)}</Text>
            <Text
              variant="bodySmall"
              weight={selected ? 'semiBold' : 'medium'}
              style={{ color: selected ? '#FFFFFF' : colors.text }}
              numberOfLines={1}
            >
              {account.name}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
};

// =============================================================================
// STYLES
// =============================================================================

const styles = StyleSheet.create({
  container: {
    marginVertical: spacing[2],
  },
  label: {
    marginBottom: spacing[1.5],
  },
  trigger: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing[3],
    paddingVertical: spacing[3],
    borderRadius: borderRadius.lg,
    borderWidth: 1,
  },
  triggerIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing[3],
  },
  triggerIconText: {
    fontSize: 18,
  },
  triggerDetails: {
    flex: 1,
  },
  disabled: {
    opacity: 0.5,
  },
  error: {
    marginTop: spacing[1],
    marginLeft: spacing[1],
  },
  // Modal
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    maxHeight: '70%',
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
  listContent: {
    paddingBottom: spacing[6],
  },
  section: {
    marginTop: spacing[3],
  },
  sectionHeader: {
    paddingHorizontal: spacing[4],
    marginBottom: spacing[2],
  },
  accountItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[3],
  },
  accountIcon: {
    width: 40,
    height: 40,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing[3],
  },
  accountIconText: {
    fontSize: 18,
  },
  accountDetails: {
    flex: 1,
  },
  checkmark: {
    fontSize: 18,
    marginLeft: spacing[2],
    color: '#27AE60',
  },
  emptyState: {
    padding: spacing[8],
  },
  // Chips variant
  chipsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing[2],
  },
  accountChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing[3],
    paddingVertical: spacing[2],
    borderRadius: borderRadius.full,
    gap: spacing[1.5],
  },
  chipIcon: {
    fontSize: 16,
  },
});

// =============================================================================
// DEFAULT EXPORT
// =============================================================================

export default AccountPicker;
