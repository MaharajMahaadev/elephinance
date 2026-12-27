/**
 * Expense Components
 * Components for expense management functionality
 */

// AccountTabBar - Banks/Credit Cards tab navigation
export { AccountTabBar, BANK_ACCOUNT_TYPES, CREDIT_CARD_ACCOUNT_TYPES, getTabForAccountType } from './AccountTabBar';
export type { AccountTabType, AccountTabBarProps } from './AccountTabBar';

// BalanceSummaryCard - Expandable balance card with account list
export { BalanceSummaryCard } from './BalanceSummaryCard';
export type { BalanceSummaryCardProps } from './BalanceSummaryCard';

// FlowSummaryCards - Inflow/Outflow side-by-side cards
export { FlowSummaryCards } from './FlowSummaryCards';
export type { FlowSummaryCardsProps } from './FlowSummaryCards';

// PaymentModeBadge - Styled payment method badge
export { PaymentModeBadge, getPaymentMethodLabel, getPaymentMethodShortLabel, getPaymentMethodColor } from './PaymentModeBadge';
export type { PaymentModeBadgeProps } from './PaymentModeBadge';

// TransactionTypeBadge - Expense/Income type badge
export { TransactionTypeBadge, getTransactionTypeLabel, getTransactionTypeAbbr, getTransactionTypeColor } from './TransactionTypeBadge';
export type { TransactionTypeBadgeProps } from './TransactionTypeBadge';

// TransactionListItem - Enhanced transaction row with badges
export { TransactionListItem } from './TransactionListItem';
export type { TransactionListItemProps } from './TransactionListItem';

// TransactionList - Virtualized list with view mode toggle
export { TransactionList } from './TransactionList';
export type { ViewMode, TransactionSection, TransactionListProps } from './TransactionList';

// FilterSidebar - Right-side filter panel
export { FilterSidebar } from './FilterSidebar';
export type { FilterSidebarProps } from './FilterSidebar';

// ExpenseListItem - Individual expense row with swipe actions (legacy)
export { ExpenseListItem } from './ExpenseListItem';
export type { ExpenseListItemProps } from './ExpenseListItem';

// ExpenseList - Grouped expense list with sections (legacy)
export { ExpenseList } from './ExpenseList';
export type { ExpenseSection as LegacyExpenseSection, ExpenseListProps } from './ExpenseList';

// CategoryPicker - Horizontal scrollable category selector
export {
  CategoryPicker,
  CategoryGrid,
  DEFAULT_EXPENSE_CATEGORIES,
  DEFAULT_INCOME_CATEGORIES,
} from './CategoryPicker';
export type { Category, CategoryPickerProps, CategoryGridProps } from './CategoryPicker';

// PaymentMethodPicker - Payment method selection
export {
  PaymentMethodPicker,
  PaymentMethodButtonGroup,
  DEFAULT_PAYMENT_METHODS,
  ALL_PAYMENT_METHODS,
} from './PaymentMethodPicker';
export type {
  PaymentMethodOption,
  PaymentMethodPickerProps,
  PaymentMethodButtonGroupProps,
} from './PaymentMethodPicker';

// AccountPicker - Account selection dropdown
export { AccountPicker, AccountChips } from './AccountPicker';
export type { AccountPickerProps, AccountChipsProps } from './AccountPicker';

// MerchantAutocomplete - Merchant search with suggestions
export { MerchantAutocomplete } from './MerchantAutocomplete';
export type {
  MerchantSuggestion,
  MerchantAutocompleteProps,
} from './MerchantAutocomplete';

// ExpenseFilter - Filter controls
export {
  ExpenseFilter,
  FilterChips,
  DEFAULT_FILTERS,
  DATE_PRESETS,
} from './ExpenseFilter';
export type {
  DateRange,
  AmountRange,
  ExpenseFilters,
  ExpenseFilterProps,
  FilterChipsProps,
  DatePreset,
} from './ExpenseFilter';

// ExpenseForm - Add/edit expense form (legacy)
export { ExpenseForm } from './ExpenseForm';
export type { ExpenseFormData, ExpenseFormProps } from './ExpenseForm';

// TransactionForm - Unified form for expenses and income
export { TransactionForm } from './TransactionForm';
export type { TransactionFormData, TransactionFormProps } from './TransactionForm';

// PaymentSourcePicker - Payment method + Account picker
export { PaymentSourcePicker } from './PaymentSourcePicker';
export type { PaymentSourcePickerProps } from './PaymentSourcePicker';
