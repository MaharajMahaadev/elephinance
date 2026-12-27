/**
 * Account Store Module.
 * Central export point for account functionality.
 */

// Types
export type {
  CreateAccountDTO,
  UpdateAccountDTO,
  AccountWithMeta,
  BalanceOperation,
  BalanceChangeReason,
  BalanceChange,
  AccountTransfer,
  AccountTypeSummary,
  AccountSummary,
} from './types';

export {
  DEFAULT_ACCOUNT_COLORS,
  DEFAULT_ACCOUNT_ICONS,
  ACCOUNT_TYPE_NAMES,
  IS_LIABILITY_TYPE,
  generateAccountId,
  getDefaultAccountColor,
  getDefaultAccountIcon,
  isLiabilityAccount,
  calculateAvailableCredit,
  calculateCreditUtilization,
  formatBalance,
  validateAccountData,
} from './types';

// Store
export {
  useAccountStore,
  type AccountState,
  type AccountActions,
  type AccountStore,
} from './useAccountStore';

// Selectors
export {
  // Basic selectors
  selectAccounts,
  selectAccountIds,
  selectAccountIsLoading,
  selectSelectedAccountId,
  selectAccountHasHydrated,
  // Computed selectors
  selectAllAccounts,
  selectAccountCount,
  selectActiveAccounts,
  selectActiveAccountCount,
  selectSelectedAccount,
  selectAccountById,
  selectAccountsByType,
  selectAccountsByCurrency,
  selectAccountsInTotal,
  // Balance selectors
  selectTotalBalance,
  selectTotalAssets,
  selectTotalLiabilities,
  selectNetWorth,
  selectBalanceByType,
  // Credit card selectors
  selectCreditCards,
  selectTotalCreditLimit,
  selectTotalAvailableCredit,
  selectOverallCreditUtilization,
  selectCreditCardsNearLimit,
  // Meta selectors
  selectAccountWithMeta,
  selectAllAccountsWithMeta,
  // Summary selectors
  selectAccountSummaryByType,
  selectAccountSummary,
  // Soft-deleted selectors
  selectDeletedAccounts,
  selectDeletedAccountCount,
  // Hooks
  useSelectAllAccounts,
  useSelectAccountCount,
  useSelectActiveAccounts,
  useSelectSelectedAccount,
  useSelectAccountById,
  useSelectAccountsByType,
  useSelectTotalBalance,
  useSelectTotalAssets,
  useSelectTotalLiabilities,
  useSelectNetWorth,
  useSelectCreditCards,
  useSelectTotalCreditLimit,
  useSelectTotalAvailableCredit,
  useSelectOverallCreditUtilization,
  useSelectCreditCardsNearLimit,
  useSelectAccountSummary,
  useSelectAccountWithMeta,
  useSelectAllAccountsWithMeta,
  useSelectAccountLoading,
  useSelectAccountHydrated,
  useSelectAccountsInTotal,
  useSelectBalanceByType,
} from './selectors';
