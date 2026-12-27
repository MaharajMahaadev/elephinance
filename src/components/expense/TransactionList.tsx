/**
 * TransactionList Component
 * Virtualized list with date grouping and view mode toggle
 */

import React, { useMemo, useCallback } from 'react';
import {
  View,
  SectionList,
  StyleSheet,
  Pressable,
  RefreshControl,
  useWindowDimensions,
} from 'react-native';
import { IconList, IconLayoutGrid } from '@tabler/icons-react-native';
import { useThemeColors } from '../../theme';
import { spacing, borderRadius } from '../../theme/tokens';
import { Text } from '../ui/Text';
import { TransactionListItem } from './TransactionListItem';
import type { Expense, Account, TransactionType } from '../../types';

// =============================================================================
// CONSTANTS
// =============================================================================

const CARD_MIN_WIDTH = 160; // Minimum card width in pixels (smaller to fit 2 on mobile)
const CARD_GAP = spacing[2]; // Gap between cards

// =============================================================================
// TYPES
// =============================================================================

export type ViewMode = 'list' | 'card';

export interface TransactionSection {
  title: string;
  date: string;
  data: Expense[];
  total: number;
}

export interface TransactionListProps {
  /** Array of expenses to display */
  transactions: Expense[];
  /** Map of accounts by ID */
  accounts: Record<string, Account>;
  /** Currency symbol for display */
  currencySymbol: string;
  /** Current view mode */
  viewMode: ViewMode;
  /** Callback when view mode changes */
  onViewModeChange: (mode: ViewMode) => void;
  /** Callback when a transaction is pressed */
  onTransactionPress?: (transaction: Expense) => void;
  /** Callback when edit is triggered */
  onEditTransaction?: (transaction: Expense) => void;
  /** Callback when delete is triggered */
  onDeleteTransaction?: (transaction: Expense) => void;
  /** Enable swipe actions */
  enableSwipe?: boolean;
  /** Whether list is refreshing */
  refreshing?: boolean;
  /** Callback for pull-to-refresh */
  onRefresh?: () => void;
  /** Callback when end reached (for pagination) */
  onLoadMore?: () => void;
  /** Component to render in list header */
  ListHeaderComponent?: React.ReactElement;
  /** Empty state configuration */
  emptyTitle?: string;
  emptyDescription?: string;
  emptyAction?: {
    label: string;
    onPress: () => void;
  };
}

// =============================================================================
// HELPERS
// =============================================================================

/**
 * Group transactions by date
 */
const groupByDate = (
  transactions: Expense[],
  currencySymbol: string
): TransactionSection[] => {
  const groups: Record<string, Expense[]> = {};

  transactions.forEach((transaction) => {
    const date = transaction.date;
    if (!groups[date]) {
      groups[date] = [];
    }
    groups[date].push(transaction);
  });

  // Sort dates descending
  const sortedDates = Object.keys(groups).sort(
    (a, b) => new Date(b).getTime() - new Date(a).getTime()
  );

  return sortedDates.map((date) => {
    const items = groups[date];
    const total = items.reduce((sum, t) => sum + t.amount, 0);

    return {
      title: formatSectionTitle(date),
      date,
      data: items.sort((a, b) => {
        // Sort by time descending within the same day
        if (a.time && b.time) {
          return b.time.localeCompare(a.time);
        }
        return 0;
      }),
      total,
    };
  });
};

/**
 * Format section title from date
 */
const formatSectionTitle = (dateStr: string): string => {
  const date = new Date(dateStr);
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);

  const todayStr = today.toISOString().split('T')[0];
  const yesterdayStr = yesterday.toISOString().split('T')[0];

  if (dateStr === todayStr) return 'Today';
  if (dateStr === yesterdayStr) return 'Yesterday';

  // Check if within this week
  const daysDiff = Math.floor(
    (today.getTime() - date.getTime()) / (1000 * 60 * 60 * 24)
  );
  if (daysDiff < 7) {
    return date.toLocaleDateString('en-IN', { weekday: 'long' });
  }

  // Full date
  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: date.getFullYear() !== today.getFullYear() ? 'numeric' : undefined,
  });
};

/**
 * Format currency for section total
 */
const formatSectionTotal = (amount: number, symbol: string): string => {
  return `${symbol}${amount.toLocaleString('en-IN', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  })}`;
};

// =============================================================================
// VIEW MODE TOGGLE
// =============================================================================

interface ViewModeToggleProps {
  mode: ViewMode;
  onChange: (mode: ViewMode) => void;
}

const ViewModeToggle: React.FC<ViewModeToggleProps> = ({ mode, onChange }) => {
  const colors = useThemeColors();

  return (
    <View style={[styles.toggleContainer, { backgroundColor: colors.secondary }]}>
      <Pressable
        style={[
          styles.toggleButton,
          mode === 'list' && {
            backgroundColor: colors.card,
          },
        ]}
        onPress={() => onChange('list')}
        accessibilityLabel="List view"
        accessibilityState={{ selected: mode === 'list' }}
      >
        <IconList
          size={16}
          color={mode === 'list' ? colors.primary : colors.textMuted}
          strokeWidth={2}
        />
      </Pressable>
      <Pressable
        style={[
          styles.toggleButton,
          mode === 'card' && {
            backgroundColor: colors.card,
          },
        ]}
        onPress={() => onChange('card')}
        accessibilityLabel="Card view"
        accessibilityState={{ selected: mode === 'card' }}
      >
        <IconLayoutGrid
          size={16}
          color={mode === 'card' ? colors.primary : colors.textMuted}
          strokeWidth={2}
        />
      </Pressable>
    </View>
  );
};

// =============================================================================
// SECTION HEADER
// =============================================================================

interface SectionHeaderProps {
  title: string;
  total: number;
  currencySymbol: string;
  viewMode: ViewMode;
  onViewModeChange: (mode: ViewMode) => void;
  showViewToggle: boolean;
}

const SectionHeader: React.FC<SectionHeaderProps> = ({
  title,
  total,
  currencySymbol,
  viewMode,
  onViewModeChange,
  showViewToggle,
}) => {
  const colors = useThemeColors();

  return (
    <View style={[styles.sectionHeader, { backgroundColor: colors.background }]}>
      <View style={styles.sectionTitleRow}>
        <Text variant="body" weight="semiBold">
          {title}
        </Text>
        <Text variant="caption" color="muted">
          -{formatSectionTotal(total, currencySymbol)}
        </Text>
      </View>
      {showViewToggle && (
        <ViewModeToggle mode={viewMode} onChange={onViewModeChange} />
      )}
    </View>
  );
};

// =============================================================================
// EMPTY STATE
// =============================================================================

interface EmptyStateProps {
  title: string;
  description: string;
  action?: {
    label: string;
    onPress: () => void;
  };
}

const EmptyState: React.FC<EmptyStateProps> = ({
  title,
  description,
  action,
}) => {
  const colors = useThemeColors();

  return (
    <View style={styles.emptyContainer}>
      <Text variant="h4" weight="semiBold" style={styles.emptyTitle}>
        {title}
      </Text>
      <Text variant="body" color="muted" style={styles.emptyDescription}>
        {description}
      </Text>
      {action && (
        <Pressable
          style={[styles.emptyAction, { backgroundColor: colors.primary }]}
          onPress={action.onPress}
        >
          <Text variant="body" weight="semiBold" style={{ color: '#fff' }}>
            {action.label}
          </Text>
        </Pressable>
      )}
    </View>
  );
};

// =============================================================================
// MAIN COMPONENT
// =============================================================================

export const TransactionList: React.FC<TransactionListProps> = ({
  transactions,
  accounts,
  currencySymbol,
  viewMode,
  onViewModeChange,
  onTransactionPress,
  onEditTransaction,
  onDeleteTransaction,
  enableSwipe = true,
  refreshing = false,
  onRefresh,
  onLoadMore,
  ListHeaderComponent,
  emptyTitle = 'No transactions',
  emptyDescription = 'Your transactions will appear here',
  emptyAction,
}) => {
  const colors = useThemeColors();
  const { width: screenWidth } = useWindowDimensions();

  // Calculate number of columns for card view based on screen width
  const numColumns = useMemo(() => {
    if (viewMode !== 'card') return 1;
    const availableWidth = screenWidth - spacing[4] * 2; // Account for padding
    const cols = Math.floor(availableWidth / CARD_MIN_WIDTH);
    return Math.max(2, Math.min(cols, 4)); // Minimum 2 columns, max 4 for card view
  }, [viewMode, screenWidth]);

  // Calculate card width based on columns
  const cardWidth = useMemo(() => {
    if (numColumns === 1) return undefined; // Full width
    const availableWidth = screenWidth - spacing[4] * 2;
    const totalGaps = (numColumns - 1) * CARD_GAP;
    return (availableWidth - totalGaps) / numColumns;
  }, [numColumns, screenWidth]);

  // Group transactions by date
  const sections = useMemo(
    () => groupByDate(transactions, currencySymbol),
    [transactions, currencySymbol]
  );

  // For card view with multiple columns, group items into rows
  const gridSections = useMemo(() => {
    if (viewMode !== 'card' || numColumns === 1) return sections;

    return sections.map((section) => {
      const rows: Expense[][] = [];
      for (let i = 0; i < section.data.length; i += numColumns) {
        rows.push(section.data.slice(i, i + numColumns));
      }
      return { ...section, rows };
    });
  }, [sections, viewMode, numColumns]);

  // Render single item
  const renderSingleItem = useCallback(
    (item: Expense, width?: number) => {
      const account = accounts[item.accountId] || null;
      const type: TransactionType = 'expense';

      return (
        <View key={item.id} style={width ? { width } : { flex: 1 }}>
          <TransactionListItem
            transaction={item}
            type={type}
            account={account}
            currencySymbol={currencySymbol}
            balanceAfter={item.balanceAfter}
            viewMode={viewMode}
            onPress={onTransactionPress ? () => onTransactionPress(item) : undefined}
            onEdit={onEditTransaction ? () => onEditTransaction(item) : undefined}
            onDelete={onDeleteTransaction ? () => onDeleteTransaction(item) : undefined}
            enableSwipe={viewMode === 'list' && enableSwipe}
          />
        </View>
      );
    },
    [
      accounts,
      currencySymbol,
      viewMode,
      onTransactionPress,
      onEditTransaction,
      onDeleteTransaction,
      enableSwipe,
    ]
  );

  // Render item (handles both list and grid modes)
  const renderItem = useCallback(
    ({ item, index }: { item: Expense | Expense[]; index: number }) => {
      // For card view with multiple columns, item is an array (row of items)
      if (viewMode === 'card' && numColumns > 1 && Array.isArray(item)) {
        return (
          <View style={[styles.gridRow, { gap: CARD_GAP, paddingHorizontal: spacing[4] }]}>
            {item.map((expense) => renderSingleItem(expense, cardWidth))}
            {/* Fill empty slots if row is not complete */}
            {item.length < numColumns &&
              Array(numColumns - item.length)
                .fill(null)
                .map((_, i) => <View key={`empty-${i}`} style={{ width: cardWidth }} />)}
          </View>
        );
      }

      // Single item (list view or single-column card view)
      return viewMode === 'card' ? (
        <View style={{ paddingHorizontal: spacing[4] }}>
          {renderSingleItem(item as Expense)}
        </View>
      ) : (
        renderSingleItem(item as Expense)
      );
    },
    [viewMode, numColumns, cardWidth, renderSingleItem]
  );

  // Render section header
  const renderSectionHeader = useCallback(
    ({ section }: { section: TransactionSection }) => {
      // Check if this is the first section by comparing dates
      const isFirstSection = sections.length > 0 && sections[0].date === section.date;
      return (
        <SectionHeader
          title={section.title}
          total={section.total}
          currencySymbol={currencySymbol}
          viewMode={viewMode}
          onViewModeChange={onViewModeChange}
          showViewToggle={isFirstSection}
        />
      );
    },
    [currencySymbol, viewMode, onViewModeChange, sections]
  );

  // Key extractor
  const keyExtractor = useCallback((item: Expense | Expense[], index: number) => {
    if (Array.isArray(item)) {
      return item.map((e) => e.id).join('-');
    }
    return item.id;
  }, []);

  // Empty component
  const renderEmpty = useCallback(
    () => (
      <EmptyState
        title={emptyTitle}
        description={emptyDescription}
        action={emptyAction}
      />
    ),
    [emptyTitle, emptyDescription, emptyAction]
  );

  // Item separator
  const ItemSeparator = useCallback(
    () => <View style={{ height: viewMode === 'card' ? spacing[2] : spacing[1] }} />,
    [viewMode]
  );

  // Transform sections for grid view
  const displaySections = useMemo(() => {
    if (viewMode === 'card' && numColumns > 1) {
      return gridSections.map((section) => ({
        ...section,
        data: (section as any).rows || section.data,
      }));
    }
    return sections;
  }, [viewMode, numColumns, gridSections, sections]);

  return (
    <SectionList
      sections={displaySections}
      renderItem={renderItem}
      renderSectionHeader={renderSectionHeader}
      keyExtractor={keyExtractor}
      ListHeaderComponent={ListHeaderComponent}
      ListEmptyComponent={renderEmpty}
      ItemSeparatorComponent={ItemSeparator}
      stickySectionHeadersEnabled
      showsVerticalScrollIndicator={false}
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
      onEndReached={onLoadMore}
      onEndReachedThreshold={0.5}
      contentContainerStyle={styles.listContent}
    />
  );
};

// =============================================================================
// STYLES
// =============================================================================

const styles = StyleSheet.create({
  listContent: {
    flexGrow: 1,
    paddingBottom: spacing[4],
  },
  gridRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[3],
  },
  sectionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[3],
  },
  toggleContainer: {
    flexDirection: 'row',
    padding: 2,
    borderRadius: borderRadius.md,
  },
  toggleButton: {
    width: 32,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: borderRadius.sm,
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing[6],
    paddingVertical: spacing[8],
  },
  emptyTitle: {
    textAlign: 'center',
    marginBottom: spacing[2],
  },
  emptyDescription: {
    textAlign: 'center',
    marginBottom: spacing[4],
  },
  emptyAction: {
    paddingHorizontal: spacing[6],
    paddingVertical: spacing[3],
    borderRadius: borderRadius.lg,
  },
});

// =============================================================================
// DEFAULT EXPORT
// =============================================================================

export default TransactionList;
