/**
 * Dashboard Components Barrel Export
 * Dashboard widgets and cards for Elephinance home screen
 */

// =============================================================================
// BALANCE CARD
// =============================================================================

export {
  BalanceCard,
  type BalanceCardProps,
} from './BalanceCard';

// =============================================================================
// QUICK ACTION GRID
// =============================================================================

export {
  QuickActionGrid,
  QuickActionRow,
  QuickActionChips,
  DEFAULT_QUICK_ACTIONS,
  type QuickAction,
  type QuickActionGridProps,
  type QuickActionRowProps,
  type QuickActionChipsProps,
} from './QuickActionGrid';

// =============================================================================
// BUDGET OVERVIEW
// =============================================================================

export {
  BudgetOverviewCard,
  BudgetOverviewCompact,
  type BudgetOverviewCardProps,
  type BudgetOverviewCompactProps,
} from './BudgetOverviewCard';

// =============================================================================
// RECENT TRANSACTIONS
// =============================================================================

export {
  RecentTransactionsList,
  type Transaction,
  type RecentTransactionsListProps,
} from './RecentTransactionsList';

// =============================================================================
// UPCOMING
// =============================================================================

export {
  UpcomingCard,
  UpcomingCompact,
  type UpcomingItem,
  type UpcomingCardProps,
  type UpcomingCompactProps,
} from './UpcomingCard';

// =============================================================================
// DEFAULT EXPORTS (for convenience)
// =============================================================================

export { default as BalanceCardComponent } from './BalanceCard';
export { default as QuickActionGridComponent } from './QuickActionGrid';
export { default as BudgetOverviewCardComponent } from './BudgetOverviewCard';
export { default as RecentTransactionsListComponent } from './RecentTransactionsList';
export { default as UpcomingCardComponent } from './UpcomingCard';
