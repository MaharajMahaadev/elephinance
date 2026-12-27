/**
 * CategoryDetailScreen
 * Detailed analytics for a specific category
 */

import React, { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, View, Pressable, FlatList } from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { useThemeColors } from '../../theme';
import { CategoryIcon, getCategoryColor } from '../../utils/categoryIcons';
import { spacing } from '../../theme/tokens';
import { Text } from '../../components/ui/Text';
import { Card } from '../../components/ui/Card';
import { ScreenContainer } from '../../components/layout/ScreenContainer';
import { Header } from '../../components/layout/Header';
import { LineChart, LineChartSeries } from '../../components/charts/LineChart';
import { BarChart, BarChartData } from '../../components/charts/BarChart';
import { TrendIndicator } from '../../components/charts/TrendIndicator';
import { SparkLine } from '../../components/charts/SparkLine';
import { useExpenseStore } from '../../store/slices/expenses';
import type { Expense, ISODateString } from '../../types';

// =============================================================================
// TYPES
// =============================================================================

type RouteParams = {
  CategoryDetail: {
    categoryId: string;
    categoryName: string;
  };
};

type TimePeriod = 'week' | 'month' | 'quarter' | 'year';

// =============================================================================
// CONSTANTS
// =============================================================================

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

function formatDate(dateStr: string): string {
  const date = new Date(dateStr);
  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
  });
}

function formatTime(timeStr?: string | null): string {
  if (!timeStr) return '';
  const [hours, minutes] = timeStr.split(':').map(Number);
  const period = hours >= 12 ? 'PM' : 'AM';
  const displayHours = hours % 12 || 12;
  return `${displayHours}:${minutes.toString().padStart(2, '0')} ${period}`;
}

// =============================================================================
// EXPENSE ITEM
// =============================================================================

interface ExpenseItemProps {
  expense: Expense;
  onPress: () => void;
}

const ExpenseItem: React.FC<ExpenseItemProps> = ({ expense, onPress }) => {
  const colors = useThemeColors();

  return (
    <Pressable
      onPress={onPress}
      style={[styles.expenseItem, { borderBottomColor: colors.border }]}
    >
      <View style={styles.expenseLeft}>
        <Text variant="body" weight="medium" numberOfLines={1}>
          {expense.merchant}
        </Text>
        <Text variant="caption" color="muted">
          {formatDate(expense.date)} {expense.time && `• ${formatTime(expense.time)}`}
        </Text>
      </View>
      <Text variant="body" weight="semiBold" style={{ color: colors.error }}>
        -{formatAmount(expense.amount)}
      </Text>
    </Pressable>
  );
};

// =============================================================================
// COMPONENT
// =============================================================================

export const CategoryDetailScreen: React.FC = () => {
  const colors = useThemeColors();
  const navigation = useNavigation();
  const route = useRoute<RouteProp<RouteParams, 'CategoryDetail'>>();

  const { categoryId, categoryName } = route.params;

  const [selectedPeriod, setSelectedPeriod] = useState<TimePeriod>('month');

  // Store data
  const getExpensesByCategory = useExpenseStore((state) => state.getExpensesByCategory);
  const getTotalByCategory = useExpenseStore((state) => state.getTotalByCategory);

  // Calculate date ranges
  const { start, end } = getDateRange(selectedPeriod);
  const { start: prevStart, end: prevEnd } = getPreviousPeriodRange(selectedPeriod);

  // Get category expenses
  const allCategoryExpenses = useMemo(
    () => getExpensesByCategory(categoryId),
    [getExpensesByCategory, categoryId]
  );

  const periodExpenses = useMemo(
    () => allCategoryExpenses.filter((exp) => exp.date >= start && exp.date <= end),
    [allCategoryExpenses, start, end]
  );

  const currentTotal = useMemo(
    () => getTotalByCategory(categoryId, start, end),
    [getTotalByCategory, categoryId, start, end]
  );

  const previousTotal = useMemo(
    () => getTotalByCategory(categoryId, prevStart, prevEnd),
    [getTotalByCategory, categoryId, prevStart, prevEnd]
  );

  // Daily totals for chart
  const dailyTotals = useMemo(() => {
    const totals: Record<string, number> = {};
    for (const exp of periodExpenses) {
      totals[exp.date] = (totals[exp.date] ?? 0) + exp.amount;
    }

    // Fill in missing days
    const result: { date: string; total: number }[] = [];
    const current = new Date(start);
    const endDate = new Date(end);

    while (current <= endDate) {
      const dateStr = current.toISOString().split('T')[0];
      result.push({
        date: dateStr,
        total: totals[dateStr] ?? 0,
      });
      current.setDate(current.getDate() + 1);
    }

    return result;
  }, [periodExpenses, start, end]);

  // Top merchants in this category
  const topMerchants = useMemo(() => {
    const merchantTotals: Record<string, { merchant: string; total: number; count: number }> = {};

    for (const exp of periodExpenses) {
      const key = exp.merchantNormalized;
      if (!merchantTotals[key]) {
        merchantTotals[key] = { merchant: exp.merchant, total: 0, count: 0 };
      }
      merchantTotals[key].total += exp.amount;
      merchantTotals[key].count += 1;
    }

    return Object.values(merchantTotals)
      .sort((a, b) => b.total - a.total)
      .slice(0, 5);
  }, [periodExpenses]);

  // Chart data
  const trendSeries: LineChartSeries[] = useMemo(
    () => [
      {
        id: 'category',
        name: categoryName,
        data: dailyTotals.map((day, index) => ({
          x: index,
          y: day.total,
          label: new Date(day.date).toLocaleDateString('en-IN', { day: 'numeric' }),
        })),
        color: colors.primary,
        showFill: true,
      },
    ],
    [dailyTotals, categoryName, colors.primary]
  );

  const merchantBarData: BarChartData[] = useMemo(
    () =>
      topMerchants.map((m, index) => ({
        id: String(index),
        label: m.merchant,
        value: m.total,
        color: colors.primary,
      })),
    [topMerchants, colors.primary]
  );

  const sparkData = useMemo(
    () => dailyTotals.map((d) => d.total),
    [dailyTotals]
  );

  const handleExpensePress = (expense: Expense) => {
    navigation.navigate('ExpenseDetail' as never, { expenseId: expense.id } as never);
  };

  const renderExpenseItem = ({ item }: { item: Expense }) => (
    <ExpenseItem expense={item} onPress={() => handleExpensePress(item)} />
  );

  return (
    <ScreenContainer>
      <Header
        title={categoryName}
        onBack={() => navigation.goBack()}
      />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Category Header */}
        <Card style={styles.headerCard}>
          <View style={styles.headerRow}>
            <View style={[styles.iconContainer, { backgroundColor: `${getCategoryColor(categoryId)}15` }]}>
              <CategoryIcon category={categoryId} size={28} color={getCategoryColor(categoryId)} />
            </View>
            <View style={styles.headerInfo}>
              <Text variant="caption" color="muted">
                Total Spent
              </Text>
              <Text variant="h2" weight="bold">
                {formatAmount(currentTotal)}
              </Text>
              <TrendIndicator
                value={currentTotal}
                previousValue={previousTotal}
                invertColors
                showBackground
                size="sm"
              />
            </View>
            <SparkLine
              data={sparkData}
              width={80}
              height={40}
              autoColor
              showFill
            />
          </View>

          {/* Period Tabs */}
          <View style={styles.periodTabs}>
            {(['week', 'month', 'quarter', 'year'] as TimePeriod[]).map((period) => (
              <Pressable
                key={period}
                onPress={() => setSelectedPeriod(period)}
                style={[
                  styles.periodTab,
                  selectedPeriod === period && { backgroundColor: colors.primary },
                ]}
              >
                <Text
                  variant="caption"
                  weight={selectedPeriod === period ? 'semiBold' : 'medium'}
                  style={
                    selectedPeriod === period
                      ? { color: '#FFFFFF' }
                      : { color: colors.textSecondary }
                  }
                >
                  {period.charAt(0).toUpperCase() + period.slice(1)}
                </Text>
              </Pressable>
            ))}
          </View>
        </Card>

        {/* Stats Grid */}
        <View style={styles.statsGrid}>
          <Card style={styles.statCard}>
            <Text variant="caption" color="muted">Transactions</Text>
            <Text variant="h4" weight="bold">{periodExpenses.length}</Text>
          </Card>
          <Card style={styles.statCard}>
            <Text variant="caption" color="muted">Average</Text>
            <Text variant="h4" weight="bold">
              {periodExpenses.length > 0
                ? formatAmount(currentTotal / periodExpenses.length)
                : '₹0'}
            </Text>
          </Card>
          <Card style={styles.statCard}>
            <Text variant="caption" color="muted">Merchants</Text>
            <Text variant="h4" weight="bold">{topMerchants.length}</Text>
          </Card>
        </View>

        {/* Spending Trend */}
        {dailyTotals.length > 1 && (
          <Card style={styles.card}>
            <Text variant="body" weight="semiBold" style={styles.cardTitle}>
              Spending Trend
            </Text>
            <LineChart
              series={trendSeries}
              width={320}
              height={180}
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
              height={180}
              horizontal
              showValues
              showGrid={false}
            />
          </Card>
        )}

        {/* Recent Transactions */}
        <Card style={styles.card}>
          <Text variant="body" weight="semiBold" style={styles.cardTitle}>
            Recent Transactions
          </Text>
          {periodExpenses.length > 0 ? (
            <FlatList
              data={periodExpenses.slice(0, 10)}
              keyExtractor={(item) => item.id}
              renderItem={renderExpenseItem}
              scrollEnabled={false}
            />
          ) : (
            <View style={styles.emptyState}>
              <Text variant="body" color="muted">No transactions this period</Text>
            </View>
          )}

          {periodExpenses.length > 10 && (
            <Pressable style={styles.viewAllButton}>
              <Text variant="bodySmall" color="primary" weight="medium">
                View all {periodExpenses.length} transactions
              </Text>
            </Pressable>
          )}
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
  headerCard: {
    marginBottom: spacing[4],
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing[4],
  },
  iconContainer: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing[3],
  },
  headerInfo: {
    flex: 1,
    gap: spacing[1],
  },
  periodTabs: {
    flexDirection: 'row',
    gap: spacing[2],
  },
  periodTab: {
    flex: 1,
    paddingVertical: spacing[2],
    paddingHorizontal: spacing[2],
    borderRadius: 8,
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.05)',
  },
  statsGrid: {
    flexDirection: 'row',
    gap: spacing[3],
    marginBottom: spacing[4],
  },
  statCard: {
    flex: 1,
    alignItems: 'center',
  },
  card: {
    marginBottom: spacing[4],
  },
  cardTitle: {
    marginBottom: spacing[3],
  },
  expenseItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing[3],
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  expenseLeft: {
    flex: 1,
    marginRight: spacing[3],
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing[6],
  },
  viewAllButton: {
    alignItems: 'center',
    paddingTop: spacing[3],
    marginTop: spacing[2],
  },
});

// =============================================================================
// DEFAULT EXPORT
// =============================================================================

export default CategoryDetailScreen;
