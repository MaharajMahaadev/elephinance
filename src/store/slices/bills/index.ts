/**
 * Bill Store Module.
 * Central export point for bill functionality.
 */

// Types
export type {
  CreateBillDTO,
  UpdateBillDTO,
  CreateBillPaymentDTO,
  BillWithMeta,
  BillCategoryTotal,
  BillPaymentSummary,
  MonthlyBillsSummary,
  UpcomingBill,
} from './types';

export {
  DEFAULT_BILL_REMINDER_DAYS,
  generateBillId,
  generateBillPaymentId,
  calculateNextDueDate,
  calculateDaysUntilDue,
  isBillDueSoon,
  isBillOverdue,
  wasPaidThisMonth,
  getEffectiveAmount,
  formatBillAmount,
  validateBillData,
} from './types';

// Store
export {
  useBillStore,
  type BillState,
  type BillActions,
  type BillStore,
} from './useBillStore';

// Selectors
export {
  // Basic selectors
  selectBills,
  selectBillIds,
  selectPayments,
  selectBillIsLoading,
  selectSelectedBillId,
  selectBillHasHydrated,
  // Computed selectors
  selectAllBills,
  selectBillCount,
  selectSelectedBill,
  selectBillById,
  selectBillsByCategory,
  selectBillsByAccount,
  // Due date selectors
  selectUpcomingBills,
  selectUpcomingBillCount,
  selectOverdueBills,
  selectOverdueBillCount,
  selectBillsDueSoon,
  // Payment status selectors
  selectPaidBillsThisMonth,
  selectPaidBillCountThisMonth,
  selectUnpaidBillsThisMonth,
  selectAutopayBills,
  // Cost selectors
  selectMonthlyBillsTotal,
  selectTotalPaidThisMonth,
  selectMonthlyBillsSummary,
  // Payment selectors
  selectPaymentById,
  selectBillPaymentHistory,
  selectBillPaymentSummary,
  // Hooks
  useSelectAllBills,
  useSelectBillCount,
  useSelectSelectedBill,
  useSelectBillById,
  useSelectBillsByCategory,
  useSelectBillsByAccount,
  useSelectUpcomingBills,
  useSelectUpcomingBillCount,
  useSelectOverdueBills,
  useSelectOverdueBillCount,
  useSelectBillsDueSoon,
  useSelectPaidBillsThisMonth,
  useSelectUnpaidBillsThisMonth,
  useSelectAutopayBills,
  useSelectMonthlyBillsTotal,
  useSelectTotalPaidThisMonth,
  useSelectMonthlyBillsSummary,
  useSelectBillPaymentHistory,
  useSelectBillLoading,
  useSelectBillHydrated,
} from './selectors';
