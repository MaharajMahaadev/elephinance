/**
 * Bill Store for Elephinance.
 * Manages bills with payment tracking and due date reminders.
 */

import type {
  Bill,
  BillPayment,
  ISODateString,
  Timestamp,
  StoreSubscription,
} from '../../../types';
import { createAppStore, createPersistConfig } from '../../core/createStore';
import { STORE_KEYS } from '../../storage/storageKeys';
import type {
  CreateBillDTO,
  UpdateBillDTO,
  CreateBillPaymentDTO,
  BillCategoryTotal,
  BillPaymentSummary,
  MonthlyBillsSummary,
  UpcomingBill,
} from './types';
import {
  generateBillId,
  generateBillPaymentId,
  getTodayDate,
  calculateNextDueDate,
  calculateDaysUntilDue,
  isBillDueSoon,
  isBillOverdue,
  wasPaidThisMonth,
  getEffectiveAmount,
  DEFAULT_BILL_REMINDER_DAYS,
} from './types';

// ============================================================================
// Types
// ============================================================================

/**
 * Bill store state.
 */
export interface BillState {
  /** All bills indexed by ID */
  readonly bills: Record<string, Bill>;
  /** Ordered list of bill IDs */
  readonly billIds: readonly string[];
  /** All bill payments indexed by ID */
  readonly payments: Record<string, BillPayment>;
  /** Payment IDs grouped by bill ID */
  readonly paymentsByBill: Record<string, readonly string[]>;
  /** Whether bills are being loaded */
  readonly isLoading: boolean;
  /** Selected bill ID */
  readonly selectedBillId: string | null;
  /** Last modified timestamp */
  readonly lastModified: Timestamp | null;
}

/**
 * Bill store actions.
 */
export interface BillActions {
  // CRUD Operations
  /**
   * Add a new bill.
   * @param data - Bill data
   * @returns The new bill ID
   */
  addBill: (data: CreateBillDTO) => string;

  /**
   * Update an existing bill.
   * @param id - Bill ID
   * @param data - Updated data
   */
  updateBill: (id: string, data: UpdateBillDTO) => void;

  /**
   * Delete a bill permanently.
   * @param id - Bill ID
   */
  deleteBill: (id: string) => void;

  // Payment Operations
  /**
   * Record a bill payment.
   * @param billId - Bill ID
   * @param payment - Payment data
   * @returns The new payment ID
   */
  payBill: (billId: string, payment: CreateBillPaymentDTO) => string;

  /**
   * Delete a payment.
   * @param paymentId - Payment ID
   */
  deletePayment: (paymentId: string) => void;

  // Selection
  /**
   * Select a bill.
   * @param id - Bill ID or null to clear
   */
  selectBill: (id: string | null) => void;

  // Getters
  /**
   * Get bill by ID.
   * @param id - Bill ID
   * @returns Bill or undefined
   */
  getBillById: (id: string) => Bill | undefined;

  /**
   * Get all bills.
   * @returns Array of bills
   */
  getAllBills: () => Bill[];

  /**
   * Get bills by category.
   * @param categoryId - Category ID
   * @returns Array of bills
   */
  getBillsByCategory: (categoryId: string) => Bill[];

  /**
   * Get bills by account.
   * @param accountId - Account ID
   * @returns Array of bills
   */
  getBillsByAccount: (accountId: string) => Bill[];

  /**
   * Get upcoming bills within specified days.
   * @param days - Number of days ahead
   * @returns Array of upcoming bills
   */
  getUpcomingBills: (days: number) => UpcomingBill[];

  /**
   * Get overdue bills.
   * @returns Array of bills
   */
  getOverdueBills: () => Bill[];

  /**
   * Get bills due soon (within 7 days).
   * @returns Array of bills
   */
  getBillsDueSoon: () => Bill[];

  /**
   * Get bills paid this month.
   * @returns Array of bills
   */
  getPaidBillsThisMonth: () => Bill[];

  /**
   * Get unpaid bills this month.
   * @returns Array of bills
   */
  getUnpaidBillsThisMonth: () => Bill[];

  /**
   * Get autopay bills.
   * @returns Array of bills
   */
  getAutopayBills: () => Bill[];

  // Payment History
  /**
   * Get payment by ID.
   * @param id - Payment ID
   * @returns Payment or undefined
   */
  getPaymentById: (id: string) => BillPayment | undefined;

  /**
   * Get payment history for a bill.
   * @param billId - Bill ID
   * @returns Array of payments
   */
  getBillPaymentHistory: (billId: string) => BillPayment[];

  /**
   * Get all payments.
   * @returns Array of payments
   */
  getAllPayments: () => BillPayment[];

  /**
   * Get payments by date range.
   * @param start - Start date
   * @param end - End date
   * @returns Array of payments
   */
  getPaymentsByDateRange: (start: ISODateString, end: ISODateString) => BillPayment[];

  // Analytics
  /**
   * Get monthly bills total (expected).
   * @returns Total amount
   */
  getMonthlyBillsTotal: () => number;

  /**
   * Get total paid this month.
   * @returns Total amount
   */
  getTotalPaidThisMonth: () => number;

  /**
   * Get category totals.
   * @returns Array of category totals
   */
  getCategoryTotals: () => BillCategoryTotal[];

  /**
   * Get bill payment summary.
   * @param billId - Bill ID
   * @returns Payment summary
   */
  getBillPaymentSummary: (billId: string) => BillPaymentSummary;

  /**
   * Get monthly bills summary.
   * @returns Monthly summary
   */
  getMonthlyBillsSummary: () => MonthlyBillsSummary;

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
const initialState: BillState = {
  bills: {},
  billIds: [],
  payments: {},
  paymentsByBill: {},
  isLoading: false,
  selectedBillId: null,
  lastModified: null,
};

// ============================================================================
// Store Subscriptions
// ============================================================================

const subscriptions: readonly StoreSubscription[] = [
  // Handle currency changes
  {
    event: 'CURRENCY_CHANGED',
    handler: (_payload, _get, set) => {
      set({ selectedBillId: null });
    },
  },
];

// ============================================================================
// Store Creation
// ============================================================================

/**
 * Bill store hook.
 *
 * @example
 * ```tsx
 * const { bills, addBill, payBill, getUpcomingBills } = useBillStore();
 *
 * // Add bill
 * const id = addBill({
 *   name: 'Electricity',
 *   estimatedAmount: 2500,
 *   isVariable: true,
 *   dueDay: 15,
 *   categoryId: 'utilities'
 * });
 *
 * // Pay bill
 * payBill(id, { amount: 2450, accountId: 'acc_123' });
 *
 * // Get upcoming bills
 * const upcoming = getUpcomingBills(7);
 * ```
 */
export const useBillStore = createAppStore<BillState, BillActions>({
  name: 'bills',
  initialState,
  actions: (set, get, emit) => ({
    // CRUD Operations
    addBill: (data: CreateBillDTO): string => {
      const id = generateBillId();
      const now = new Date().toISOString() as ISODateString;
      const state = get();

      const bill: Bill = {
        id,
        name: data.name,
        amount: data.amount ?? null,
        estimatedAmount: data.estimatedAmount ?? null,
        isVariable: data.isVariable ?? (data.amount === undefined),
        dueDay: data.dueDay,
        categoryId: data.categoryId,
        accountId: data.accountId ?? null,
        reminderDays: data.reminderDays ?? [...DEFAULT_BILL_REMINDER_DAYS],
        autoPay: data.autoPay ?? false,
        lastPaidDate: null,
        lastPaidAmount: null,
        notes: data.notes ?? null,
        createdAt: now,
        updatedAt: now,
      };

      set({
        bills: { ...state.bills, [id]: bill },
        billIds: [...state.billIds, id],
        paymentsByBill: { ...state.paymentsByBill, [id]: [] },
        lastModified: Date.now() as Timestamp,
      });

      emit('BILL_CREATED', {
        bill: {
          id,
          name: bill.name,
          amount: bill.amount,
          dueDay: bill.dueDay,
        },
      });

      return id;
    },

    updateBill: (id: string, data: UpdateBillDTO): void => {
      const state = get();
      const bill = state.bills[id];
      if (!bill) return;

      const now = new Date().toISOString() as ISODateString;

      const updatedBill: Bill = {
        ...bill,
        ...data,
        updatedAt: now,
      };

      set({
        bills: { ...state.bills, [id]: updatedBill },
        lastModified: Date.now() as Timestamp,
      });

      emit('BILL_UPDATED', {
        bill: {
          id,
          name: updatedBill.name,
        },
      });
    },

    deleteBill: (id: string): void => {
      const state = get();
      const bill = state.bills[id];
      if (!bill) return;

      // Remove bill
      const { [id]: removed, ...remainingBills } = state.bills;
      const newBillIds = state.billIds.filter((billId) => billId !== id);

      // Remove associated payments
      const paymentIds = state.paymentsByBill[id] ?? [];
      const newPayments = { ...state.payments };
      for (const paymentId of paymentIds) {
        delete newPayments[paymentId];
      }

      const { [id]: removedPayments, ...remainingPaymentsByBill } = state.paymentsByBill;

      set({
        bills: remainingBills,
        billIds: newBillIds,
        payments: newPayments,
        paymentsByBill: remainingPaymentsByBill,
        selectedBillId: state.selectedBillId === id ? null : state.selectedBillId,
        lastModified: Date.now() as Timestamp,
      });

      emit('BILL_DELETED', {
        bill: {
          id,
          name: bill.name,
        },
      });
    },

    // Payment Operations
    payBill: (billId: string, payment: CreateBillPaymentDTO): string => {
      const state = get();
      const bill = state.bills[billId];
      if (!bill) return '';

      const paymentId = generateBillPaymentId();
      const now = new Date().toISOString() as ISODateString;
      const paymentDate = payment.date ?? getTodayDate();

      const billPayment: BillPayment = {
        id: paymentId,
        billId,
        amount: payment.amount,
        date: paymentDate,
        accountId: payment.accountId,
        notes: payment.notes ?? null,
        createdAt: now,
      };

      // Update bill's last paid info
      const updatedBill: Bill = {
        ...bill,
        lastPaidDate: paymentDate,
        lastPaidAmount: payment.amount,
        updatedAt: now,
      };

      const existingPaymentIds = state.paymentsByBill[billId] ?? [];

      set({
        bills: { ...state.bills, [billId]: updatedBill },
        payments: { ...state.payments, [paymentId]: billPayment },
        paymentsByBill: {
          ...state.paymentsByBill,
          [billId]: [...existingPaymentIds, paymentId],
        },
        lastModified: Date.now() as Timestamp,
      });

      emit('BILL_PAID', {
        bill: {
          id: billId,
          name: bill.name,
        },
        payment: {
          id: paymentId,
          amount: payment.amount,
          accountId: payment.accountId,
          date: paymentDate,
        },
      });

      return paymentId;
    },

    deletePayment: (paymentId: string): void => {
      const state = get();
      const payment = state.payments[paymentId];
      if (!payment) return;

      const { [paymentId]: removed, ...remainingPayments } = state.payments;

      // Update paymentsByBill
      const newPaymentsByBill = { ...state.paymentsByBill };
      const billPayments = newPaymentsByBill[payment.billId] ?? [];
      newPaymentsByBill[payment.billId] = billPayments.filter((id) => id !== paymentId);

      // If this was the last payment, update bill's last paid info
      const bill = state.bills[payment.billId];
      let updatedBills = state.bills;
      if (bill) {
        const remainingBillPayments = newPaymentsByBill[payment.billId]
          .map((id) => remainingPayments[id])
          .filter(Boolean)
          .sort((a, b) => b.date.localeCompare(a.date));

        const lastPayment = remainingBillPayments[0];
        updatedBills = {
          ...state.bills,
          [payment.billId]: {
            ...bill,
            lastPaidDate: lastPayment?.date ?? null,
            lastPaidAmount: lastPayment?.amount ?? null,
            updatedAt: new Date().toISOString() as ISODateString,
          },
        };
      }

      set({
        bills: updatedBills,
        payments: remainingPayments,
        paymentsByBill: newPaymentsByBill,
        lastModified: Date.now() as Timestamp,
      });
    },

    // Selection
    selectBill: (id: string | null): void => {
      set({ selectedBillId: id });
    },

    // Getters
    getBillById: (id: string): Bill | undefined => {
      return get().bills[id];
    },

    getAllBills: (): Bill[] => {
      const state = get();
      return state.billIds
        .map((id) => state.bills[id])
        .filter(Boolean)
        .sort((a, b) => a.dueDay - b.dueDay);
    },

    getBillsByCategory: (categoryId: string): Bill[] => {
      return get()
        .getAllBills()
        .filter((bill) => bill.categoryId === categoryId);
    },

    getBillsByAccount: (accountId: string): Bill[] => {
      return get()
        .getAllBills()
        .filter((bill) => bill.accountId === accountId);
    },

    getUpcomingBills: (days: number): UpcomingBill[] => {
      return get()
        .getAllBills()
        .filter((bill) => isBillDueSoon(bill.dueDay, days) && !wasPaidThisMonth(bill.lastPaidDate))
        .map((bill) => ({
          billId: bill.id,
          name: bill.name,
          amount: bill.amount,
          estimatedAmount: bill.estimatedAmount,
          dueDate: calculateNextDueDate(bill.dueDay),
          daysUntil: calculateDaysUntilDue(bill.dueDay),
          isAutoPay: bill.autoPay,
        }))
        .sort((a, b) => a.daysUntil - b.daysUntil);
    },

    getOverdueBills: (): Bill[] => {
      return get()
        .getAllBills()
        .filter((bill) => isBillOverdue(bill.dueDay, bill.lastPaidDate));
    },

    getBillsDueSoon: (): Bill[] => {
      return get()
        .getAllBills()
        .filter((bill) => isBillDueSoon(bill.dueDay, 7) && !wasPaidThisMonth(bill.lastPaidDate));
    },

    getPaidBillsThisMonth: (): Bill[] => {
      return get()
        .getAllBills()
        .filter((bill) => wasPaidThisMonth(bill.lastPaidDate));
    },

    getUnpaidBillsThisMonth: (): Bill[] => {
      return get()
        .getAllBills()
        .filter((bill) => !wasPaidThisMonth(bill.lastPaidDate));
    },

    getAutopayBills: (): Bill[] => {
      return get()
        .getAllBills()
        .filter((bill) => bill.autoPay);
    },

    // Payment History
    getPaymentById: (id: string): BillPayment | undefined => {
      return get().payments[id];
    },

    getBillPaymentHistory: (billId: string): BillPayment[] => {
      const state = get();
      const paymentIds = state.paymentsByBill[billId] ?? [];
      return paymentIds
        .map((id) => state.payments[id])
        .filter(Boolean)
        .sort((a, b) => b.date.localeCompare(a.date));
    },

    getAllPayments: (): BillPayment[] => {
      const state = get();
      return Object.values(state.payments).sort((a, b) => b.date.localeCompare(a.date));
    },

    getPaymentsByDateRange: (start: ISODateString, end: ISODateString): BillPayment[] => {
      const state = get();
      return Object.values(state.payments)
        .filter((payment) => payment.date >= start && payment.date <= end)
        .sort((a, b) => b.date.localeCompare(a.date));
    },

    // Analytics
    getMonthlyBillsTotal: (): number => {
      return get()
        .getAllBills()
        .reduce((total, bill) => total + getEffectiveAmount(bill.amount, bill.estimatedAmount), 0);
    },

    getTotalPaidThisMonth: (): number => {
      const now = new Date();
      const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)
        .toISOString()
        .split('T')[0] as ISODateString;
      const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0)
        .toISOString()
        .split('T')[0] as ISODateString;

      return get()
        .getPaymentsByDateRange(startOfMonth, endOfMonth)
        .reduce((total, payment) => total + payment.amount, 0);
    },

    getCategoryTotals: (): BillCategoryTotal[] => {
      const bills = get().getAllBills();
      const categoryMap = new Map<string, { count: number; totalAmount: number; totalEstimated: number }>();

      for (const bill of bills) {
        const existing = categoryMap.get(bill.categoryId) ?? {
          count: 0,
          totalAmount: 0,
          totalEstimated: 0,
        };

        categoryMap.set(bill.categoryId, {
          count: existing.count + 1,
          totalAmount: existing.totalAmount + (bill.amount ?? 0),
          totalEstimated: existing.totalEstimated + (bill.estimatedAmount ?? 0),
        });
      }

      return Array.from(categoryMap.entries())
        .map(([categoryId, data]) => ({
          categoryId,
          count: data.count,
          totalAmount: data.totalAmount,
          totalEstimated: data.totalEstimated,
        }))
        .sort((a, b) => (b.totalAmount + b.totalEstimated) - (a.totalAmount + a.totalEstimated));
    },

    getBillPaymentSummary: (billId: string): BillPaymentSummary => {
      const state = get();
      const bill = state.bills[billId];
      const payments = get().getBillPaymentHistory(billId);

      const totalPaid = payments.reduce((sum, p) => sum + p.amount, 0);
      const paymentCount = payments.length;

      return {
        billId,
        billName: bill?.name ?? '',
        totalPaid,
        paymentCount,
        averagePayment: paymentCount > 0 ? totalPaid / paymentCount : 0,
        lastPaymentDate: bill?.lastPaidDate ?? null,
        lastPaymentAmount: bill?.lastPaidAmount ?? null,
      };
    },

    getMonthlyBillsSummary: (): MonthlyBillsSummary => {
      const bills = get().getAllBills();
      const paidBills = get().getPaidBillsThisMonth();
      const overdueBills = get().getOverdueBills();
      const upcomingBills = get().getUpcomingBills(31);

      const totalDue = bills.reduce(
        (sum, b) => sum + getEffectiveAmount(b.amount, b.estimatedAmount),
        0
      );
      const totalPaid = get().getTotalPaidThisMonth();

      return {
        totalDue,
        totalPaid,
        totalRemaining: totalDue - totalPaid,
        billCount: bills.length,
        paidCount: paidBills.length,
        upcomingCount: upcomingBills.length,
        overdueCount: overdueBills.length,
      };
    },

    // State
    setLoading: (isLoading: boolean): void => {
      set({ isLoading });
    },

    reset: (): void => {
      set(initialState);
      emit('STORE_RESET', { storeName: 'bills' });
    },
  }),

  persist: createPersistConfig<BillState>(STORE_KEYS.bills, {
    version: 1,
    partialize: (state) => ({
      bills: state.bills,
      billIds: state.billIds,
      payments: state.payments,
      paymentsByBill: state.paymentsByBill,
      lastModified: state.lastModified,
    }),
    merge: (persisted, current) => ({
      ...current,
      bills: persisted.bills ?? {},
      billIds: persisted.billIds ?? [],
      payments: persisted.payments ?? {},
      paymentsByBill: persisted.paymentsByBill ?? {},
      lastModified: persisted.lastModified ?? null,
    }),
  }),

  subscriptions,
  dependencies: ['featureFlags', 'settings'],
});

// ============================================================================
// Types Export
// ============================================================================

export type BillStore = BillState & BillActions;
