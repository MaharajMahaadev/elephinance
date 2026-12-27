/**
 * ComparisonScreen
 * Compare spending between different periods
 */

import React, { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, View, Pressable } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import {
  IconTrendingUp,
  IconTrendingDown,
  IconArrowRight,
  IconArrowUp,
  IconArrowDown,
  IconChartPie,
} from '@tabler/icons-react-native';
import { useThemeColors } from '../../theme';
import { CategoryIcon, getCategoryColor } from '../../utils/categoryIcons';
import { spacing } from '../../theme/tokens';
import { Text } from '../../components/ui/Text';
import { Card } from '../../components/ui/Card';
import { ScreenContainer } from '../../components/layout/ScreenContainer';
import { Header } from '../../components/layout/Header';
import { BarChart, BarChartData } from '../../components/charts/BarChart';
import { TrendIndicator, TrendComparison } from '../../components/charts/TrendIndicator';
import { CategoryProgressBar, CategoryProgressItem } from '../../components/charts/CategoryProgressBar';
import { useExpenseStore } from '../../store/slices/expenses';
import type { ISODateString } from '../../types';

// =============================================================================
// TYPES
// =============================================================================

type ComparisonType = 'month' | 'quarter' | 'year';

// =============================================================================
// CONSTANTS
// =============================================================================

const COMPARISON_OPTIONS: { key: ComparisonType; label: string }[] = [
  { key: 'month', label: 'Month vs Month' },
  { key: 'quarter', label: 'Quarter vs Quarter' },
  { key: 'year', label: 'Year vs Year' },
];

const CATEGORY_COLORS: Record<string, string> = {
  food: '#FF6B6B',
  shopping: '#4ECDC4',
  transport: '#45B7D1',
  bills: '#96CEB4',
  entertainment: '#FFEAA7',
  health: '#DDA0DD',
  education: '#98D8C8',
  travel: '#F7DC6F',
  personal: '#BB8FCE',
  other: '#95A5A6',
};

const CATEGORY_NAMES: Record<string, string> = {
  food: 'Food & Dining',
  shopping: 'Shopping',
  transport: 'Transport',
  bills: 'Bills & Utilities',
  entertainment: 'Entertainment',
  health: 'Health',
  education: 'Education',
  travel: 'Travel',
  personal: 'Personal',
  other: 'Other',
};

// =============================================================================
// HELPERS
// =============================================================================

function getCurrentPeriodRange(type: ComparisonType): { start: ISODateString; end: ISODateString; label: string } {
  const now = new Date();

  switch (type) {
    case 'month': {
      const start = new Date(now.getFullYear(), now.getMonth(), 1);
      const end = new Date(now.getFullYear(), now.getMonth() + 1, 0);
      return {
        start: start.toISOString().split('T')[0] as ISODateString,
        end: end.toISOString().split('T')[0] as ISODateString,
        label: now.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' }),
      };
    }
    case 'quarter': {
      const quarter = Math.floor(now.getMonth() / 3);
      const start = new Date(now.getFullYear(), quarter * 3, 1);
      const end = new Date(now.getFullYear(), (quarter + 1) * 3, 0);
      return {
        start: start.toISOString().split('T')[0] as ISODateString,
        end: end.toISOString().split('T')[0] as ISODateString,
        label: `Q${quarter + 1} ${now.getFullYear()}`,
      };
    }
    case 'year': {
      const start = new Date(now.getFullYear(), 0, 1);
      const end = new Date(now.getFullYear(), 11, 31);
      return {
        start: start.toISOString().split('T')[0] as ISODateString,
        end: end.toISOString().split('T')[0] as ISODateString,
        label: String(now.getFullYear()),
      };
    }
  }
}

function getPreviousPeriodRange(type: ComparisonType): { start: ISODateString; end: ISODateString; label: string } {
  const now = new Date();

  switch (type) {
    case 'month': {
      const prevMonth = now.getMonth() - 1;
      const year = prevMonth < 0 ? now.getFullYear() - 1 : now.getFullYear();
      const month = prevMonth < 0 ? 11 : prevMonth;
      const start = new Date(year, month, 1);
      const end = new Date(year, month + 1, 0);
      return {
        start: start.toISOString().split('T')[0] as ISODateString,
        end: end.toISOString().split('T')[0] as ISODateString,
        label: start.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' }),
      };
    }
    case 'quarter': {
      const currentQuarter = Math.floor(now.getMonth() / 3);
      const prevQuarter = currentQuarter - 1;
      const year = prevQuarter < 0 ? now.getFullYear() - 1 : now.getFullYear();
      const quarter = prevQuarter < 0 ? 3 : prevQuarter;
      const start = new Date(year, quarter * 3, 1);
      const end = new Date(year, (quarter + 1) * 3, 0);
      return {
        start: start.toISOString().split('T')[0] as ISODateString,
        end: end.toISOString().split('T')[0] as ISODateString,
        label: `Q${quarter + 1} ${year}`,
      };
    }
    case 'year': {
      const year = now.getFullYear() - 1;
      const start = new Date(year, 0, 1);
      const end = new Date(year, 11, 31);
      return {
        start: start.toISOString().split('T')[0] as ISODateString,
        end: end.toISOString().split('T')[0] as ISODateString,
        label: String(year),
      };
    }
  }
}

function formatAmount(amount: number, symbol: string = '₹'): string {
  if (amount >= 10000000) {
    return `${symbol}${(amount / 10000000).toFixed(2)}Cr`;
  }
  if (amount >= 100000) {
    return `${symbol}${(amount / 100000).toFixed(2)}L`;
  }
  if (amount >= 1000) {
    return `${symbol}${(amount / 1000).toFixed(1)}K`;
  }
  return `${symbol}${amount.toLocaleString('en-IN')}`;
}

// =============================================================================
// COMPONENT
// =============================================================================

export const ComparisonScreen: React.FC = () => {
  const colors = useThemeColors();
  const navigation = useNavigation();

  const [comparisonType, setComparisonType] = useState<ComparisonType>('month');

  // Store data
  const getCategorySpending = useExpenseStore((state) => state.getCategorySpending);
  const getExpenseStats = useExpenseStore((state) => state.getExpenseStats);

  // Calculate periods
  const currentPeriod = getCurrentPeriodRange(comparisonType);
  const previousPeriod = getPreviousPeriodRange(comparisonType);

  // Get spending data
  const currentStats = useMemo(
    () => getExpenseStats(currentPeriod.start, currentPeriod.end),
    [getExpenseStats, currentPeriod.start, currentPeriod.end]
  );

  const previousStats = useMemo(
    () => getExpenseStats(previousPeriod.start, previousPeriod.end),
    [getExpenseStats, previousPeriod.start, previousPeriod.end]
  );

  const currentCategories = useMemo(
    () => getCategorySpending(currentPeriod.start, currentPeriod.end),
    [getCategorySpending, currentPeriod.start, currentPeriod.end]
  );

  const previousCategories = useMemo(
    () => getCategorySpending(previousPeriod.start, previousPeriod.end),
    [getCategorySpending, previousPeriod.start, previousPeriod.end]
  );

  // Category comparison data
  const categoryComparison = useMemo(() => {
    const categories = new Set([
      ...currentCategories.map((c) => c.categoryId),
      ...previousCategories.map((c) => c.categoryId),
    ]);

    return Array.from(categories).map((categoryId) => {
      const current = currentCategories.find((c) => c.categoryId === categoryId);
      const previous = previousCategories.find((c) => c.categoryId === categoryId);

      return {
        categoryId,
        name: CATEGORY_NAMES[categoryId] ?? categoryId,
        color: CATEGORY_COLORS[categoryId] ?? colors.primary,
        currentTotal: current?.total ?? 0,
        previousTotal: previous?.total ?? 0,
        change: (current?.total ?? 0) - (previous?.total ?? 0),
        changePercentage:
          previous?.total && previous.total > 0
            ? (((current?.total ?? 0) - previous.total) / previous.total) * 100
            : 0,
      };
    }).sort((a, b) => Math.abs(b.change) - Math.abs(a.change));
  }, [currentCategories, previousCategories, colors.primary]);

  // Bar chart data for comparison
  const comparisonBarData: BarChartData[] = useMemo(
    () => [
      {
        id: 'current',
        label: currentPeriod.label,
        value: currentStats.totalAmount,
        color: colors.primary,
      },
      {
        id: 'previous',
        label: previousPeriod.label,
        value: previousStats.totalAmount,
        color: colors.textMuted,
      },
    ],
    [currentStats, previousStats, currentPeriod.label, previousPeriod.label, colors]
  );

  // Category bar chart data
  const categoryBarData: BarChartData[] = useMemo(
    () =>
      categoryComparison.slice(0, 6).flatMap((cat) => [
        {
          id: `${cat.categoryId}-current`,
          label: cat.name.split(' ')[0],
          value: cat.currentTotal,
          color: cat.color,
        },
      ]),
    [categoryComparison]
  );

  return (
    <ScreenContainer>
      <Header
        title="Compare Periods"
        onBack={() => navigation.goBack()}
      />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Comparison Type Selector */}
        <View style={styles.selector}>
          {COMPARISON_OPTIONS.map((option) => (
            <Pressable
              key={option.key}
              onPress={() => setComparisonType(option.key)}
              style={[
                styles.selectorButton,
                comparisonType === option.key && { backgroundColor: colors.primary },
              ]}
            >
              <Text
                variant="caption"
                weight={comparisonType === option.key ? 'semiBold' : 'medium'}
                style={
                  comparisonType === option.key
                    ? { color: '#FFFFFF' }
                    : { color: colors.textSecondary }
                }
              >
                {option.label}
              </Text>
            </Pressable>
          ))}
        </View>

        {/* Main Comparison Card */}
        <Card style={styles.mainCard}>
          <TrendComparison
            currentLabel={currentPeriod.label}
            currentValue={currentStats.totalAmount}
            previousLabel={previousPeriod.label}
            previousValue={previousStats.totalAmount}
            invertColors
          />
        </Card>

        {/* Bar Comparison */}
        <Card style={styles.card}>
          <Text variant="body" weight="semiBold" style={styles.cardTitle}>
            Total Spending
          </Text>
          <BarChart
            data={comparisonBarData}
            height={160}
            showValues
            valuePosition="top"
            showGrid
            gridLines={4}
          />
        </Card>

        {/* Stats Comparison */}
        <View style={styles.statsGrid}>
          <Card style={styles.statCard}>
            <Text variant="caption" color="muted">Transactions</Text>
            <View style={styles.statRow}>
              <Text variant="h4" weight="bold">{currentStats.totalCount}</Text>
              <TrendIndicator
                value={currentStats.totalCount}
                previousValue={previousStats.totalCount}
                invertColors
                size="sm"
              />
            </View>
            <Text variant="caption" color="muted">
              vs {previousStats.totalCount}
            </Text>
          </Card>

          <Card style={styles.statCard}>
            <Text variant="caption" color="muted">Average</Text>
            <View style={styles.statRow}>
              <Text variant="h4" weight="bold">
                {formatAmount(currentStats.avgAmount)}
              </Text>
              <TrendIndicator
                value={currentStats.avgAmount}
                previousValue={previousStats.avgAmount}
                invertColors
                size="sm"
              />
            </View>
            <Text variant="caption" color="muted">
              vs {formatAmount(previousStats.avgAmount)}
            </Text>
          </Card>
        </View>

        {/* Category Comparison */}
        <Card style={styles.card}>
          <Text variant="body" weight="semiBold" style={styles.cardTitle}>
            Category Changes
          </Text>
          {categoryComparison.length > 0 ? (
            <View style={styles.categoryList}>
              {categoryComparison.map((cat) => (
                <View key={cat.categoryId} style={styles.categoryItem}>
                  <View style={styles.categoryLeft}>
                    <View style={[styles.categoryIconContainer, { backgroundColor: `${getCategoryColor(cat.categoryId)}15` }]}>
                      <CategoryIcon category={cat.categoryId} size={18} color={getCategoryColor(cat.categoryId)} />
                    </View>
                    <View style={styles.categoryInfo}>
                      <Text variant="bodySmall" weight="medium">{cat.name}</Text>
                      <Text variant="caption" color="muted">
                        {formatAmount(cat.currentTotal)} vs {formatAmount(cat.previousTotal)}
                      </Text>
                    </View>
                  </View>
                  <View style={styles.categoryRight}>
                    <Text
                      variant="bodySmall"
                      weight="semiBold"
                      style={{
                        color: cat.change > 0 ? colors.error : cat.change < 0 ? colors.success : colors.textMuted,
                      }}
                    >
                      {cat.change > 0 ? '+' : ''}{formatAmount(cat.change)}
                    </Text>
                    <TrendIndicator
                      percentageChange={Math.abs(cat.changePercentage)}
                      direction={cat.changePercentage > 0 ? 'up' : cat.changePercentage < 0 ? 'down' : 'neutral'}
                      invertColors
                      size="sm"
                    />
                  </View>
                </View>
              ))}
            </View>
          ) : (
            <View style={styles.emptyState}>
              <Text variant="body" color="muted">No data to compare</Text>
            </View>
          )}
        </Card>

        {/* Insights */}
        <Card style={styles.card}>
          <Text variant="body" weight="semiBold" style={styles.cardTitle}>
            Key Insights
          </Text>
          <View style={styles.insightsList}>
            {currentStats.totalAmount > previousStats.totalAmount ? (
              <View style={[styles.insightItem, { backgroundColor: colors.errorLight }]}>
                <View style={styles.insightRow}>
                  <IconTrendingUp size={18} color={colors.error} strokeWidth={1.5} />
                  <Text variant="body" style={{ color: colors.error, marginLeft: spacing[2] }}>
                    Spending increased by {formatAmount(currentStats.totalAmount - previousStats.totalAmount)}
                  </Text>
                </View>
              </View>
            ) : currentStats.totalAmount < previousStats.totalAmount ? (
              <View style={[styles.insightItem, { backgroundColor: colors.successLight }]}>
                <View style={styles.insightRow}>
                  <IconTrendingDown size={18} color={colors.success} strokeWidth={1.5} />
                  <Text variant="body" style={{ color: colors.success, marginLeft: spacing[2] }}>
                    You saved {formatAmount(previousStats.totalAmount - currentStats.totalAmount)}!
                  </Text>
                </View>
              </View>
            ) : (
              <View style={styles.insightItem}>
                <View style={styles.insightRow}>
                  <IconArrowRight size={18} color={colors.textMuted} strokeWidth={1.5} />
                  <Text variant="body" style={{ marginLeft: spacing[2] }}>Spending remained the same</Text>
                </View>
              </View>
            )}

            {categoryComparison.length > 0 && (
              <>
                {categoryComparison[0].change > 0 && (
                  <View style={styles.insightItem}>
                    <View style={styles.insightRow}>
                      <IconArrowUp size={18} color={colors.error} strokeWidth={1.5} />
                      <Text variant="body" style={{ marginLeft: spacing[2] }}>
                        Biggest increase: {categoryComparison[0].name} (+{formatAmount(categoryComparison[0].change)})
                      </Text>
                    </View>
                  </View>
                )}

                {categoryComparison.find((c) => c.change < 0) && (
                  <View style={styles.insightItem}>
                    <View style={styles.insightRow}>
                      <IconArrowDown size={18} color={colors.success} strokeWidth={1.5} />
                      <Text variant="body" style={{ marginLeft: spacing[2] }}>
                        Biggest decrease: {categoryComparison.find((c) => c.change < 0)?.name} ({formatAmount(categoryComparison.find((c) => c.change < 0)?.change ?? 0)})
                      </Text>
                    </View>
                  </View>
                )}
              </>
            )}

            <View style={styles.insightItem}>
              <View style={styles.insightRow}>
                <IconChartPie size={18} color={colors.primary} strokeWidth={1.5} />
                <Text variant="body" style={{ marginLeft: spacing[2] }}>
                  {currentStats.uniqueCategories} categories vs {previousStats.uniqueCategories} previously
                </Text>
              </View>
            </View>
          </View>
        </Card>
      </ScrollView>
    </ScreenContainer>
  );
};

// =============================================================================
// STYLES
// =============================================================================

const styles = StyleSheet.create({
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: spacing[4],
    paddingTop: spacing[4],
    paddingBottom: spacing[8],
  },
  selector: {
    flexDirection: 'row',
    marginBottom: spacing[4],
    gap: spacing[2],
  },
  selectorButton: {
    flex: 1,
    paddingVertical: spacing[2],
    paddingHorizontal: spacing[2],
    borderRadius: 8,
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.05)',
  },
  mainCard: {
    marginBottom: spacing[4],
    paddingVertical: spacing[4],
  },
  card: {
    marginBottom: spacing[4],
  },
  cardTitle: {
    marginBottom: spacing[3],
  },
  statsGrid: {
    flexDirection: 'row',
    gap: spacing[3],
    marginBottom: spacing[4],
  },
  statCard: {
    flex: 1,
  },
  statRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[2],
  },
  categoryList: {
    gap: spacing[2],
  },
  categoryItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing[2],
  },
  categoryLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  categoryIconContainer: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing[3],
  },
  categoryInfo: {
    flex: 1,
  },
  categoryRight: {
    alignItems: 'flex-end',
    gap: spacing[1],
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing[6],
  },
  insightsList: {
    gap: spacing[3],
  },
  insightItem: {
    paddingVertical: spacing[2],
    paddingHorizontal: spacing[3],
    backgroundColor: 'rgba(0,0,0,0.03)',
    borderRadius: 8,
  },
  insightRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
});

// =============================================================================
// DEFAULT EXPORT
// =============================================================================

export default ComparisonScreen;
