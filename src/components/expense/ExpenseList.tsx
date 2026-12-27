/**
 * ExpenseList Component
 * Grouped expense list with section headers
 */

import React, { useCallback, useMemo } from 'react';
import {
  View,
  SectionList,
  StyleSheet,
  RefreshControl,
  SectionListData,
  SectionListRenderItem,
} from 'react-native';
import { IconChartBar } from '@tabler/icons-react-native';
import { useThemeColors } from '../../theme';
import { spacing } from '../../theme/tokens';
import { Text } from '../ui/Text';
import { ExpenseListItem, ExpenseListItemProps } from './ExpenseListItem';
import { EmptyState } from '../feedback/EmptyState';
import type { Expense } from '../../types';

// =============================================================================
// TYPES
// =============================================================================

export interface ExpenseSection {
  /** Section title (e.g., "Today", "Yesterday", "Feb 18") */
  title: string;
  /** Section date for grouping (ISO format) */
  date: string;
  /** Total amount for the section */
  total: number;
  /** Expenses in this section */
  data: Expense[];
}

export interface ExpenseListProps {
  /** Expenses to display */
  expenses: Expense[];
  /** Currency symbol */
  currencySymbol: string;
  /** Category data for icons/names */
  categories?: Map<string, { icon: string; name: string }>;
  /** Callback when expense is pressed */
  onExpensePress?: (expense: Expense) => void;
  /** Callback for swipe to delete */
  onDeleteExpense?: (expense: Expense) => void;
  /** Callback for swipe to edit */
  onEditExpense?: (expense: Expense) => void;
  /** Enable swipe actions */
  enableSwipe?: boolean;
  /** Refresh control */
  refreshing?: boolean;
  /** Refresh handler */
  onRefresh?: () => void;
  /** Load more handler (infinite scroll) */
  onLoadMore?: () => void;
  /** Whether more data is loading */
  isLoadingMore?: boolean;
  /** Whether there's more data to load */
  hasMore?: boolean;
  /** Empty state configuration */
  emptyTitle?: string;
  /** Empty state description */
  emptyDescription?: string;
  /** Empty state action */
  emptyAction?: { label: string; onPress: () => void };
  /** Show section totals */
  showSectionTotals?: boolean;
  /** Compact mode */
  compact?: boolean;
  /** Show time in items */
  showTime?: boolean;
}

// =============================================================================
// HELPERS
// =============================================================================

/**
 * Group expenses by date
 */
function groupExpensesByDate(expenses: Expense[]): ExpenseSection[] {
  const groups = new Map<string, Expense[]>();

  // Group by date
  expenses.forEach((expense) => {
    const date = expense.date;
    if (!groups.has(date)) {
      groups.set(date, []);
    }
    groups.get(date)!.push(expense);
  });

  // Sort groups by date (newest first)
  const sortedDates = Array.from(groups.keys()).sort((a, b) =>
    new Date(b).getTime() - new Date(a).getTime()
  );

  // Create sections
  return sortedDates.map((date) => {
    const sectionExpenses = groups.get(date)!;
    const total = sectionExpenses.reduce((sum, exp) => sum + exp.amount, 0);

    return {
      title: formatSectionTitle(date),
      date,
      total,
      data: sectionExpenses.sort((a, b) => {
        // Sort by time within the day (newest first)
        if (a.time && b.time) {
          return b.time.localeCompare(a.time);
        }
        return 0;
      }),
    };
  });
}

/**
 * Format section title from date
 */
function formatSectionTitle(dateStr: string): string {
  const date = new Date(dateStr);
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);
  const dateOnly = new Date(date.getFullYear(), date.getMonth(), date.getDate());

  if (dateOnly.getTime() === today.getTime()) return 'Today';
  if (dateOnly.getTime() === yesterday.getTime()) return 'Yesterday';

  // Check if this week
  const diffDays = Math.floor((today.getTime() - dateOnly.getTime()) / (1000 * 60 * 60 * 24));
  if (diffDays < 7) {
    return date.toLocaleDateString('en-US', { weekday: 'long' });
  }

  // Check if this year
  if (date.getFullYear() === now.getFullYear()) {
    return date.toLocaleDateString('en-US', { month: 'long', day: 'numeric' });
  }

  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

/**
 * Format currency amount
 */
function formatAmount(amount: number, symbol: string): string {
  if (amount >= 10000000) {
    return `${symbol}${(amount / 10000000).toFixed(2)}Cr`;
  }
  if (amount >= 100000) {
    return `${symbol}${(amount / 100000).toFixed(2)}L`;
  }
  return `${symbol}${amount.toLocaleString('en-IN', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  })}`;
}

// =============================================================================
// SECTION HEADER
// =============================================================================

interface SectionHeaderProps {
  title: string;
  total: number;
  currencySymbol: string;
  showTotal: boolean;
}

const SectionHeader: React.FC<SectionHeaderProps> = ({
  title,
  total,
  currencySymbol,
  showTotal,
}) => {
  const colors = useThemeColors();

  return (
    <View style={[styles.sectionHeader, { backgroundColor: colors.background }]}>
      <Text variant="bodySmall" weight="semiBold" color="muted">
        {title.toUpperCase()}
      </Text>
      {showTotal && (
        <Text variant="bodySmall" weight="medium" style={{ color: colors.error }}>
          -{formatAmount(total, currencySymbol)}
        </Text>
      )}
    </View>
  );
};

// =============================================================================
// LOADING FOOTER
// =============================================================================

const LoadingFooter: React.FC<{ loading: boolean }> = ({ loading }) => {
  const colors = useThemeColors();

  if (!loading) return null;

  return (
    <View style={styles.loadingFooter}>
      <Text variant="bodySmall" color="muted">
        Loading more...
      </Text>
    </View>
  );
};

// =============================================================================
// COMPONENT
// =============================================================================

export const ExpenseList: React.FC<ExpenseListProps> = ({
  expenses,
  currencySymbol,
  categories,
  onExpensePress,
  onDeleteExpense,
  onEditExpense,
  enableSwipe = true,
  refreshing = false,
  onRefresh,
  onLoadMore,
  isLoadingMore = false,
  hasMore = false,
  emptyTitle = 'No expenses yet',
  emptyDescription = 'Start tracking your expenses by adding your first one.',
  emptyAction,
  showSectionTotals = true,
  compact = false,
  showTime = false,
}) => {
  const colors = useThemeColors();

  // Group expenses into sections
  const sections = useMemo(
    () => groupExpensesByDate(expenses),
    [expenses]
  );

  // Get category info for an expense
  const getCategoryInfo = useCallback(
    (expense: Expense) => {
      if (categories?.has(expense.category)) {
        return categories.get(expense.category)!;
      }
      return undefined;
    },
    [categories]
  );

  // Render expense item
  const renderItem: SectionListRenderItem<Expense, ExpenseSection> = useCallback(
    ({ item }) => {
      const categoryInfo = getCategoryInfo(item);

      return (
        <ExpenseListItem
          expense={item}
          currencySymbol={currencySymbol}
          categoryIcon={categoryInfo?.icon}
          categoryName={categoryInfo?.name}
          onPress={onExpensePress}
          onDelete={onDeleteExpense}
          onEdit={onEditExpense}
          enableSwipe={enableSwipe}
          compact={compact}
          showTime={showTime}
        />
      );
    },
    [
      currencySymbol,
      getCategoryInfo,
      onExpensePress,
      onDeleteExpense,
      onEditExpense,
      enableSwipe,
      compact,
      showTime,
    ]
  );

  // Render section header
  const renderSectionHeader = useCallback(
    ({ section }: { section: SectionListData<Expense, ExpenseSection> }) => (
      <SectionHeader
        title={section.title}
        total={section.total}
        currencySymbol={currencySymbol}
        showTotal={showSectionTotals}
      />
    ),
    [currencySymbol, showSectionTotals]
  );

  // Key extractor
  const keyExtractor = useCallback((item: Expense) => item.id, []);

  // Handle end reached (infinite scroll)
  const handleEndReached = useCallback(() => {
    if (hasMore && !isLoadingMore && onLoadMore) {
      onLoadMore();
    }
  }, [hasMore, isLoadingMore, onLoadMore]);

  // Empty state
  if (expenses.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <EmptyState
          illustration={
            <View style={[styles.emptyIcon, { backgroundColor: colors.backgroundSecondary }]}>
              <IconChartBar size={48} color={colors.textMuted} strokeWidth={1.5} />
            </View>
          }
          title={emptyTitle}
          description={emptyDescription}
          action={emptyAction}
        />
      </View>
    );
  }

  return (
    <SectionList
      sections={sections}
      keyExtractor={keyExtractor}
      renderItem={renderItem}
      renderSectionHeader={renderSectionHeader}
      stickySectionHeadersEnabled
      showsVerticalScrollIndicator={false}
      contentContainerStyle={styles.listContent}
      refreshControl={
        onRefresh ? (
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={colors.primary}
            colors={[colors.primary]}
          />
        ) : undefined
      }
      onEndReached={handleEndReached}
      onEndReachedThreshold={0.3}
      ListFooterComponent={<LoadingFooter loading={isLoadingMore} />}
      ItemSeparatorComponent={() => (
        <View
          style={[
            styles.separator,
            { backgroundColor: colors.border, marginLeft: spacing[4] + 44 + spacing[3] },
          ]}
        />
      )}
    />
  );
};

// =============================================================================
// STYLES
// =============================================================================

const styles = StyleSheet.create({
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: spacing[4],
  },
  emptyIcon: {
    width: 96,
    height: 96,
    borderRadius: 48,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing[4],
  },
  listContent: {
    paddingBottom: spacing[8],
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[2],
  },
  separator: {
    height: StyleSheet.hairlineWidth,
  },
  loadingFooter: {
    paddingVertical: spacing[4],
    alignItems: 'center',
  },
});

// =============================================================================
// DEFAULT EXPORT
// =============================================================================

export default ExpenseList;
