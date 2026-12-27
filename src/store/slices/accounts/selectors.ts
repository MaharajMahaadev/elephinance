/**
 * Account Selectors for Elephinance.
 * Memoized selectors for accessing account state.
 */

import type { Account, AccountType, Currency, BaseStoreState } from '../../../types';
import {
  useAccountStore,
  type AccountState,
  type AccountActions,
} from './useAccountStore';
import type { AccountWithMeta, AccountTypeSummary, AccountSummary } from './types';
import {
  isLiabilityAccount,
  calculateAvailableCredit,
  calculateCreditUtilization,
  formatBalance,
} from './types';

// ============================================================================
// Types
// ============================================================================

type AccountStoreState = AccountState & AccountActions & BaseStoreState;
type Selector<T> = (state: AccountStoreState) => T;

// ============================================================================
// Basic State Selectors
// ============================================================================

/**
 * Select all accounts record.
 */
export const selectAccounts: Selector<Record<string, Account>> = (state) => state.accounts;

/**
 * Select account IDs array.
 */
export const selectAccountIds: Selector<readonly string[]> = (state) => state.accountIds;

/**
 * Select loading state.
 */
export const selectAccountIsLoading: Selector<boolean> = (state) => state.isLoading;

/**
 * Select selected account ID.
 */
export const selectSelectedAccountId: Selector<string | null> = (state) => state.selectedAccountId;

/**
 * Select hydration status.
 */
export const selectAccountHasHydrated: Selector<boolean> = (state) => state._hasHydrated;

// ============================================================================
// Computed Selectors
// ============================================================================

/**
 * Select all accounts as array (excluding deleted).
 */
export const selectAllAccounts: Selector<Account[]> = (state) => {
  return state.accountIds
    .map((id) => state.accounts[id])
    .filter((acc): acc is Account => acc !== undefined && !acc.deletedAt);
};

/**
 * Select total account count.
 */
export const selectAccountCount: Selector<number> = (state) => {
  return state.accountIds.filter((id) => {
    const acc = state.accounts[id];
    return acc && !acc.deletedAt;
  }).length;
};

/**
 * Select active accounts only.
 */
export const selectActiveAccounts: Selector<Account[]> = (state) => {
  return state.accountIds
    .map((id) => state.accounts[id])
    .filter((acc): acc is Account => acc !== undefined && !acc.deletedAt && acc.isActive);
};

/**
 * Select active account count.
 */
export const selectActiveAccountCount: Selector<number> = (state) => {
  return state.accountIds.filter((id) => {
    const acc = state.accounts[id];
    return acc && !acc.deletedAt && acc.isActive;
  }).length;
};

/**
 * Select selected account.
 */
export const selectSelectedAccount: Selector<Account | null> = (state) => {
  if (!state.selectedAccountId) return null;
  const account = state.accounts[state.selectedAccountId];
  return account && !account.deletedAt ? account : null;
};

/**
 * Create selector for account by ID.
 */
export function selectAccountById(id: string): Selector<Account | undefined> {
  return (state) => {
    const account = state.accounts[id];
    return account && !account.deletedAt ? account : undefined;
  };
}

/**
 * Select accounts by type.
 */
export function selectAccountsByType(type: AccountType): Selector<Account[]> {
  return (state) => {
    return state.accountIds
      .map((id) => state.accounts[id])
      .filter(
        (acc): acc is Account =>
          acc !== undefined && !acc.deletedAt && acc.type === type
      );
  };
}

/**
 * Select accounts by currency.
 */
export function selectAccountsByCurrency(currency: Currency): Selector<Account[]> {
  return (state) => {
    return state.accountIds
      .map((id) => state.accounts[id])
      .filter(
        (acc): acc is Account =>
          acc !== undefined && !acc.deletedAt && acc.currency === currency
      );
  };
}

/**
 * Select accounts included in total balance.
 */
export const selectAccountsInTotal: Selector<Account[]> = (state) => {
  return state.accountIds
    .map((id) => state.accounts[id])
    .filter(
      (acc): acc is Account =>
        acc !== undefined && !acc.deletedAt && acc.includeInTotal
    );
};

// ============================================================================
// Balance Selectors
// ============================================================================

/**
 * Select total balance across all accounts included in total.
 */
export const selectTotalBalance: Selector<number> = (state) => {
  return state.accountIds
    .map((id) => state.accounts[id])
    .filter(
      (acc): acc is Account =>
        acc !== undefined && !acc.deletedAt && acc.includeInTotal
    )
    .reduce((sum, acc) => sum + acc.balance, 0);
};

/**
 * Select total assets (non-liability accounts with positive balance).
 */
export const selectTotalAssets: Selector<number> = (state) => {
  return state.accountIds
    .map((id) => state.accounts[id])
    .filter(
      (acc): acc is Account =>
        acc !== undefined &&
        !acc.deletedAt &&
        acc.includeInTotal &&
        !isLiabilityAccount(acc.type)
    )
    .reduce((sum, acc) => sum + Math.max(0, acc.balance), 0);
};

/**
 * Select total liabilities (liability accounts or negative balances).
 */
export const selectTotalLiabilities: Selector<number> = (state) => {
  return state.accountIds
    .map((id) => state.accounts[id])
    .filter(
      (acc): acc is Account =>
        acc !== undefined && !acc.deletedAt && acc.includeInTotal
    )
    .reduce((sum, acc) => {
      if (isLiabilityAccount(acc.type)) {
        // For credit cards/loans, the balance (typically negative) is a liability
        return sum + Math.abs(acc.balance);
      }
      // For asset accounts, only negative balance counts as liability
      return sum + Math.abs(Math.min(0, acc.balance));
    }, 0);
};

/**
 * Select net worth (assets - liabilities).
 */
export const selectNetWorth: Selector<number> = (state) => {
  const assets = selectTotalAssets(state);
  const liabilities = selectTotalLiabilities(state);
  return assets - liabilities;
};

/**
 * Select balance by account type.
 */
export function selectBalanceByType(type: AccountType): Selector<number> {
  return (state) => {
    return state.accountIds
      .map((id) => state.accounts[id])
      .filter(
        (acc): acc is Account =>
          acc !== undefined && !acc.deletedAt && acc.type === type
      )
      .reduce((sum, acc) => sum + acc.balance, 0);
  };
}

// ============================================================================
// Credit Card Selectors
// ============================================================================

/**
 * Select credit card accounts.
 */
export const selectCreditCards: Selector<Account[]> = (state) => {
  return state.accountIds
    .map((id) => state.accounts[id])
    .filter(
      (acc): acc is Account =>
        acc !== undefined && !acc.deletedAt && acc.type === 'credit_card'
    );
};

/**
 * Select total credit limit across all credit cards.
 */
export const selectTotalCreditLimit: Selector<number> = (state) => {
  return state.accountIds
    .map((id) => state.accounts[id])
    .filter(
      (acc): acc is Account =>
        acc !== undefined && !acc.deletedAt && acc.type === 'credit_card'
    )
    .reduce((sum, acc) => sum + (acc.creditLimit ?? 0), 0);
};

/**
 * Select total available credit across all credit cards.
 */
export const selectTotalAvailableCredit: Selector<number> = (state) => {
  return state.accountIds
    .map((id) => state.accounts[id])
    .filter(
      (acc): acc is Account =>
        acc !== undefined && !acc.deletedAt && acc.type === 'credit_card'
    )
    .reduce((sum, acc) => {
      const available = calculateAvailableCredit(acc.balance, acc.creditLimit ?? null);
      return sum + (available ?? 0);
    }, 0);
};

/**
 * Select overall credit utilization percentage.
 */
export const selectOverallCreditUtilization: Selector<number | null> = (state) => {
  const totalLimit = selectTotalCreditLimit(state);
  if (totalLimit === 0) return null;

  const totalUsed = state.accountIds
    .map((id) => state.accounts[id])
    .filter(
      (acc): acc is Account =>
        acc !== undefined && !acc.deletedAt && acc.type === 'credit_card'
    )
    .reduce((sum, acc) => sum + Math.abs(acc.balance), 0);

  return (totalUsed / totalLimit) * 100;
};

/**
 * Select credit cards near limit (>80% utilization).
 */
export const selectCreditCardsNearLimit: Selector<Account[]> = (state) => {
  return state.accountIds
    .map((id) => state.accounts[id])
    .filter((acc): acc is Account => {
      if (!acc || acc.deletedAt || acc.type !== 'credit_card') return false;
      const utilization = calculateCreditUtilization(acc.balance, acc.creditLimit ?? null);
      return utilization !== null && utilization > 80;
    });
};

// ============================================================================
// Account With Meta Selectors
// ============================================================================

/**
 * Select account with computed meta fields.
 */
export function selectAccountWithMeta(
  id: string,
  currencySymbol: string = '₹'
): Selector<AccountWithMeta | undefined> {
  return (state) => {
    const account = state.accounts[id];
    if (!account || account.deletedAt) return undefined;

    const availableCredit = calculateAvailableCredit(
      account.balance,
      account.creditLimit ?? null
    );
    const creditUtilization = calculateCreditUtilization(
      account.balance,
      account.creditLimit ?? null
    );

    return {
      id: account.id,
      name: account.name,
      type: account.type,
      balance: account.balance,
      currency: account.currency,
      formattedBalance: formatBalance(account.balance, currencySymbol),
      availableCredit,
      creditUtilization,
      isNegative: account.balance < 0,
      isNearLimit: creditUtilization !== null && creditUtilization > 80,
    };
  };
}

/**
 * Select all accounts with meta.
 */
export function selectAllAccountsWithMeta(
  currencySymbol: string = '₹'
): Selector<AccountWithMeta[]> {
  return (state) => {
    return state.accountIds
      .map((id) => state.accounts[id])
      .filter((acc): acc is Account => acc !== undefined && !acc.deletedAt)
      .map((account) => {
        const availableCredit = calculateAvailableCredit(
          account.balance,
          account.creditLimit ?? null
        );
        const creditUtilization = calculateCreditUtilization(
          account.balance,
          account.creditLimit ?? null
        );

        return {
          id: account.id,
          name: account.name,
          type: account.type,
          balance: account.balance,
          currency: account.currency,
          formattedBalance: formatBalance(account.balance, currencySymbol),
          availableCredit,
          creditUtilization,
          isNegative: account.balance < 0,
          isNearLimit: creditUtilization !== null && creditUtilization > 80,
        };
      });
  };
}

// ============================================================================
// Summary Selectors
// ============================================================================

/**
 * Select account summary by type.
 */
export const selectAccountSummaryByType: Selector<AccountTypeSummary[]> = (state) => {
  const typeMap = new Map<AccountType, { count: number; total: number; ids: string[] }>();

  state.accountIds.forEach((id) => {
    const acc = state.accounts[id];
    if (!acc || acc.deletedAt) return;

    const existing = typeMap.get(acc.type) ?? { count: 0, total: 0, ids: [] };
    typeMap.set(acc.type, {
      count: existing.count + 1,
      total: existing.total + acc.balance,
      ids: [...existing.ids, id],
    });
  });

  return Array.from(typeMap.entries()).map(([type, data]) => ({
    type,
    count: data.count,
    totalBalance: data.total,
    accounts: data.ids,
  }));
};

/**
 * Select overall account summary.
 */
export const selectAccountSummary: Selector<AccountSummary> = (state) => {
  const totalBalance = selectTotalBalance(state);
  const totalAssets = selectTotalAssets(state);
  const totalLiabilities = selectTotalLiabilities(state);
  const accountCount = selectAccountCount(state);
  const activeAccountCount = selectActiveAccountCount(state);
  const byType = selectAccountSummaryByType(state);

  return {
    totalBalance,
    totalAssets,
    totalLiabilities,
    netWorth: totalAssets - totalLiabilities,
    accountCount,
    activeAccountCount,
    byType,
  };
};

// ============================================================================
// Soft-Deleted Selectors
// ============================================================================

/**
 * Select soft-deleted accounts.
 */
export const selectDeletedAccounts: Selector<Account[]> = (state) => {
  return state.accountIds
    .map((id) => state.accounts[id])
    .filter((acc): acc is Account => acc !== undefined && acc.deletedAt !== null);
};

/**
 * Select soft-deleted account count.
 */
export const selectDeletedAccountCount: Selector<number> = (state) => {
  return state.accountIds.filter((id) => {
    const acc = state.accounts[id];
    return acc && acc.deletedAt !== null;
  }).length;
};

// ============================================================================
// Selector Hooks
// ============================================================================

/**
 * Hook to select all accounts.
 */
export function useSelectAllAccounts(): Account[] {
  return useAccountStore(selectAllAccounts);
}

/**
 * Hook to select account count.
 */
export function useSelectAccountCount(): number {
  return useAccountStore(selectAccountCount);
}

/**
 * Hook to select active accounts.
 */
export function useSelectActiveAccounts(): Account[] {
  return useAccountStore(selectActiveAccounts);
}

/**
 * Hook to select selected account.
 */
export function useSelectSelectedAccount(): Account | null {
  return useAccountStore(selectSelectedAccount);
}

/**
 * Hook to select account by ID.
 */
export function useSelectAccountById(id: string): Account | undefined {
  return useAccountStore(selectAccountById(id));
}

/**
 * Hook to select accounts by type.
 */
export function useSelectAccountsByType(type: AccountType): Account[] {
  return useAccountStore(selectAccountsByType(type));
}

/**
 * Hook to select total balance.
 */
export function useSelectTotalBalance(): number {
  return useAccountStore(selectTotalBalance);
}

/**
 * Hook to select total assets.
 */
export function useSelectTotalAssets(): number {
  return useAccountStore(selectTotalAssets);
}

/**
 * Hook to select total liabilities.
 */
export function useSelectTotalLiabilities(): number {
  return useAccountStore(selectTotalLiabilities);
}

/**
 * Hook to select net worth.
 */
export function useSelectNetWorth(): number {
  return useAccountStore(selectNetWorth);
}

/**
 * Hook to select credit cards.
 */
export function useSelectCreditCards(): Account[] {
  return useAccountStore(selectCreditCards);
}

/**
 * Hook to select total credit limit.
 */
export function useSelectTotalCreditLimit(): number {
  return useAccountStore(selectTotalCreditLimit);
}

/**
 * Hook to select total available credit.
 */
export function useSelectTotalAvailableCredit(): number {
  return useAccountStore(selectTotalAvailableCredit);
}

/**
 * Hook to select overall credit utilization.
 */
export function useSelectOverallCreditUtilization(): number | null {
  return useAccountStore(selectOverallCreditUtilization);
}

/**
 * Hook to select credit cards near limit.
 */
export function useSelectCreditCardsNearLimit(): Account[] {
  return useAccountStore(selectCreditCardsNearLimit);
}

/**
 * Hook to select account summary.
 */
export function useSelectAccountSummary(): AccountSummary {
  return useAccountStore(selectAccountSummary);
}

/**
 * Hook to select account with meta.
 */
export function useSelectAccountWithMeta(
  id: string,
  currencySymbol: string = '₹'
): AccountWithMeta | undefined {
  return useAccountStore(selectAccountWithMeta(id, currencySymbol));
}

/**
 * Hook to select all accounts with meta.
 */
export function useSelectAllAccountsWithMeta(
  currencySymbol: string = '₹'
): AccountWithMeta[] {
  return useAccountStore(selectAllAccountsWithMeta(currencySymbol));
}

/**
 * Hook to select loading state.
 */
export function useSelectAccountLoading(): boolean {
  return useAccountStore(selectAccountIsLoading);
}

/**
 * Hook to select hydration status.
 */
export function useSelectAccountHydrated(): boolean {
  return useAccountStore(selectAccountHasHydrated);
}

/**
 * Hook to select accounts included in total.
 */
export function useSelectAccountsInTotal(): Account[] {
  return useAccountStore(selectAccountsInTotal);
}

/**
 * Hook to select balance by account type.
 */
export function useSelectBalanceByType(type: AccountType): number {
  return useAccountStore(selectBalanceByType(type));
}
