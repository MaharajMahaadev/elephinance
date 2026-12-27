/**
 * AnalyticsScreen
 * Main analytics dashboard with spending insights
 */

import React, { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, View, Pressable } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { IconShare } from '@tabler/icons-react-native';
import { useThemeColors } from '../../theme';
import { spacing } from '../../theme/tokens';
import { Text } from '../../components/ui/Text';
import { Card } from '../../components/ui/Card';
import { ScreenContainer } from '../../components/layout/ScreenContainer';
import { Header } from '../../components/layout/Header';
import { PieChart, PieChartSegment } from '../../components/charts/PieChart';
import { BarChart, BarChartData } from '../../components/charts/BarChart';
import { LineChart, LineChartSeries } from '../../components/charts/LineChart';
import { CategoryProgressBar, CategoryProgressItem } from '../../components/charts/CategoryProgressBar';
import { TrendIndicator, TrendComparison } from '../../components/charts/TrendIndicator';
import { SparkLine } from '../../components/charts/SparkLine';
import { useExpenseStore } from '../../store/slices/expenses';
import type { ISODateString } from '../../types';

// =============================================================================
// TYPES
// =============================================================================

type TimePeriod = 'week' | 'month' | 'quarter' | 'year';

interface PeriodOption {
  key: TimePeriod;
  label: string;
}

// =============================================================================
// CONSTANTS
// =============================================================================

const PERIOD_OPTIONS: PeriodOption[] = [
  { key: 'week', label: 'Week' },
  { key: 'month', label: 'Month' },
  { key: 'quarter', label: 'Quarter' },
  { key: 'year', label: 'Year' },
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

function getDateRange(period: TimePeriod): { start: ISODateString; end: ISODateString } {
  const now = new Date();
  let start: Date;

  switch (period) {
    case 'week':
      start = new Date(now);
      start.setDate(now.getDate() - 7);
      break;
    case 'month':
      start = new Date(now.getFullYear(), now.getMonth(), 1);
      break;
    case 'quarter':
      const quarterMonth = Math.floor(now.getMonth() / 3) * 3;
      start = new Date(now.getFullYear(), quarterMonth, 1);
      break;
    case 'year':
      start = new Date(now.getFullYear(), 0, 1);
      break;
  }

  return {
    start: start.toISOString().split('T')[0] as ISODateString,
    end: now.toISOString().split('T')[0] as ISODateString,
  };
}

function getPreviousPeriodRange(period: TimePeriod): { start: ISODateString; end: ISODateString } {
  const { start, end } = getDateRange(period);
  const startDate = new Date(start);
  const endDate = new Date(end);
  const daysDiff = Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24));

  const prevEnd = new Date(startDate);
  prevEnd.setDate(prevEnd.getDate() - 1);
  const prevStart = new Date(prevEnd);
  prevStart.setDate(prevStart.getDate() - daysDiff);

  return {
    start: prevStart.toISOString().split('T')[0] as ISODateString,
    end: prevEnd.toISOString().split('T')[0] as ISODateString,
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

function getPeriodLabel(period: TimePeriod): string {
  const now = new Date();
  switch (period) {
    case 'week':
      return 'This Week';
    case 'month':
      return now.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });
    case 'quarter':
      const quarter = Math.floor(now.getMonth() / 3) + 1;
      return `Q${quarter} ${now.getFullYear()}`;
    case 'year':
      return String(now.getFullYear());
  }
}

// =============================================================================
// COMPONENT
// =============================================================================

export const AnalyticsScreen: React.FC = () => {
  const colors = useThemeColors();
  const navigation = useNavigation();

  const [selectedPeriod, setSelectedPeriod] = useState<TimePeriod>('month');
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | undefined>();

  // Store data
  const getCategorySpending = useExpenseStore((state) => state.getCategorySpending);
  const getDailyTotals = useExpenseStore((state) => state.getDailyTotals);
  const getExpenseStats = useExpenseStore((state) => state.getExpenseStats);
  const getTopMerchants = useExpenseStore((state) => state.getTopMerchants);

  // Calculate date ranges
  const { start, end } = getDateRange(selectedPeriod);
  const { start: prevStart, end: prevEnd } = getPreviousPeriodRange(selectedPeriod);

  // Get spending data
  const categorySpending = useMemo(
    () => getCategorySpending(start, end),
    [getCategorySpending, start, end]
  );

  const prevCategorySpending = useMemo(
    () => getCategorySpending(prevStart, prevEnd),
    [getCategorySpending, prevStart, prevEnd]
  );

  const dailyTotals = useMemo(
    () => getDailyTotals(start, end),
    [getDailyTotals, start, end]
  );

  const stats = useMemo(
    () => getExpenseStats(start, end),
    [getExpenseStats, start, end]
  );

  const prevStats = useMemo(
    () => getExpenseStats(prevStart, prevEnd),
    [getExpenseStats, prevStart, prevEnd]
  );

  const topMerchants = useMemo(
    () => getTopMerchants(5, start, end),
    [getTopMerchants, start, end]
  );

  // Transform data for charts
  const pieChartSegments: PieChartSegment[] = useMemo(
    () =>
      categorySpending.map((cat) => ({
        id: cat.categoryId,
        label: CATEGORY_NAMES[cat.categoryId] ?? cat.categoryId,
        value: cat.total,
        color: CATEGORY_COLORS[cat.categoryId] ?? colors.primary,
      })),
    [categorySpending, colors.primary]
  );

  const categoryProgressItems: CategoryProgressItem[] = useMemo(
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

  const dailyChartData: BarChartData[] = useMemo(
    () =>
      dailyTotals.slice(-7).map((day) => ({
        id: day.date,
        label: new Date(day.date).toLocaleDateString('en-IN', { weekday: 'short' }),
        value: day.total,
        color: colors.primary,
      })),
    [dailyTotals, colors.primary]
  );

  const trendData: number[] = useMemo(
    () => dailyTotals.map((day) => day.total),
    [dailyTotals]
  );

  const trendSeries: LineChartSeries[] = useMemo(
    () => [
      {
        id: 'spending',
        name: 'Daily Spending',
        data: dailyTotals.map((day, index) => ({
          x: index,
          y: day.total,
          label: new Date(day.date).toLocaleDateString('en-IN', { day: 'numeric' }),
        })),
        color: colors.primary,
        showFill: true,
      },
    ],
    [dailyTotals, colors.primary]
  );

  const merchantBarData: BarChartData[] = useMemo(
    () =>
      topMerchants.map((m) => ({
        id: m.merchantNormalized,
        label: m.merchant,
        value: m.total,
        color: colors.primary,
      })),
    [topMerchants, colors.primary]
  );

  const handleCategoryPress = (segment: PieChartSegment) => {
    setSelectedCategoryId(selectedCategoryId === segment.id ? undefined : segment.id);
  };

  const handleExport = () => {
    navigation.navigate('ExportReportScreen' as never);
  };

  const handleViewTrends = () => {
    navigation.navigate('TrendReportScreen' as never);
  };

  const handleViewComparison = () => {
    navigation.navigate('ComparisonScreen' as never);
  };

  return (
    <ScreenContainer>
      <Header
        title="Analytics"
        showMenu
        rightActions={[
          {
            icon: IconShare,
            onPress: handleExport,
            accessibilityLabel: 'Export report',
          },
        ]}
      />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Period Selector */}
        <View style={styles.periodSelector}>
          {PERIOD_OPTIONS.map((option) => (
            <Pressable
              key={option.key}
              onPress={() => setSelectedPeriod(option.key)}
              style={[
                styles.periodButton,
                selectedPeriod === option.key && {
                  backgroundColor: colors.primary,
                },
              ]}
            >
              <Text
                variant="bodySmall"
                weight={selectedPeriod === option.key ? 'semiBold' : 'medium'}
                style={
                  selectedPeriod === option.key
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
          <View style={styles.summaryHeader}>
            <View>
              <Text variant="caption" color="muted">
                {getPeriodLabel(selectedPeriod)}
              </Text>
              <Text variant="h2" weight="bold">
                {formatAmount(stats.totalAmount)}
              </Text>
            </View>
            <View style={styles.summaryRight}>
              <TrendIndicator
                value={stats.totalAmount}
                previousValue={prevStats.totalAmount}
                invertColors
                showBackground
                size="md"
              />
              <SparkLine
                data={trendData}
                width={80}
                height={32}
                autoColor
                showFill
              />
            </View>
          </View>

          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <Text variant="caption" color="muted">Transactions</Text>
              <Text variant="body" weight="semiBold">{stats.totalCount}</Text>
            </View>
            <View style={styles.statItem}>
              <Text variant="caption" color="muted">Average</Text>
              <Text variant="body" weight="semiBold">{formatAmount(stats.avgAmount)}</Text>
            </View>
            <View style={styles.statItem}>
              <Text variant="caption" color="muted">Merchants</Text>
              <Text variant="body" weight="semiBold">{stats.uniqueMerchants}</Text>
            </View>
          </View>
        </Card>

        {/* Comparison Card */}
        <Card style={styles.card}>
          <Pressable onPress={handleViewComparison}>
            <View style={styles.cardHeader}>
              <Text variant="body" weight="semiBold">Period Comparison</Text>
              <Text variant="caption" color="primary">View Details →</Text>
            </View>
            <TrendComparison
              currentLabel={getPeriodLabel(selectedPeriod)}
              currentValue={stats.totalAmount}
              previousLabel="Previous Period"
              previousValue={prevStats.totalAmount}
              invertColors
            />
          </Pressable>
        </Card>

        {/* Category Breakdown - Pie Chart */}
        <Card style={styles.card}>
          <Text variant="body" weight="semiBold" style={styles.cardTitle}>
            Spending by Category
          </Text>
          {pieChartSegments.length > 0 ? (
            <PieChart
              segments={pieChartSegments}
              size={200}
              innerRadius={0.6}
              showCenter
              showLegend={false}
              onSegmentPress={handleCategoryPress}
              selectedId={selectedCategoryId}
            />
          ) : (
            <View style={styles.emptyState}>
              <Text variant="body" color="muted">No expenses this period</Text>
            </View>
          )}
        </Card>

        {/* Category List */}
        {categoryProgressItems.length > 0 && (
          <Card style={styles.card}>
            <Text variant="body" weight="semiBold" style={styles.cardTitle}>
              Category Breakdown
            </Text>
            <CategoryProgressBar
              items={categoryProgressItems}
              showPercentage
              showAmount
              maxItems={5}
              onItemPress={(item) => setSelectedCategoryId(item.id)}
              onViewAll={() => {}}
            />
          </Card>
        )}

        {/* Daily Spending Chart */}
        <Card style={styles.card}>
          <Pressable onPress={handleViewTrends}>
            <View style={styles.cardHeader}>
              <Text variant="body" weight="semiBold">Daily Spending</Text>
              <Text variant="caption" color="primary">View Trends →</Text>
            </View>
          </Pressable>
          {dailyChartData.length > 0 ? (
            <BarChart
              data={dailyChartData}
              height={180}
              showValues
              valuePosition="top"
              showGrid
              gridLines={4}
            />
          ) : (
            <View style={styles.emptyState}>
              <Text variant="body" color="muted">No data available</Text>
            </View>
          )}
        </Card>

        {/* Spending Trend */}
        {trendSeries[0]?.data.length > 1 && (
          <Card style={styles.card}>
            <Text variant="body" weight="semiBold" style={styles.cardTitle}>
              Spending Trend
            </Text>
            <LineChart
              series={trendSeries}
              width={320}
              height={200}
              showGrid
              showPoints
              showXLabels
              showYLabels
              curved
              showLegend={false}
            />
          </Card>
        )}

        {/* Top Merchants */}
        {merchantBarData.length > 0 && (
          <Card style={styles.card}>
            <Text variant="body" weight="semiBold" style={styles.cardTitle}>
              Top Merchants
            </Text>
            <BarChart
              data={merchantBarData}
              height={200}
              horizontal
              showValues
              showGrid={false}
            />
          </Card>
        )}

        {/* Quick Stats */}
        <Card style={styles.card}>
          <Text variant="body" weight="semiBold" style={styles.cardTitle}>
            Quick Stats
          </Text>
          <View style={styles.quickStatsGrid}>
            <View style={[styles.quickStatCard, { backgroundColor: colors.successLight }]}>
              <Text variant="caption" style={{ color: colors.success }}>Lowest Day</Text>
              <Text variant="body" weight="bold" style={{ color: colors.success }}>
                {formatAmount(stats.minAmount)}
              </Text>
            </View>
            <View style={[styles.quickStatCard, { backgroundColor: colors.errorLight }]}>
              <Text variant="caption" style={{ color: colors.error }}>Highest Day</Text>
              <Text variant="body" weight="bold" style={{ color: colors.error }}>
                {formatAmount(stats.maxAmount)}
              </Text>
            </View>
            <View style={[styles.quickStatCard, { backgroundColor: colors.primaryLight }]}>
              <Text variant="caption" style={{ color: colors.primary }}>Categories</Text>
              <Text variant="body" weight="bold" style={{ color: colors.primary }}>
                {stats.uniqueCategories}
              </Text>
            </View>
            <View style={[styles.quickStatCard, { backgroundColor: colors.warningLight }]}>
              <Text variant="caption" style={{ color: colors.warning }}>Daily Avg</Text>
              <Text variant="body" weight="bold" style={{ color: colors.warning }}>
                {formatAmount(stats.avgAmount)}
              </Text>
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
  periodSelector: {
    flexDirection: 'row',
    marginBottom: spacing[4],
    gap: spacing[2],
  },
  periodButton: {
    flex: 1,
    paddingVertical: spacing[2],
    paddingHorizontal: spacing[3],
    borderRadius: 8,
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.05)',
  },
  summaryCard: {
    marginBottom: spacing[4],
  },
  summaryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing[4],
  },
  summaryRight: {
    alignItems: 'flex-end',
    gap: spacing[2],
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  statItem: {
    alignItems: 'center',
  },
  card: {
    marginBottom: spacing[4],
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing[3],
  },
  cardTitle: {
    marginBottom: spacing[3],
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing[8],
  },
  quickStatsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing[3],
  },
  quickStatCard: {
    flex: 1,
    minWidth: '45%',
    padding: spacing[3],
    borderRadius: 12,
    alignItems: 'center',
  },
});

// =============================================================================
// DEFAULT EXPORT
// =============================================================================

export default AnalyticsScreen;
