/**
 * AccountManagementScreen
 * Manage financial accounts (bank, cash, credit cards, wallets)
 */

import React, { useCallback, useMemo, useState } from 'react';
import {
  View,
  ScrollView,
  Pressable,
  StyleSheet,
  Alert,
  Modal,
  KeyboardAvoidingView,
  Platform,
  TextInput as RNTextInput,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import {
  IconBuildingBank,
  IconCash,
  IconCreditCard,
  IconWallet,
  IconHome,
  IconCoin,
  IconPlus,
  IconX,
  IconCheck,
} from '@tabler/icons-react-native';
import { useThemeColors } from '../../theme';
import { spacing, borderRadius } from '../../theme/tokens';
import { Text } from '../../components/ui/Text';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { ScreenContainer } from '../../components/layout/ScreenContainer';
import { Header } from '../../components/layout/Header';
import { useAccountStore } from '../../store/slices/accounts/useAccountStore';
import { useSettingsStore } from '../../store/slices/settings/useSettingsStore';
import { useToast } from '../../components/feedback/ToastProvider';
import { DEFAULT_ACCOUNT_COLORS } from '../../store/slices/accounts/types';
import type { Account, AccountType } from '../../types';

// =============================================================================
// TYPES
// =============================================================================

interface AccountRowProps {
  account: Account;
  currencySymbol: string;
  onPress: () => void;
  onEdit: () => void;
  onDelete: () => void;
}

interface AccountSectionProps {
  title: string;
  accounts: Account[];
  currencySymbol: string;
  totalBalance: number;
  onAccountPress: (account: Account) => void;
  onEditAccount: (account: Account) => void;
  onDeleteAccount: (account: Account) => void;
}

// =============================================================================
// HELPERS
// =============================================================================

function formatAmount(amount: number, symbol: string): string {
  const absAmount = Math.abs(amount);
  const formatted = absAmount.toLocaleString('en-IN', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  });
  return amount < 0 ? `-${symbol}${formatted}` : `${symbol}${formatted}`;
}

// Icon component type
type IconComponent = React.ComponentType<{ size?: number; color?: string; strokeWidth?: number }>;

function getAccountTypeIcon(type: AccountType): IconComponent {
  const icons: Record<AccountType, IconComponent> = {
    savings: IconBuildingBank,
    current: IconBuildingBank,
    cash: IconCash,
    credit_card: IconCreditCard,
    wallet: IconWallet,
    loan: IconHome,
  };
  return icons[type] || IconCoin;
}

function getAccountTypeLabel(type: AccountType): string {
  const labels: Record<AccountType, string> = {
    savings: 'Bank Accounts',
    current: 'Bank Accounts',
    cash: 'Cash',
    credit_card: 'Credit Cards',
    wallet: 'Wallets',
    loan: 'Loans',
  };
  return labels[type] || 'Other';
}

// Account type options for picker
const ACCOUNT_TYPE_OPTIONS: { type: AccountType; label: string }[] = [
  { type: 'savings', label: 'Savings Account' },
  { type: 'current', label: 'Current Account' },
  { type: 'cash', label: 'Cash' },
  { type: 'credit_card', label: 'Credit Card' },
  { type: 'wallet', label: 'Wallet' },
  { type: 'loan', label: 'Loan' },
];

// =============================================================================
// ACCOUNT ROW
// =============================================================================

const AccountRow: React.FC<AccountRowProps> = ({
  account,
  currencySymbol,
  onPress,
  onEdit,
  onDelete,
}) => {
  const colors = useThemeColors();
  const isNegative = account.balance < 0;

  const AccountTypeIcon = getAccountTypeIcon(account.type);

  return (
    <Pressable onPress={onPress} style={styles.accountRow}>
      <View style={[styles.accountIcon, { backgroundColor: account.color + '20' }]}>
        <AccountTypeIcon size={20} color={account.color} strokeWidth={1.5} />
      </View>
      <View style={styles.accountInfo}>
        <Text variant="body" weight="medium">
          {account.name}
        </Text>
        {account.last4Digits && (
          <Text variant="caption" color="muted">
            ****{account.last4Digits}
          </Text>
        )}
      </View>
      <View style={styles.accountBalance}>
        <Text
          variant="body"
          weight="semiBold"
          style={{ color: isNegative ? colors.error : colors.text }}
        >
          {formatAmount(account.balance, currencySymbol)}
        </Text>
        {account.type === 'credit_card' && account.creditLimit && (
          <Text variant="caption" color="muted">
            Limit: {formatAmount(account.creditLimit, currencySymbol)}
          </Text>
        )}
      </View>
    </Pressable>
  );
};

// =============================================================================
// ACCOUNT SECTION
// =============================================================================

const AccountSection: React.FC<AccountSectionProps> = ({
  title,
  accounts,
  currencySymbol,
  totalBalance,
  onAccountPress,
  onEditAccount,
  onDeleteAccount,
}) => {
  const colors = useThemeColors();

  if (accounts.length === 0) return null;

  return (
    <View style={styles.section}>
      <View style={styles.sectionHeader}>
        <Text variant="caption" weight="semiBold" color="muted">
          {title.toUpperCase()}
        </Text>
        <Text variant="caption" weight="semiBold" color="muted">
          {formatAmount(totalBalance, currencySymbol)}
        </Text>
      </View>
      <Card style={styles.card}>
        {accounts.map((account, index) => (
          <React.Fragment key={account.id}>
            <AccountRow
              account={account}
              currencySymbol={currencySymbol}
              onPress={() => onAccountPress(account)}
              onEdit={() => onEditAccount(account)}
              onDelete={() => onDeleteAccount(account)}
            />
            {index < accounts.length - 1 && (
              <View style={[styles.divider, { backgroundColor: colors.border }]} />
            )}
          </React.Fragment>
        ))}
      </Card>
    </View>
  );
};

// =============================================================================
// COMPONENT
// =============================================================================

export const AccountManagementScreen: React.FC = () => {
  const colors = useThemeColors();
  const navigation = useNavigation();
  const toast = useToast();

  // Modal state
  const [showAddModal, setShowAddModal] = useState(false);
  const [newAccountName, setNewAccountName] = useState('');
  const [newAccountType, setNewAccountType] = useState<AccountType>('savings');
  const [newAccountBalance, setNewAccountBalance] = useState('');
  const [newAccountBankName, setNewAccountBankName] = useState('');
  const [newAccountLast4, setNewAccountLast4] = useState('');
  const [newAccountCreditLimit, setNewAccountCreditLimit] = useState('');
  const [showTypePicker, setShowTypePicker] = useState(false);

  // Stores
  const {
    getAllAccounts,
    getAccountsByType,
    getTotalBalance,
    getTotalAssets,
    getTotalLiabilities,
    getNetWorth,
    deleteAccount,
    addAccount,
  } = useAccountStore();

  const { getCurrencySymbol } = useSettingsStore();

  const accounts = getAllAccounts();
  const currencySymbol = getCurrencySymbol();
  const totalBalance = getTotalBalance();
  const totalAssets = getTotalAssets();
  const totalLiabilities = getTotalLiabilities();
  const netWorth = getNetWorth();

  // Group accounts by type
  const bankAccounts = useMemo(
    () => accounts.filter((a) => a.type === 'savings' || a.type === 'current'),
    [accounts]
  );
  const cashAccounts = useMemo(
    () => accounts.filter((a) => a.type === 'cash'),
    [accounts]
  );
  const creditCards = useMemo(
    () => accounts.filter((a) => a.type === 'credit_card'),
    [accounts]
  );
  const wallets = useMemo(
    () => accounts.filter((a) => a.type === 'wallet'),
    [accounts]
  );
  const loanAccounts = useMemo(
    () => accounts.filter((a) => a.type === 'loan'),
    [accounts]
  );

  // Calculate totals by group
  const calculateGroupTotal = (accs: Account[]) =>
    accs.reduce((sum, a) => sum + a.balance, 0);

  // Reset form state
  const resetForm = useCallback(() => {
    setNewAccountName('');
    setNewAccountType('savings');
    setNewAccountBalance('');
    setNewAccountBankName('');
    setNewAccountLast4('');
    setNewAccountCreditLimit('');
  }, []);

  // Handlers
  const handleAddAccount = useCallback(() => {
    resetForm();
    setShowAddModal(true);
  }, [resetForm]);

  const handleSaveAccount = useCallback(() => {
    // Validate
    if (!newAccountName.trim()) {
      toast.error('Account name is required');
      return;
    }

    // Parse balance
    const balance = newAccountBalance ? parseFloat(newAccountBalance) : 0;
    if (newAccountBalance && isNaN(balance)) {
      toast.error('Invalid balance amount');
      return;
    }

    // Parse credit limit for credit cards
    let creditLimit: number | undefined;
    if (newAccountType === 'credit_card' && newAccountCreditLimit) {
      creditLimit = parseFloat(newAccountCreditLimit);
      if (isNaN(creditLimit)) {
        toast.error('Invalid credit limit');
        return;
      }
    }

    // Validate last 4 digits if provided
    if (newAccountLast4 && !/^\d{4}$/.test(newAccountLast4)) {
      toast.error('Last 4 digits must be exactly 4 numbers');
      return;
    }

    // Create account
    try {
      addAccount({
        name: newAccountName.trim(),
        type: newAccountType,
        balance: balance,
        bankName: newAccountBankName.trim() || undefined,
        last4Digits: newAccountLast4 || undefined,
        creditLimit: creditLimit,
        color: DEFAULT_ACCOUNT_COLORS[newAccountType],
      });

      toast.success('Account added successfully');
      setShowAddModal(false);
      resetForm();
    } catch (error) {
      toast.error('Failed to add account');
    }
  }, [
    newAccountName,
    newAccountType,
    newAccountBalance,
    newAccountBankName,
    newAccountLast4,
    newAccountCreditLimit,
    addAccount,
    toast,
    resetForm,
  ]);

  const handleAccountPress = useCallback((account: Account) => {
    toast.info('Account detail screen coming soon');
  }, [toast]);

  const handleEditAccount = useCallback((account: Account) => {
    toast.info('Edit account screen coming soon');
  }, [toast]);

  const handleDeleteAccount = useCallback(
    (account: Account) => {
      Alert.alert(
        'Delete Account',
        `Are you sure you want to delete "${account.name}"? This will not delete associated transactions.`,
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Delete',
            style: 'destructive',
            onPress: () => {
              deleteAccount(account.id);
              toast.success('Account deleted');
            },
          },
        ]
      );
    },
    [deleteAccount, toast]
  );

  return (
    <ScreenContainer>
      <Header
        title="Accounts"
        onBack={() => navigation.goBack()}
        rightActions={[{ icon: IconPlus, onPress: handleAddAccount }]}
      />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Summary Card */}
        <Card style={styles.summaryCard}>
          <View style={styles.summaryRow}>
            <View style={styles.summaryItem}>
              <Text variant="caption" color="muted">
                Total Balance
              </Text>
              <Text variant="h3" weight="bold" style={{ color: colors.primary }}>
                {formatAmount(totalBalance, currencySymbol)}
              </Text>
            </View>
          </View>
          <View style={[styles.summaryDivider, { backgroundColor: colors.border }]} />
          <View style={styles.summaryRow}>
            <View style={styles.summaryItem}>
              <Text variant="caption" color="muted">
                Assets
              </Text>
              <Text variant="body" weight="semiBold" style={{ color: colors.success }}>
                {formatAmount(totalAssets, currencySymbol)}
              </Text>
            </View>
            <View style={styles.summaryItem}>
              <Text variant="caption" color="muted" align="right">
                Liabilities
              </Text>
              <Text variant="body" weight="semiBold" style={{ color: colors.error }} align="right">
                {formatAmount(totalLiabilities, currencySymbol)}
              </Text>
            </View>
          </View>
        </Card>

        {/* Account Sections */}
        <AccountSection
          title="Bank Accounts"
          accounts={bankAccounts}
          currencySymbol={currencySymbol}
          totalBalance={calculateGroupTotal(bankAccounts)}
          onAccountPress={handleAccountPress}
          onEditAccount={handleEditAccount}
          onDeleteAccount={handleDeleteAccount}
        />

        <AccountSection
          title="Cash"
          accounts={cashAccounts}
          currencySymbol={currencySymbol}
          totalBalance={calculateGroupTotal(cashAccounts)}
          onAccountPress={handleAccountPress}
          onEditAccount={handleEditAccount}
          onDeleteAccount={handleDeleteAccount}
        />

        <AccountSection
          title="Credit Cards"
          accounts={creditCards}
          currencySymbol={currencySymbol}
          totalBalance={calculateGroupTotal(creditCards)}
          onAccountPress={handleAccountPress}
          onEditAccount={handleEditAccount}
          onDeleteAccount={handleDeleteAccount}
        />

        <AccountSection
          title="Wallets"
          accounts={wallets}
          currencySymbol={currencySymbol}
          totalBalance={calculateGroupTotal(wallets)}
          onAccountPress={handleAccountPress}
          onEditAccount={handleEditAccount}
          onDeleteAccount={handleDeleteAccount}
        />

        <AccountSection
          title="Loans"
          accounts={loanAccounts}
          currencySymbol={currencySymbol}
          totalBalance={calculateGroupTotal(loanAccounts)}
          onAccountPress={handleAccountPress}
          onEditAccount={handleEditAccount}
          onDeleteAccount={handleDeleteAccount}
        />

        {/* Empty State */}
        {accounts.length === 0 && (
          <View style={styles.emptyState}>
            <View style={styles.emptyIcon}>
              <IconBuildingBank size={48} color={colors.textMuted} strokeWidth={1} />
            </View>
            <Text variant="body" color="muted" align="center">
              No accounts yet.{'\n'}Add your first account to start tracking.
            </Text>
            <Button
              variant="primary"
              onPress={handleAddAccount}
              style={styles.addButton}
            >
              Add Account
            </Button>
          </View>
        )}

        {/* Bottom spacing */}
        <View style={{ height: spacing[8] }} />
      </ScrollView>

      {/* Add Account Modal */}
      <Modal
        visible={showAddModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowAddModal(false)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.modalOverlay}
        >
          <Pressable
            style={styles.modalBackdrop}
            onPress={() => setShowAddModal(false)}
          />
          <View style={[styles.modalContent, { backgroundColor: colors.surface }]}>
            {/* Modal Header */}
            <View style={styles.modalHeader}>
              <Text variant="h3" weight="bold">Add Account</Text>
              <Pressable
                onPress={() => setShowAddModal(false)}
                style={styles.modalCloseButton}
              >
                <IconX size={24} color={colors.textMuted} />
              </Pressable>
            </View>

            <ScrollView
              style={styles.modalScroll}
              showsVerticalScrollIndicator={false}
            >
              {/* Account Name */}
              <View style={styles.formField}>
                <Text variant="caption" color="muted" style={styles.fieldLabel}>
                  Account Name *
                </Text>
                <RNTextInput
                  style={[
                    styles.textInput,
                    {
                      backgroundColor: colors.background,
                      borderColor: colors.border,
                      color: colors.text,
                    },
                  ]}
                  value={newAccountName}
                  onChangeText={setNewAccountName}
                  placeholder="e.g., HDFC Savings"
                  placeholderTextColor={colors.textMuted}
                />
              </View>

              {/* Account Type */}
              <View style={styles.formField}>
                <Text variant="caption" color="muted" style={styles.fieldLabel}>
                  Account Type *
                </Text>
                <Pressable
                  style={[
                    styles.pickerButton,
                    {
                      backgroundColor: colors.background,
                      borderColor: colors.border,
                    },
                  ]}
                  onPress={() => setShowTypePicker(!showTypePicker)}
                >
                  <Text variant="body">
                    {ACCOUNT_TYPE_OPTIONS.find(o => o.type === newAccountType)?.label || 'Select Type'}
                  </Text>
                </Pressable>
                {showTypePicker && (
                  <View style={[styles.typePickerList, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                    {ACCOUNT_TYPE_OPTIONS.map((option) => (
                      <Pressable
                        key={option.type}
                        style={[
                          styles.typePickerItem,
                          newAccountType === option.type && { backgroundColor: colors.primaryLight },
                        ]}
                        onPress={() => {
                          setNewAccountType(option.type);
                          setShowTypePicker(false);
                        }}
                      >
                        <Text
                          variant="body"
                          weight={newAccountType === option.type ? 'semiBold' : 'regular'}
                          style={newAccountType === option.type ? { color: colors.primary } : undefined}
                        >
                          {option.label}
                        </Text>
                        {newAccountType === option.type && (
                          <IconCheck size={18} color={colors.primary} />
                        )}
                      </Pressable>
                    ))}
                  </View>
                )}
              </View>

              {/* Initial Balance */}
              <View style={styles.formField}>
                <Text variant="caption" color="muted" style={styles.fieldLabel}>
                  Initial Balance
                </Text>
                <RNTextInput
                  style={[
                    styles.textInput,
                    {
                      backgroundColor: colors.background,
                      borderColor: colors.border,
                      color: colors.text,
                    },
                  ]}
                  value={newAccountBalance}
                  onChangeText={setNewAccountBalance}
                  placeholder="0"
                  placeholderTextColor={colors.textMuted}
                  keyboardType="decimal-pad"
                />
              </View>

              {/* Credit Limit (for credit cards) */}
              {newAccountType === 'credit_card' && (
                <View style={styles.formField}>
                  <Text variant="caption" color="muted" style={styles.fieldLabel}>
                    Credit Limit
                  </Text>
                  <RNTextInput
                    style={[
                      styles.textInput,
                      {
                        backgroundColor: colors.background,
                        borderColor: colors.border,
                        color: colors.text,
                      },
                    ]}
                    value={newAccountCreditLimit}
                    onChangeText={setNewAccountCreditLimit}
                    placeholder="e.g., 100000"
                    placeholderTextColor={colors.textMuted}
                    keyboardType="decimal-pad"
                  />
                </View>
              )}

              {/* Bank Name (for bank accounts) */}
              {(newAccountType === 'savings' || newAccountType === 'current' || newAccountType === 'credit_card') && (
                <View style={styles.formField}>
                  <Text variant="caption" color="muted" style={styles.fieldLabel}>
                    Bank Name
                  </Text>
                  <RNTextInput
                    style={[
                      styles.textInput,
                      {
                        backgroundColor: colors.background,
                        borderColor: colors.border,
                        color: colors.text,
                      },
                    ]}
                    value={newAccountBankName}
                    onChangeText={setNewAccountBankName}
                    placeholder="e.g., HDFC Bank"
                    placeholderTextColor={colors.textMuted}
                  />
                </View>
              )}

              {/* Last 4 Digits */}
              {(newAccountType === 'savings' || newAccountType === 'current' || newAccountType === 'credit_card') && (
                <View style={styles.formField}>
                  <Text variant="caption" color="muted" style={styles.fieldLabel}>
                    Last 4 Digits
                  </Text>
                  <RNTextInput
                    style={[
                      styles.textInput,
                      {
                        backgroundColor: colors.background,
                        borderColor: colors.border,
                        color: colors.text,
                      },
                    ]}
                    value={newAccountLast4}
                    onChangeText={setNewAccountLast4}
                    placeholder="e.g., 1234"
                    placeholderTextColor={colors.textMuted}
                    keyboardType="number-pad"
                    maxLength={4}
                  />
                </View>
              )}

              {/* Bottom spacing */}
              <View style={{ height: spacing[4] }} />
            </ScrollView>

            {/* Save Button */}
            <View style={styles.modalFooter}>
              <Button
                variant="secondary"
                onPress={() => setShowAddModal(false)}
                style={styles.modalButton}
              >
                Cancel
              </Button>
              <Button
                variant="primary"
                onPress={handleSaveAccount}
                style={styles.modalButton}
              >
                Add Account
              </Button>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </ScreenContainer>
  );
};

// =============================================================================
// STYLES
// =============================================================================

const styles = StyleSheet.create({
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: spacing[4],
    paddingTop: spacing[4],
  },
  summaryCard: {
    marginBottom: spacing[4],
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  summaryItem: {
    flex: 1,
  },
  summaryDivider: {
    height: 1,
    marginVertical: spacing[3],
  },
  section: {
    marginBottom: spacing[4],
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing[1],
    marginBottom: spacing[2],
  },
  card: {
    padding: 0,
    overflow: 'hidden',
  },
  accountRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing[3],
    paddingHorizontal: spacing[4],
  },
  accountIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing[3],
  },
  accountInfo: {
    flex: 1,
  },
  accountBalance: {
    alignItems: 'flex-end',
  },
  divider: {
    height: 1,
    marginLeft: spacing[4] + 40 + spacing[3],
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: spacing[8],
  },
  emptyIcon: {
    marginBottom: spacing[4],
  },
  addButton: {
    marginTop: spacing[4],
    minWidth: 160,
  },
  // Modal styles
  modalOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  modalBackdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modalContent: {
    borderTopLeftRadius: borderRadius.xl,
    borderTopRightRadius: borderRadius.xl,
    maxHeight: '90%',
    paddingTop: spacing[4],
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing[4],
    paddingBottom: spacing[4],
  },
  modalCloseButton: {
    padding: spacing[2],
  },
  modalScroll: {
    paddingHorizontal: spacing[4],
    maxHeight: 400,
  },
  formField: {
    marginBottom: spacing[4],
  },
  fieldLabel: {
    marginBottom: spacing[1],
  },
  textInput: {
    height: 48,
    borderWidth: 1,
    borderRadius: borderRadius.md,
    paddingHorizontal: spacing[3],
    fontSize: 16,
  },
  pickerButton: {
    height: 48,
    borderWidth: 1,
    borderRadius: borderRadius.md,
    paddingHorizontal: spacing[3],
    justifyContent: 'center',
  },
  typePickerList: {
    marginTop: spacing[2],
    borderWidth: 1,
    borderRadius: borderRadius.md,
    overflow: 'hidden',
  },
  typePickerItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing[3],
    paddingHorizontal: spacing[3],
  },
  modalFooter: {
    flexDirection: 'row',
    gap: spacing[3],
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[4],
    paddingBottom: spacing[6],
  },
  modalButton: {
    flex: 1,
  },
});

// =============================================================================
// DEFAULT EXPORT
// =============================================================================

export default AccountManagementScreen;
