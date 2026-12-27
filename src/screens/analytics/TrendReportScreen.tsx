/**
 * TrendReportScreen
 * Historical spending trends and patterns
 */

import React, { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, View, Pressable } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import {
  IconTrendingUp,
  IconTrendingDown,
  IconChartBar,
  IconArrowRight,
  IconBuildingStore,
  IconCreditCard,
  IconTrophy,
} from '@tabler/icons-react-native';
import { useThemeColors } from '../../theme';
import { spacing } from '../../theme/tokens';
import { Text } from '../../components/ui/Text';
import { Card } from '../../components/ui/Card';
import { ScreenContainer } from '../../components/layout/ScreenContainer';
import { Header } from '../../components/layout/Header';
import { LineChart, LineChartSeries } from '../../components/charts/LineChart';
import { BarChart, BarChartData } from '../../components/charts/BarChart';
import { TrendIndicator } from '../../components/charts/TrendIndicator';
import { CompactCategoryBar, CategoryProgressItem } from '../../components/charts/CategoryProgressBar';
import { useExpenseStore } from '../../store/slices/expenses';
import type { ISODateString } from '../../types';

// =============================================================================
// TYPES
// =============================================================================

type ViewMode = 'daily' | 'weekly' | 'monthly';
type TimeRange = '3m' | '6m' | '1y' | 'all';

// =============================================================================
// CONSTANTS
// =============================================================================

const VIEW_MODES: { key: ViewMode; label: string }[] = [
  { key: 'daily', label: 'Daily' },
  { key: 'weekly', label: 'Weekly' },
  { key: 'monthly', label: 'Monthly' },
];

const TIME_RANGES: { key: TimeRange; label: string }[] = [
  { key: '3m', label: '3 Months' },
  { key: '6m', label: '6 Months' },
  { key: '1y', label: '1 Year' },
  { key: 'all', label: 'All Time' },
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

function getDateRangeForTimeRange(range: TimeRange): { start: ISODateString; end: ISODateString } {
  const now = new Date();
  let start: Date;

  switch (range) {
    case '3m':
      start = new Date(now);
      start.setMonth(start.getMonth() - 3);
      break;
    case '6m':
      start = new Date(now);
      start.setMonth(start.getMonth() - 6);
      break;
    case '1y':
      start = new Date(now);
      start.setFullYear(start.getFullYear() - 1);
      break;
    case 'all':
      start = new Date('2020-01-01');
      break;
  }

  return {
    start: start.toISOString().split('T')[0] as ISODateString,
    end: now.toISOString().split('T')[0] as ISODateString,
  };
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

function getWeekNumber(date: Date): number {
  const startOfYear = new Date(date.getFullYear(), 0, 1);
  const days = Math.floor((date.getTime() - startOfYear.getTime()) / (24 * 60 * 60 * 1000));
  return Math.ceil((days + startOfYear.getDay() + 1) / 7);
}

function formatWeekLabel(year: number, week: number): string {
  return `W${week}`;
}

function formatMonthLabel(year: number, month: number): string {
  const date = new Date(year, month - 1);
  return date.toLocaleDateString('en-IN', { month: 'short' });
}

// =============================================================================
// COMPONENT
// =============================================================================

export const TrendReportScreen: React.FC = () => {
  const colors = useThemeColors();
  const navigation = useNavigation();

  const [viewMode, setViewMode] = useState<ViewMode>('daily');
  const [timeRange, setTimeRange] = useState<TimeRange>('3m');

  // Store data
  const getDailyTotals = useExpenseStore((state) => state.getDailyTotals);
  const getCategorySpending = useExpenseStore((state) => state.getCategorySpending);
  const getExpenseStats = useExpenseStore((state) => state.getExpenseStats);

  // Calculate date range
  const { start, end } = getDateRangeForTimeRange(timeRange);

  // Get daily totals
  const dailyTotals = useMemo(
    () => getDailyTotals(start, end),
    [getDailyTotals, start, end]
  );

  // Aggregate based on view mode
  const aggregatedData = useMemo(() => {
    if (viewMode === 'daily') {
      // Sample daily data to avoid too many points
      const sampleRate = dailyTotals.length > 90 ? Math.ceil(dailyTotals.length / 90) : 1;
      return dailyTotals
        .filter((_, i) => i % sampleRate === 0)
        .map((day) => ({
          label: new Date(day.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }),
          value: day.total,
          date: day.date,
        }));
    }

    if (viewMode === 'weekly') {
      const weeklyMap: Record<string, { total: number; label: string }> = {};

      for (const day of dailyTotals) {
        const date = new Date(day.date);
        const year = date.getFullYear();
        const week = getWeekNumber(date);
        const key = `${year}-W${week}`;

        if (!weeklyMap[key]) {
          weeklyMap[key] = { total: 0, label: formatWeekLabel(year, week) };
        }
        weeklyMap[key].total += day.total;
      }

      return Object.entries(weeklyMap)
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([_, data]) => ({
          label: data.label,
          value: data.total,
          date: '',
        }));
    }

    // Monthly
    const monthlyMap: Record<string, { total: number; label: string }> = {};

    for (const day of dailyTotals) {
      const date = new Date(day.date);
      const year = date.getFullYear();
      const month = date.getMonth() + 1;
      const key = `${year}-${month.toString().padStart(2, '0')}`;

      if (!monthlyMap[key]) {
        monthlyMap[key] = { total: 0, label: formatMonthLabel(year, month) };
      }
      monthlyMap[key].total += day.total;
    }

    return Object.entries(monthlyMap)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([_, data]) => ({
        label: data.label,
        value: data.total,
        date: '',
      }));
  }, [dailyTotals, viewMode]);

  // Category spending for selected range
  const categorySpending = useMemo(
    () => getCategorySpending(start, end),
    [getCategorySpending, start, end]
  );

  // Stats
  const stats = useMemo(
    () => getExpenseStats(start, end),
    [getExpenseStats, start, end]
  );

  // Line chart data
  const trendSeries: LineChartSeries[] = useMemo(
    () => [
      {
        id: 'spending',
        name: 'Spending',
        data: aggregatedData.map((item, index) => ({
          x: index,
          y: item.value,
          label: item.label,
        })),
        color: colors.primary,
        showFill: true,
      },
    ],
    [aggregatedData, colors.primary]
  );

  // Bar chart data
  const barChartData: BarChartData[] = useMemo(
    () =>
      aggregatedData.slice(-12).map((item, index) => ({
        id: String(index),
        label: item.label,
        value: item.value,
        color: colors.primary,
      })),
    [aggregatedData, colors.primary]
  );

  // Category progress items
  const categoryItems: CategoryProgressItem[] = useMemo(
    () =>
      categorySpending.map((cat) => ({
        id: cat.categoryId,
        name: CATEGORY_NAMES[cat.categoryId] ?? cat.categoryId,
        amount: cat.total,
        percentage: cat.percentage,
        color: CATEGORY_COLORS[cat.categoryId] ?? colors.primary,
      })),
    [categorySpending, colors.primary]
  );

  // Calculate trend (compare first half to second half)
  const trendPercentage = useMemo(() => {
    if (aggregatedData.length < 4) return 0;

    const midpoint = Math.floor(aggregatedData.length / 2);
    const firstHalf = aggregatedData.slice(0, midpoint);
    const secondHalf = aggregatedData.slice(midpoint);

    const firstTotal = firstHalf.reduce((sum, item) => sum + item.value, 0);
    const secondTotal = secondHalf.reduce((sum, item) => sum + item.value, 0);

    if (firstTotal === 0) return 0;
    return ((secondTotal - firstTotal) / firstTotal) * 100;
  }, [aggregatedData]);

  // Average per period
  const averageValue = useMemo(() => {
    if (aggregatedData.length === 0) return 0;
    const total = aggregatedData.reduce((sum, item) => sum + item.value, 0);
    return total / aggregatedData.length;
  }, [aggregatedData]);

  return (
    <ScreenContainer>
      <Header
        title="Spending Trends"
        onBack={() => navigation.goBack()}
      />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Time Range Selector */}
        <View style={styles.selector}>
          {TIME_RANGES.map((option) => (
            <Pressable
              key={option.key}
              onPress={() => setTimeRange(option.key)}
              style={[
                styles.selectorButton,
                timeRange === option.key && { backgroundColor: colors.primary },
              ]}
            >
              <Text
                variant="caption"
                weight={timeRange === option.key ? 'semiBold' : 'medium'}
                style={
                  timeRange === option.key
                    ? { color: '#FFFFFF' }
                    : { color: colors.textSecondary }
                }
              >
                {option.label}
              </Text>
            </Pressable>
          ))}
        </View>

        {/* Summary Card */}
        <Card style={styles.summaryCard}>
          <View style={styles.summaryRow}>
            <View style={styles.summaryItem}>
              <Text variant="caption" color="muted">Total Spent</Text>
              <Text variant="h3" weight="bold">{formatAmount(stats.totalAmount)}</Text>
            </View>
            <View style={styles.summaryItem}>
              <Text variant="caption" color="muted">Trend</Text>
              <TrendIndicator
                percentageChange={trendPercentage}
                direction={trendPercentage > 0 ? 'up' : trendPercentage < 0 ? 'down' : 'neutral'}
                invertColors
                showBackground
                size="md"
              />
            </View>
          </View>
          <View style={styles.summaryRow}>
            <View style={styles.summaryItem}>
              <Text variant="caption" color="muted">
                Avg per {viewMode === 'daily' ? 'Day' : viewMode === 'weekly' ? 'Week' : 'Month'}
              </Text>
              <Text variant="body" weight="semiBold">{formatAmount(averageValue)}</Text>
            </View>
            <View style={styles.summaryItem}>
              <Text variant="caption" color="muted">Transactions</Text>
              <Text variant="body" weight="semiBold">{stats.totalCount}</Text>
            </View>
          </View>
        </Card>

        {/* View Mode Selector */}
        <View style={styles.viewModeSelector}>
          {VIEW_MODES.map((option) => (
            <Pressable
              key={option.key}
              onPress={() => setViewMode(option.key)}
              style={[
                styles.viewModeButton,
                viewMode === option.key && { borderBottomColor: colors.primary, borderBottomWidth: 2 },
              ]}
            >
              <Text
                variant="body"
                weight={viewMode === option.key ? 'semiBold' : 'medium'}
                color={viewMode === option.key ? 'primary' : 'secondary'}
              >
                {option.label}
              </Text>
            </Pressable>
          ))}
        </View>

        {/* Line Chart */}
        {trendSeries[0]?.data.length > 1 && (
          <Card style={styles.card}>
            <Text variant="body" weight="semiBold" style={styles.cardTitle}>
              Spending Over Time
            </Text>
            <LineChart
              series={trendSeries}
              width={320}
              height={220}
              showGrid
              showPoints={aggregatedData.length <= 30}
              showXLabels
              showYLabels
              curved
              showLegend={false}
            />
          </Card>
        )}

        {/* Bar Chart */}
        {barChartData.length > 0 && (
          <Card style={styles.card}>
            <Text variant="body" weight="semiBold" style={styles.cardTitle}>
              {viewMode === 'daily' ? 'Last 12 Days' : viewMode === 'weekly' ? 'Last 12 Weeks' : 'Last 12 Months'}
            </Text>
            <BarChart
              data={barChartData}
              height={200}
              showValues
              valuePosition="top"
              showGrid
              gridLines={4}
            />
          </Card>
        )}

        {/* Category Distribution */}
        {categoryItems.length > 0 && (
          <Card style={styles.card}>
            <Text variant="body" weight="semiBold" style={styles.cardTitle}>
              Category Distribution
            </Text>
            <CompactCategoryBar
              items={categoryItems}
              height={32}
              rounded
            />
            <View style={styles.categoryLegend}>
              {categoryItems.slice(0, 5).map((item) => (
                <View key={item.id} style={styles.legendItem}>
                  <View style={[styles.legendDot, { backgroundColor: item.color }]} />
                  <Text variant="caption" color="muted" numberOfLines={1}>
                    {item.name} ({item.percentage.toFixed(0)}%)
                  </Text>
                </View>
              ))}
            </View>
          </Card>
        )}

        {/* Insights */}
        <Card style={styles.card}>
          <Text variant="body" weight="semiBold" style={styles.cardTitle}>
            Insights
          </Text>
          <View style={styles.insightsList}>
            <View style={styles.insightItem}>
              <View style={styles.insightRow}>
                {trendPercentage > 10 ? (
                  <IconTrendingUp size={18} color={colors.error} strokeWidth={1.5} />
                ) : trendPercentage > 0 ? (
                  <IconChartBar size={18} color={colors.warning} strokeWidth={1.5} />
                ) : trendPercentage < -10 ? (
                  <IconTrendingDown size={18} color={colors.success} strokeWidth={1.5} />
                ) : trendPercentage < 0 ? (
                  <IconChartBar size={18} color={colors.success} strokeWidth={1.5} />
                ) : (
                  <IconArrowRight size={18} color={colors.textMuted} strokeWidth={1.5} />
                )}
                <Text variant="body" style={styles.insightText}>
                  {trendPercentage > 10
                    ? 'Spending increased significantly'
                    : trendPercentage > 0
                    ? 'Spending slightly up'
                    : trendPercentage < -10
                    ? 'Great job! Spending decreased'
                    : trendPercentage < 0
                    ? 'Spending slightly down'
                    : 'Spending remained stable'}
                </Text>
              </View>
            </View>
            {stats.uniqueMerchants > 0 && (
              <View style={styles.insightItem}>
                <View style={styles.insightRow}>
                  <IconBuildingStore size={18} color={colors.primary} strokeWidth={1.5} />
                  <Text variant="body" style={styles.insightText}>
                    You visited {stats.uniqueMerchants} different merchants
                  </Text>
                </View>
              </View>
            )}
            {stats.avgAmount > 0 && (
              <View style={styles.insightItem}>
                <View style={styles.insightRow}>
                  <IconCreditCard size={18} color={colors.primary} strokeWidth={1.5} />
                  <Text variant="body" style={styles.insightText}>
                    Average transaction: {formatAmount(stats.avgAmount)}
                  </Text>
                </View>
              </View>
            )}
            {categoryItems[0] && (
              <View style={styles.insightItem}>
                <View style={styles.insightRow}>
                  <IconTrophy size={18} color={colors.warning} strokeWidth={1.5} />
                  <Text variant="body" style={styles.insightText}>
                    Top category: {categoryItems[0].name}
                  </Text>
                </View>
              </View>
            )}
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
  summaryCard: {
    marginBottom: spacing[4],
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing[3],
  },
  summaryItem: {
    flex: 1,
  },
  viewModeSelector: {
    flexDirection: 'row',
    marginBottom: spacing[4],
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.1)',
  },
  viewModeButton: {
    flex: 1,
    paddingVertical: spacing[3],
    alignItems: 'center',
  },
  card: {
    marginBottom: spacing[4],
  },
  cardTitle: {
    marginBottom: spacing[3],
  },
  categoryLegend: {
    marginTop: spacing[3],
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing[3],
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[1],
  },
  legendDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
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
  insightText: {
    marginLeft: spacing[2],
    flex: 1,
  },
});

// =============================================================================
// DEFAULT EXPORT
// =============================================================================

export default TrendReportScreen;
