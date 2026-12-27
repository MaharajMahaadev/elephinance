/**
 * CategoryProgressBar Component
 * Category spending breakdown with progress bars
 */

import React from 'react';
import { View, StyleSheet, Pressable } from 'react-native';
import { useThemeColors } from '../../theme';
import { spacing, borderRadius } from '../../theme/tokens';
import { Text } from '../ui/Text';

// =============================================================================
// TYPES
// =============================================================================

export interface CategoryProgressItem {
  /** Category identifier */
  id: string;
  /** Category name */
  name: string;
  /** Category icon/emoji */
  icon?: string;
  /** Amount spent */
  amount: number;
  /** Budget/limit (optional) */
  budget?: number;
  /** Progress percentage (0-100) */
  percentage: number;
  /** Bar color */
  color: string;
}

export interface CategoryProgressBarProps {
  /** Category items */
  items: CategoryProgressItem[];
  /** Currency symbol */
  currencySymbol?: string;
  /** Show percentage */
  showPercentage?: boolean;
  /** Show amount */
  showAmount?: boolean;
  /** Show budget */
  showBudget?: boolean;
  /** Bar height */
  barHeight?: number;
  /** Callback when item is pressed */
  onItemPress?: (item: CategoryProgressItem) => void;
  /** Maximum items to show */
  maxItems?: number;
  /** Show "View All" when truncated */
  onViewAll?: () => void;
}

// =============================================================================
// HELPERS
// =============================================================================

function formatAmount(amount: number, symbol: string): string {
  if (amount >= 10000000) {
    return `${symbol}${(amount / 10000000).toFixed(1)}Cr`;
  }
  if (amount >= 100000) {
    return `${symbol}${(amount / 100000).toFixed(1)}L`;
  }
  if (amount >= 1000) {
    return `${symbol}${(amount / 1000).toFixed(1)}K`;
  }
  return `${symbol}${amount.toLocaleString('en-IN')}`;
}

// =============================================================================
// COMPONENT
// =============================================================================

export const CategoryProgressBar: React.FC<CategoryProgressBarProps> = ({
  items,
  currencySymbol = '₹',
  showPercentage = true,
  showAmount = true,
  showBudget = false,
  barHeight = 8,
  onItemPress,
  maxItems,
  onViewAll,
}) => {
  const colors = useThemeColors();

  // Apply max items limit
  const displayItems = maxItems ? items.slice(0, maxItems) : items;
  const hasMore = maxItems && items.length > maxItems;

  // Empty state
  if (items.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <Text variant="body" color="muted">
          No categories to display
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {displayItems.map((item, index) => {
        const progress = Math.min(100, Math.max(0, item.percentage));
        const isOverBudget = item.budget && item.amount > item.budget;

        return (
          <Pressable
            key={item.id}
            onPress={() => onItemPress?.(item)}
            style={[
              styles.itemContainer,
              index < displayItems.length - 1 && styles.itemMargin,
            ]}
          >
            {/* Header Row */}
            <View style={styles.headerRow}>
              <View style={styles.labelContainer}>
                {item.icon && (
                  <Text variant="body" style={styles.icon}>
                    {item.icon}
                  </Text>
                )}
                <Text variant="bodySmall" weight="medium" numberOfLines={1}>
                  {item.name}
                </Text>
              </View>

              <View style={styles.valueContainer}>
                {showAmount && (
                  <Text
                    variant="bodySmall"
                    weight="semiBold"
                    style={isOverBudget ? { color: colors.error } : undefined}
                  >
                    {formatAmount(item.amount, currencySymbol)}
                  </Text>
                )}
                {showBudget && item.budget && (
                  <Text variant="caption" color="muted">
                    {' / '}{formatAmount(item.budget, currencySymbol)}
                  </Text>
                )}
                {showPercentage && (
                  <Text variant="caption" color="muted" style={styles.percentage}>
                    ({progress.toFixed(0)}%)
                  </Text>
                )}
              </View>
            </View>

            {/* Progress Bar */}
            <View
              style={[
                styles.progressTrack,
                {
                  height: barHeight,
                  backgroundColor: colors.backgroundSecondary,
                },
              ]}
            >
              <View
                style={[
                  styles.progressFill,
                  {
                    width: `${progress}%`,
                    height: barHeight,
                    backgroundColor: isOverBudget ? colors.error : item.color,
                  },
                ]}
              />
            </View>
          </Pressable>
        );
      })}

      {/* View All Button */}
      {hasMore && onViewAll && (
        <Pressable onPress={onViewAll} style={styles.viewAllButton}>
          <Text variant="bodySmall" color="primary" weight="medium">
            View all {items.length} categories
          </Text>
        </Pressable>
      )}
    </View>
  );
};

// =============================================================================
// COMPACT VARIANT
// =============================================================================

export interface CompactCategoryBarProps {
  /** Category items */
  items: CategoryProgressItem[];
  /** Bar height */
  height?: number;
  /** Border radius */
  rounded?: boolean;
}

/**
 * Compact stacked category bar (single bar showing all categories)
 */
export const CompactCategoryBar: React.FC<CompactCategoryBarProps> = ({
  items,
  height = 24,
  rounded = true,
}) => {
  const colors = useThemeColors();

  // Sort by percentage descending
  const sortedItems = [...items].sort((a, b) => b.percentage - a.percentage);
  const total = sortedItems.reduce((sum, item) => sum + item.percentage, 0);

  if (items.length === 0) {
    return (
      <View
        style={[
          styles.compactBar,
          {
            height,
            backgroundColor: colors.backgroundSecondary,
            borderRadius: rounded ? height / 2 : borderRadius.sm,
          },
        ]}
      />
    );
  }

  return (
    <View
      style={[
        styles.compactBar,
        {
          height,
          backgroundColor: colors.backgroundSecondary,
          borderRadius: rounded ? height / 2 : borderRadius.sm,
        },
      ]}
    >
      {sortedItems.map((item, index) => {
        const width = total > 0 ? (item.percentage / total) * 100 : 0;
        const isFirst = index === 0;
        const isLast = index === sortedItems.length - 1;

        return (
          <View
            key={item.id}
            style={[
              styles.compactSegment,
              {
                width: `${width}%`,
                backgroundColor: item.color,
                borderTopLeftRadius: isFirst && rounded ? height / 2 : 0,
                borderBottomLeftRadius: isFirst && rounded ? height / 2 : 0,
                borderTopRightRadius: isLast && rounded ? height / 2 : 0,
                borderBottomRightRadius: isLast && rounded ? height / 2 : 0,
              },
            ]}
          />
        );
      })}
    </View>
  );
};

// =============================================================================
// STYLES
// =============================================================================

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing[4],
  },
  itemContainer: {
    width: '100%',
  },
  itemMargin: {
    marginBottom: spacing[4],
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing[2],
  },
  labelContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  icon: {
    marginRight: spacing[2],
    fontSize: 16,
  },
  valueContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  percentage: {
    marginLeft: spacing[1],
  },
  progressTrack: {
    width: '100%',
    borderRadius: borderRadius.full,
    overflow: 'hidden',
  },
  progressFill: {
    borderRadius: borderRadius.full,
  },
  viewAllButton: {
    marginTop: spacing[3],
    alignItems: 'center',
    padding: spacing[2],
  },
  // Compact bar styles
  compactBar: {
    width: '100%',
    flexDirection: 'row',
    overflow: 'hidden',
  },
  compactSegment: {
    height: '100%',
  },
});

// =============================================================================
// DEFAULT EXPORT
// =============================================================================

export default CategoryProgressBar;
