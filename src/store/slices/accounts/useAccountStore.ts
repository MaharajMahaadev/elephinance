/**
 * Account Store for Elephinance.
 * Manages financial accounts with balance tracking and cross-store sync.
 */

import type {
  Account,
  AccountType,
  ISODateString,
  Timestamp,
  Currency,
  StoreSubscription,
  AccountBalanceChangedPayload,
  ExpenseAddedPayload,
  ExpenseUpdatedPayload,
  ExpenseDeletedPayload,
} from '../../../types';
import { DEFAULT_SETTINGS } from '../../../types';
import { createAppStore, createPersistConfig } from '../../core/createStore';
import { STORE_KEYS } from '../../storage/storageKeys';
import type {
  CreateAccountDTO,
  UpdateAccountDTO,
  BalanceOperation,
  BalanceChangeReason,
  AccountTransfer,
  AccountSummary,
  AccountTypeSummary,
} from './types';
import {
  generateAccountId,
  getDefaultAccountColor,
  getDefaultAccountIcon,
  isLiabilityAccount,
  calculateAvailableCredit,
  calculateCreditUtilization,
} from './types';

// ============================================================================
// Types
// ============================================================================

/**
 * Account store state.
 */
export interface AccountState {
  /** All accounts indexed by ID */
  readonly accounts: Record<string, Account>;
  /** Ordered list of account IDs */
  readonly accountIds: readonly string[];
  /** Whether accounts are being loaded */
  readonly isLoading: boolean;
  /** Currently selected account ID */
  readonly selectedAccountId: string | null;
  /** Last modified timestamp */
  readonly lastModified: Timestamp | null;
}

/**
 * Account store actions.
 */
export interface AccountActions {
  // CRUD Operations
  /**
   * Add a new account.
   * @param data - Account data
   * @returns The new account ID
   */
  addAccount: (data: CreateAccountDTO) => string;

  /**
   * Update an existing account.
   * @param id - Account ID
   * @param data - Updated data
   */
  updateAccount: (id: string, data: UpdateAccountDTO) => void;

  /**
   * Delete an account.
   * @param id - Account ID
   * @returns Boolean indicating if deletion was successful
   */
  deleteAccount: (id: string) => boolean;

  // Balance Operations
  /**
   * Update account balance.
   * @param id - Account ID
   * @param amount - Amount to add/subtract/set
   * @param operation - Operation type
   * @param reason - Reason for change
   * @param referenceId - Optional reference (expense/income ID)
   */
  updateBalance: (
    id: string,
    amount: number,
    operation: BalanceOperation,
    reason?: BalanceChangeReason,
    referenceId?: string
  ) => void;

  /**
   * Transfer between accounts.
   * @param transfer - Transfer details
   */
  transferBetweenAccounts: (transfer: AccountTransfer) => void;

  /**
   * Adjust balance directly (for corrections).
   * @param id - Account ID
   * @param newBalance - New balance
   * @param notes - Optional notes
   */
  adjustBalance: (id: string, newBalance: number, notes?: string) => void;

  // Selection & Ordering
  /**
   * Select an account.
   * @param id - Account ID or null to clear
   */
  selectAccount: (id: string | null) => void;

  /**
   * Reorder accounts.
   * @param orderedIds - New order of account IDs
   */
  reorderAccounts: (orderedIds: string[]) => void;

  // Getters
  /**
   * Get account by ID.
   * @param id - Account ID
   * @returns Account or undefined
   */
  getAccountById: (id: string) => Account | undefined;

  /**
   * Get all accounts.
   * @returns Array of accounts
   */
  getAllAccounts: () => Account[];

  /**
   * Get active accounts.
   * @returns Array of active accounts
   */
  getActiveAccounts: () => Account[];

  /**
   * Get accounts by type.
   * @param type - Account type
   * @returns Array of accounts
   */
  getAccountsByType: (type: AccountType) => Account[];

  /**
   * Get total balance across all accounts.
   * @param includeInactive - Include inactive accounts
   * @returns Total balance
   */
  getTotalBalance: (includeInactive?: boolean) => number;

  /**
   * Get total assets (positive balance accounts).
   * @returns Total assets
   */
  getTotalAssets: () => number;

  /**
   * Get total liabilities (credit cards, loans).
   * @returns Total liabilities
   */
  getTotalLiabilities: () => number;

  /**
   * Get net worth (assets - liabilities).
   * @returns Net worth
   */
  getNetWorth: () => number;

  /**
   * Get account summary.
   * @returns Account summary
   */
  getAccountSummary: () => AccountSummary;

  /**
   * Check if account has linked transactions.
   * @param id - Account ID
   * @returns Boolean (Note: actual check requires expense store)
   */
  hasLinkedTransactions: (id: string) => boolean;

  // State
  /**
   * Set loading state.
   */
  setLoading: (isLoading: boolean) => void;

  /**
   * Reset store to initial state.
   */
  reset: () => void;
}

/**
 * Initial state.
 */
const initialState: AccountState = {
  accounts: {},
  accountIds: [],
  isLoading: false,
  selectedAccountId: null,
  lastModified: null,
};

// ============================================================================
// Store Subscriptions
// ============================================================================

const subscriptions: readonly StoreSubscription[] = [
  // Handle expense added - subtract from account
  {
    event: 'EXPENSE_ADDED',
    handler: (payload: unknown, get, set) => {
      const expensePayload = payload as ExpenseAddedPayload;
      const state = get() as AccountState & AccountActions;
      const account = state.accounts[expensePayload.expense.accountId];

      if (account) {
        const newBalance = account.balance - expensePayload.expense.amount;
        const now = new Date().toISOString() as ISODateString;

        set({
          accounts: {
            ...state.accounts,
            [account.id]: {
              ...account,
              balance: newBalance,
              updatedAt: now,
            },
          },
          lastModified: Date.now() as Timestamp,
        });
      }
    },
  },
  // Handle expense updated - adjust balance if amount or account changed
  {
    event: 'EXPENSE_UPDATED',
    handler: (payload: unknown, get, set) => {
      const expensePayload = payload as ExpenseUpdatedPayload;
      const state = get() as AccountState & AccountActions;
      const now = new Date().toISOString() as ISODateString;

      const updates: Record<string, Account> = { ...state.accounts };

      if (expensePayload.accountChanged) {
        // Add back to old account
        const oldAccount = updates[expensePayload.previousExpense.accountId];
        if (oldAccount) {
          updates[oldAccount.id] = {
            ...oldAccount,
            balance: oldAccount.balance + expensePayload.previousExpense.amount,
            updatedAt: now,
          };
        }

        // Subtract from new account
        const newAccount = updates[expensePayload.expense.accountId];
        if (newAccount) {
          updates[newAccount.id] = {
            ...newAccount,
            balance: newAccount.balance - expensePayload.expense.amount,
            updatedAt: now,
          };
        }
      } else if (expensePayload.amountDiff !== 0) {
        // Same account, just amount changed
        const account = updates[expensePayload.expense.accountId];
        if (account) {
          updates[account.id] = {
            ...account,
            balance: account.balance - expensePayload.amountDiff,
            updatedAt: now,
          };
        }
      }

      set({
        accounts: updates,
        lastModified: Date.now() as Timestamp,
      });
    },
  },
  // Handle expense deleted - add back to account
  {
    event: 'EXPENSE_DELETED',
    handler: (payload: unknown, get, set) => {
      const expensePayload = payload as ExpenseDeletedPayload;
      const state = get() as AccountState & AccountActions;
      const account = state.accounts[expensePayload.expense.accountId];

      if (account) {
        const newBalance = account.balance + expensePayload.expense.amount;
        const now = new Date().toISOString() as ISODateString;

        set({
          accounts: {
            ...state.accounts,
            [account.id]: {
              ...account,
              balance: newBalance,
              updatedAt: now,
            },
          },
          lastModified: Date.now() as Timestamp,
        });
      }
    },
  },
  // Handle income added - add to account
  {
    event: 'INCOME_ADDED',
    handler: (payload: unknown, get, set) => {
      const incomePayload = payload as { income: { accountId: string; amount: number } };
      const state = get() as AccountState & AccountActions;
      const account = state.accounts[incomePayload.income.accountId];

      if (account) {
        const newBalance = account.balance + incomePayload.income.amount;
        const now = new Date().toISOString() as ISODateString;

        set({
          accounts: {
            ...state.accounts,
            [account.id]: {
              ...account,
              balance: newBalance,
              updatedAt: now,
            },
          },
          lastModified: Date.now() as Timestamp,
        });
      }
    },
  },
  // Handle income deleted - subtract from account
  {
    event: 'INCOME_DELETED',
    handler: (payload: unknown, get, set) => {
      const incomePayload = payload as { income: { accountId: string; amount: number } };
      const state = get() as AccountState & AccountActions;
      const account = state.accounts[incomePayload.income.accountId];

      if (account) {
        const newBalance = account.balance - incomePayload.income.amount;
        const now = new Date().toISOString() as ISODateString;

        set({
          accounts: {
            ...state.accounts,
            [account.id]: {
              ...account,
              balance: newBalance,
              updatedAt: now,
            },
          },
          lastModified: Date.now() as Timestamp,
        });
      }
    },
  },
];

// ============================================================================
// Store Creation
// ============================================================================

/**
 * Account store hook.
 *
 * @example
 * ```tsx
 * const { accounts, addAccount, getTotalBalance } = useAccountStore();
 *
 * // Add account
 * const id = addAccount({
 *   name: 'Savings',
 *   type: 'savings',
 *   balance: 10000
 * });
 *
 * // Get total balance
 * const total = getTotalBalance();
 * ```
 */
export const useAccountStore = createAppStore<AccountState, AccountActions>({
  name: 'accounts',
  initialState,
  actions: (set, get, emit) => ({
    // CRUD Operations
    addAccount: (data: CreateAccountDTO): string => {
      const id = generateAccountId();
      const now = new Date().toISOString() as ISODateString;
      const state = get();

      const account: Account = {
        id,
        name: data.name,
        type: data.type,
        balance: data.balance ?? 0,
        currency: data.currency ?? DEFAULT_SETTINGS.currency,
        creditLimit: data.creditLimit ?? null,
        dueDate: data.dueDate ?? null,
        bankName: data.bankName ?? null,
        last4Digits: data.last4Digits ?? null,
        color: data.color ?? getDefaultAccountColor(data.type),
        icon: data.icon ?? getDefaultAccountIcon(data.type),
        isActive: data.isActive ?? true,
        includeInTotal: data.includeInTotal ?? true,
        sortOrder: state.accountIds.length,
        createdAt: now,
        updatedAt: now,
        deletedAt: null,
      };

      set({
        accounts: { ...state.accounts, [id]: account },
        accountIds: [...state.accountIds, id],
        lastModified: Date.now() as Timestamp,
      });

      emit('ACCOUNT_CREATED', { account: { id, name: account.name, type: account.type } });

      return id;
    },

    updateAccount: (id: string, data: UpdateAccountDTO): void => {
      const state = get();
      const account = state.accounts[id];
      if (!account) return;

      const now = new Date().toISOString() as ISODateString;

      const updatedAccount: Account = {
        ...account,
        ...data,
        updatedAt: now,
      };

      set({
        accounts: { ...state.accounts, [id]: updatedAccount },
        lastModified: Date.now() as Timestamp,
      });

      emit('ACCOUNT_UPDATED', { account: { id, name: updatedAccount.name } });
    },

    deleteAccount: (id: string): boolean => {
      const state = get();
      const account = state.accounts[id];
      if (!account) return false;

      // Check for linked transactions (basic check - actual implementation might query expense store)
      // For now, allow deletion but emit warning event

      const { [id]: removed, ...remainingAccounts } = state.accounts;
      const newIds = state.accountIds.filter((accId) => accId !== id);

      set({
        accounts: remainingAccounts,
        accountIds: newIds,
        selectedAccountId: state.selectedAccountId === id ? null : state.selectedAccountId,
        lastModified: Date.now() as Timestamp,
      });

      emit('ACCOUNT_DELETED', { account: { id, name: account.name, balance: account.balance } });

      return true;
    },

    // Balance Operations
    updateBalance: (
      id: string,
      amount: number,
      operation: BalanceOperation,
      reason: BalanceChangeReason = 'adjustment',
      referenceId?: string
    ): void => {
      const state = get();
      const account = state.accounts[id];
      if (!account) return;

      const previousBalance = account.balance;
      let newBalance: number;

      switch (operation) {
        case 'add':
          newBalance = previousBalance + amount;
          break;
        case 'subtract':
          newBalance = previousBalance - amount;
          break;
        case 'set':
          newBalance = amount;
          break;
        default:
          return;
      }

      const now = new Date().toISOString() as ISODateString;

      set({
        accounts: {
          ...state.accounts,
          [id]: {
            ...account,
            balance: newBalance,
            updatedAt: now,
          },
        },
        lastModified: Date.now() as Timestamp,
      });

      const payload: AccountBalanceChangedPayload = {
        accountId: id,
        previousBalance,
        newBalance,
        difference: newBalance - previousBalance,
        reason,
      };
      emit('ACCOUNT_BALANCE_CHANGED', payload);
    },

    transferBetweenAccounts: (transfer: AccountTransfer): void => {
      const state = get();
      const fromAccount = state.accounts[transfer.fromAccountId];
      const toAccount = state.accounts[transfer.toAccountId];

      if (!fromAccount || !toAccount) return;

      const now = new Date().toISOString() as ISODateString;
      const fromNewBalance = fromAccount.balance - transfer.amount;
      const toNewBalance = toAccount.balance + transfer.amount;

      set({
        accounts: {
          ...state.accounts,
          [transfer.fromAccountId]: {
            ...fromAccount,
            balance: fromNewBalance,
            updatedAt: now,
          },
          [transfer.toAccountId]: {
            ...toAccount,
            balance: toNewBalance,
            updatedAt: now,
          },
        },
        lastModified: Date.now() as Timestamp,
      });

      // Emit events for both accounts
      emit('ACCOUNT_BALANCE_CHANGED', {
        accountId: transfer.fromAccountId,
        previousBalance: fromAccount.balance,
        newBalance: fromNewBalance,
        difference: -transfer.amount,
        reason: 'transfer',
      });

      emit('ACCOUNT_BALANCE_CHANGED', {
        accountId: transfer.toAccountId,
        previousBalance: toAccount.balance,
        newBalance: toNewBalance,
        difference: transfer.amount,
        reason: 'transfer',
      });

      emit('ACCOUNT_TRANSFERRED', {
        fromAccountId: transfer.fromAccountId,
        toAccountId: transfer.toAccountId,
        amount: transfer.amount,
        date: transfer.date,
      });
    },

    adjustBalance: (id: string, newBalance: number, _notes?: string): void => {
      get().updateBalance(id, newBalance, 'set', 'adjustment');
    },

    // Selection & Ordering
    selectAccount: (id: string | null): void => {
      set({ selectedAccountId: id });
    },

    reorderAccounts: (orderedIds: string[]): void => {
      const state = get();
      const now = new Date().toISOString() as ISODateString;

      // Update sortOrder for each account
      const updatedAccounts = { ...state.accounts };
      orderedIds.forEach((id, index) => {
        if (updatedAccounts[id]) {
          updatedAccounts[id] = {
            ...updatedAccounts[id],
            sortOrder: index,
            updatedAt: now,
          };
        }
      });

      set({
        accounts: updatedAccounts,
        accountIds: orderedIds,
        lastModified: Date.now() as Timestamp,
      });
    },

    // Getters
    getAccountById: (id: string): Account | undefined => {
      return get().accounts[id];
    },

    getAllAccounts: (): Account[] => {
      const state = get();
      return state.accountIds
        .map((id) => state.accounts[id])
        .filter((acc): acc is Account => acc !== undefined)
        .sort((a, b) => a.sortOrder - b.sortOrder);
    },

    getActiveAccounts: (): Account[] => {
      return get()
        .getAllAccounts()
        .filter((acc) => acc.isActive);
    },

    getAccountsByType: (type: AccountType): Account[] => {
      return get()
        .getAllAccounts()
        .filter((acc) => acc.type === type);
    },

    getTotalBalance: (includeInactive: boolean = false): number => {
      const accounts = includeInactive
        ? get().getAllAccounts()
        : get().getActiveAccounts();

      return accounts
        .filter((acc) => acc.includeInTotal)
        .reduce((sum, acc) => sum + acc.balance, 0);
    },

    getTotalAssets: (): number => {
      return get()
        .getActiveAccounts()
        .filter((acc) => !isLiabilityAccount(acc.type) && acc.includeInTotal)
        .reduce((sum, acc) => sum + Math.max(0, acc.balance), 0);
    },

    getTotalLiabilities: (): number => {
      return get()
        .getActiveAccounts()
        .filter((acc) => isLiabilityAccount(acc.type) && acc.includeInTotal)
        .reduce((sum, acc) => sum + Math.abs(Math.min(0, acc.balance)), 0);
    },

    getNetWorth: (): number => {
      return get().getTotalAssets() - get().getTotalLiabilities();
    },

    getAccountSummary: (): AccountSummary => {
      const allAccounts = get().getAllAccounts();
      const activeAccounts = allAccounts.filter((acc) => acc.isActive);

      const byType: AccountTypeSummary[] = [];
      const typeGroups = new Map<AccountType, Account[]>();

      for (const acc of activeAccounts) {
        const existing = typeGroups.get(acc.type) ?? [];
        typeGroups.set(acc.type, [...existing, acc]);
      }

      for (const [type, accounts] of typeGroups) {
        byType.push({
          type,
          count: accounts.length,
          totalBalance: accounts.reduce((sum, acc) => sum + acc.balance, 0),
          accounts: accounts.map((acc) => acc.id),
        });
      }

      return {
        totalBalance: get().getTotalBalance(),
        totalAssets: get().getTotalAssets(),
        totalLiabilities: get().getTotalLiabilities(),
        netWorth: get().getNetWorth(),
        accountCount: allAccounts.length,
        activeAccountCount: activeAccounts.length,
        byType,
      };
    },

    hasLinkedTransactions: (_id: string): boolean => {
      // This would typically query the expense store
      // For now, return false - actual implementation would use cross-store communication
      return false;
    },

    // State
    setLoading: (isLoading: boolean): void => {
      set({ isLoading });
    },

    reset: (): void => {
      set(initialState);
      emit('STORE_RESET', { storeName: 'accounts' });
    },
  }),

  persist: createPersistConfig<AccountState>(STORE_KEYS.accounts, {
    version: 1,
    partialize: (state) => ({
      accounts: state.accounts,
      accountIds: state.accountIds,
      lastModified: state.lastModified,
    }),
    merge: (persisted, current) => ({
      ...current,
      accounts: persisted.accounts ?? {},
      accountIds: persisted.accountIds ?? [],
      lastModified: persisted.lastModified ?? null,
    }),
  }),

  subscriptions,
  dependencies: ['featureFlags', 'settings'],
});

// ============================================================================
// Types Export
// ============================================================================

export type AccountStore = AccountState & AccountActions;
