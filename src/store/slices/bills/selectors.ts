/**
 * Bill Selectors for Elephinance.
 * Memoized selectors for accessing bill state.
 */

import type { Bill, BillPayment, BaseStoreState } from '../../../types';
import {
  useBillStore,
  type BillState,
  type BillActions,
} from './useBillStore';
import type { MonthlyBillsSummary, UpcomingBill, BillPaymentSummary } from './types';
import {
  calculateDaysUntilDue,
  calculateNextDueDate,
  isBillDueSoon,
  isBillOverdue,
  wasPaidThisMonth,
  getEffectiveAmount,
} from './types';

// ============================================================================
// Types
// ============================================================================

type BillStoreState = BillState & BillActions & BaseStoreState;
type Selector<T> = (state: BillStoreState) => T;

// ============================================================================
// Basic State Selectors
// ============================================================================

/**
 * Select all bills record.
 */
export const selectBills: Selector<Record<string, Bill>> = (state) => state.bills;

/**
 * Select bill IDs array.
 */
export const selectBillIds: Selector<readonly string[]> = (state) => state.billIds;

/**
 * Select all payments record.
 */
export const selectPayments: Selector<Record<string, BillPayment>> = (state) => state.payments;

/**
 * Select loading state.
 */
export const selectBillIsLoading: Selector<boolean> = (state) => state.isLoading;

/**
 * Select selected bill ID.
 */
export const selectSelectedBillId: Selector<string | null> = (state) => state.selectedBillId;

/**
 * Select hydration status.
 */
export const selectBillHasHydrated: Selector<boolean> = (state) => state._hasHydrated;

// ============================================================================
// Computed Selectors
// ============================================================================

/**
 * Select all bills as array.
 */
export const selectAllBills: Selector<Bill[]> = (state) => {
  return state.billIds
    .map((id) => state.bills[id])
    .filter((bill): bill is Bill => bill !== undefined)
    .sort((a, b) => a.dueDay - b.dueDay);
};

/**
 * Select total bill count.
 */
export const selectBillCount: Selector<number> = (state) => {
  return state.billIds.length;
};

/**
 * Select selected bill.
 */
export const selectSelectedBill: Selector<Bill | null> = (state) => {
  if (!state.selectedBillId) return null;
  return state.bills[state.selectedBillId] ?? null;
};

/**
 * Create selector for bill by ID.
 */
export function selectBillById(id: string): Selector<Bill | undefined> {
  return (state) => state.bills[id];
}

/**
 * Select bills by category.
 */
export function selectBillsByCategory(categoryId: string): Selector<Bill[]> {
  return (state) => {
    return state.billIds
      .map((id) => state.bills[id])
      .filter(
        (bill): bill is Bill =>
          bill !== undefined && bill.categoryId === categoryId
      );
  };
}

/**
 * Select bills by account.
 */
export function selectBillsByAccount(accountId: string): Selector<Bill[]> {
  return (state) => {
    return state.billIds
      .map((id) => state.bills[id])
      .filter(
        (bill): bill is Bill =>
          bill !== undefined && bill.accountId === accountId
      );
  };
}

// ============================================================================
// Due Date Selectors
// ============================================================================

/**
 * Select upcoming bills (within 7 days, unpaid).
 */
export const selectUpcomingBills: Selector<UpcomingBill[]> = (state) => {
  return state.billIds
    .map((id) => state.bills[id])
    .filter(
      (bill): bill is Bill =>
        bill !== undefined &&
        isBillDueSoon(bill.dueDay, 7) &&
        !wasPaidThisMonth(bill.lastPaidDate)
    )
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
};

/**
 * Select upcoming bill count.
 */
export const selectUpcomingBillCount: Selector<number> = (state) => {
  return state.billIds.filter((id) => {
    const bill = state.bills[id];
    return (
      bill &&
      isBillDueSoon(bill.dueDay, 7) &&
      !wasPaidThisMonth(bill.lastPaidDate)
    );
  }).length;
};

/**
 * Select overdue bills.
 */
export const selectOverdueBills: Selector<Bill[]> = (state) => {
  return state.billIds
    .map((id) => state.bills[id])
    .filter(
      (bill): bill is Bill =>
        bill !== undefined && isBillOverdue(bill.dueDay, bill.lastPaidDate)
    );
};

/**
 * Select overdue bill count.
 */
export const selectOverdueBillCount: Selector<number> = (state) => {
  return state.billIds.filter((id) => {
    const bill = state.bills[id];
    return bill && isBillOverdue(bill.dueDay, bill.lastPaidDate);
  }).length;
};

/**
 * Select bills due soon (within 7 days).
 */
export const selectBillsDueSoon: Selector<Bill[]> = (state) => {
  return state.billIds
    .map((id) => state.bills[id])
    .filter(
      (bill): bill is Bill =>
        bill !== undefined &&
        isBillDueSoon(bill.dueDay, 7) &&
        !wasPaidThisMonth(bill.lastPaidDate)
    );
};

// ============================================================================
// Payment Status Selectors
// ============================================================================

/**
 * Select bills paid this month.
 */
export const selectPaidBillsThisMonth: Selector<Bill[]> = (state) => {
  return state.billIds
    .map((id) => state.bills[id])
    .filter(
      (bill): bill is Bill =>
        bill !== undefined && wasPaidThisMonth(bill.lastPaidDate)
    );
};

/**
 * Select paid bill count this month.
 */
export const selectPaidBillCountThisMonth: Selector<number> = (state) => {
  return state.billIds.filter((id) => {
    const bill = state.bills[id];
    return bill && wasPaidThisMonth(bill.lastPaidDate);
  }).length;
};

/**
 * Select unpaid bills this month.
 */
export const selectUnpaidBillsThisMonth: Selector<Bill[]> = (state) => {
  return state.billIds
    .map((id) => state.bills[id])
    .filter(
      (bill): bill is Bill =>
        bill !== undefined && !wasPaidThisMonth(bill.lastPaidDate)
    );
};

/**
 * Select autopay bills.
 */
export const selectAutopayBills: Selector<Bill[]> = (state) => {
  return state.billIds
    .map((id) => state.bills[id])
    .filter(
      (bill): bill is Bill => bill !== undefined && bill.autoPay
    );
};

// ============================================================================
// Cost Selectors
// ============================================================================

/**
 * Select monthly bills total (expected).
 */
export const selectMonthlyBillsTotal: Selector<number> = (state) => {
  return state.billIds
    .map((id) => state.bills[id])
    .filter((bill): bill is Bill => bill !== undefined)
    .reduce((total, bill) => total + getEffectiveAmount(bill.amount, bill.estimatedAmount), 0);
};

/**
 * Select total paid this month.
 */
export const selectTotalPaidThisMonth: Selector<number> = (state) => {
  return state.getTotalPaidThisMonth();
};

/**
 * Select monthly bills summary.
 */
export const selectMonthlyBillsSummary: Selector<MonthlyBillsSummary> = (state) => {
  return state.getMonthlyBillsSummary();
};

// ============================================================================
// Payment Selectors
// ============================================================================

/**
 * Create selector for payment by ID.
 */
export function selectPaymentById(id: string): Selector<BillPayment | undefined> {
  return (state) => state.payments[id];
}

/**
 * Create selector for bill payment history.
 */
export function selectBillPaymentHistory(billId: string): Selector<BillPayment[]> {
  return (state) => {
    const paymentIds = state.paymentsByBill[billId] ?? [];
    return paymentIds
      .map((id) => state.payments[id])
      .filter((p): p is BillPayment => p !== undefined)
      .sort((a, b) => b.date.localeCompare(a.date));
  };
}

/**
 * Create selector for bill payment summary.
 */
export function selectBillPaymentSummary(billId: string): Selector<BillPaymentSummary> {
  return (state) => state.getBillPaymentSummary(billId);
}

// ============================================================================
// Selector Hooks
// ============================================================================

/**
 * Hook to select all bills.
 */
export function useSelectAllBills(): Bill[] {
  return useBillStore(selectAllBills);
}

/**
 * Hook to select bill count.
 */
export function useSelectBillCount(): number {
  return useBillStore(selectBillCount);
}

/**
 * Hook to select selected bill.
 */
export function useSelectSelectedBill(): Bill | null {
  return useBillStore(selectSelectedBill);
}

/**
 * Hook to select bill by ID.
 */
export function useSelectBillById(id: string): Bill | undefined {
  return useBillStore(selectBillById(id));
}

/**
 * Hook to select bills by category.
 */
export function useSelectBillsByCategory(categoryId: string): Bill[] {
  return useBillStore(selectBillsByCategory(categoryId));
}

/**
 * Hook to select bills by account.
 */
export function useSelectBillsByAccount(accountId: string): Bill[] {
  return useBillStore(selectBillsByAccount(accountId));
}

/**
 * Hook to select upcoming bills.
 */
export function useSelectUpcomingBills(): UpcomingBill[] {
  return useBillStore(selectUpcomingBills);
}

/**
 * Hook to select upcoming bill count.
 */
export function useSelectUpcomingBillCount(): number {
  return useBillStore(selectUpcomingBillCount);
}

/**
 * Hook to select overdue bills.
 */
export function useSelectOverdueBills(): Bill[] {
  return useBillStore(selectOverdueBills);
}

/**
 * Hook to select overdue bill count.
 */
export function useSelectOverdueBillCount(): number {
  return useBillStore(selectOverdueBillCount);
}

/**
 * Hook to select bills due soon.
 */
export function useSelectBillsDueSoon(): Bill[] {
  return useBillStore(selectBillsDueSoon);
}

/**
 * Hook to select paid bills this month.
 */
export function useSelectPaidBillsThisMonth(): Bill[] {
  return useBillStore(selectPaidBillsThisMonth);
}

/**
 * Hook to select unpaid bills this month.
 */
export function useSelectUnpaidBillsThisMonth(): Bill[] {
  return useBillStore(selectUnpaidBillsThisMonth);
}

/**
 * Hook to select autopay bills.
 */
export function useSelectAutopayBills(): Bill[] {
  return useBillStore(selectAutopayBills);
}

/**
 * Hook to select monthly bills total.
 */
export function useSelectMonthlyBillsTotal(): number {
  return useBillStore(selectMonthlyBillsTotal);
}

/**
 * Hook to select total paid this month.
 */
export function useSelectTotalPaidThisMonth(): number {
  return useBillStore(selectTotalPaidThisMonth);
}

/**
 * Hook to select monthly bills summary.
 */
export function useSelectMonthlyBillsSummary(): MonthlyBillsSummary {
  return useBillStore(selectMonthlyBillsSummary);
}

/**
 * Hook to select bill payment history.
 */
export function useSelectBillPaymentHistory(billId: string): BillPayment[] {
  return useBillStore(selectBillPaymentHistory(billId));
}

/**
 * Hook to select loading state.
 */
export function useSelectBillLoading(): boolean {
  return useBillStore(selectBillIsLoading);
}

/**
 * Hook to select hydration status.
 */
export function useSelectBillHydrated(): boolean {
  return useBillStore(selectBillHasHydrated);
}
