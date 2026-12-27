/**
 * ExportReportScreen
 * Export analytics reports in various formats
 */

import React, { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, View, Pressable, Alert } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import {
  IconFileText,
  IconFileSpreadsheet,
  IconChartLine,
  IconCheck,
} from '@tabler/icons-react-native';
import { useThemeColors } from '../../theme';
import { spacing, borderRadius } from '../../theme/tokens';
import { Text } from '../../components/ui/Text';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { ScreenContainer } from '../../components/layout/ScreenContainer';
import { Header } from '../../components/layout/Header';
import { useExpenseStore } from '../../store/slices/expenses';
import { useSettingsStore } from '../../store/slices/settings';
import type { ISODateString } from '../../types';

// =============================================================================
// TYPES
// =============================================================================

type ExportFormat = 'pdf' | 'csv' | 'excel';
type ReportType = 'summary' | 'detailed' | 'category' | 'merchant';
type TimePeriod = 'week' | 'month' | 'quarter' | 'year' | 'custom';

// Icon component type
type IconComponent = React.ComponentType<{ size?: number; color?: string; strokeWidth?: number }>;

interface FormatOption {
  key: ExportFormat;
  label: string;
  icon: IconComponent;
  description: string;
}

interface ReportOption {
  key: ReportType;
  label: string;
  description: string;
}

// =============================================================================
// CONSTANTS
// =============================================================================

const FORMAT_OPTIONS: FormatOption[] = [
  {
    key: 'pdf',
    label: 'PDF Report',
    icon: IconFileText,
    description: 'Best for sharing and printing',
  },
  {
    key: 'csv',
    label: 'CSV File',
    icon: IconFileSpreadsheet,
    description: 'For spreadsheet apps',
  },
  {
    key: 'excel',
    label: 'Excel File',
    icon: IconChartLine,
    description: 'Formatted spreadsheet',
  },
];

const REPORT_OPTIONS: ReportOption[] = [
  {
    key: 'summary',
    label: 'Summary Report',
    description: 'Overview with totals and trends',
  },
  {
    key: 'detailed',
    label: 'Detailed Transactions',
    description: 'All transactions with details',
  },
  {
    key: 'category',
    label: 'Category Breakdown',
    description: 'Spending by category',
  },
  {
    key: 'merchant',
    label: 'Merchant Analysis',
    description: 'Spending by merchant',
  },
];

const PERIOD_OPTIONS: { key: TimePeriod; label: string }[] = [
  { key: 'week', label: 'This Week' },
  { key: 'month', label: 'This Month' },
  { key: 'quarter', label: 'This Quarter' },
  { key: 'year', label: 'This Year' },
  { key: 'custom', label: 'Custom Range' },
];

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
    case 'custom':
      start = new Date(now.getFullYear(), now.getMonth(), 1);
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

// =============================================================================
// COMPONENT
// =============================================================================

export const ExportReportScreen: React.FC = () => {
  const colors = useThemeColors();
  const navigation = useNavigation();

  const [selectedFormat, setSelectedFormat] = useState<ExportFormat>('pdf');
  const [selectedReport, setSelectedReport] = useState<ReportType>('summary');
  const [selectedPeriod, setSelectedPeriod] = useState<TimePeriod>('month');
  const [isExporting, setIsExporting] = useState(false);

  // Store data
  const getExpenseStats = useExpenseStore((state) => state.getExpenseStats);
  const getCategorySpending = useExpenseStore((state) => state.getCategorySpending);
  const getAllExpenses = useExpenseStore((state) => state.getAllExpenses);
  const currency = useSettingsStore((state) => state.currency);

  // Calculate date range
  const { start, end } = getDateRange(selectedPeriod);

  // Get stats for preview
  const stats = useMemo(
    () => getExpenseStats(start, end),
    [getExpenseStats, start, end]
  );

  const categorySpending = useMemo(
    () => getCategorySpending(start, end),
    [getCategorySpending, start, end]
  );

  const expenses = useMemo(() => {
    const all = getAllExpenses();
    return all.filter((exp) => exp.date >= start && exp.date <= end);
  }, [getAllExpenses, start, end]);

  const handleExport = async () => {
    setIsExporting(true);

    try {
      // Simulate export process
      await new Promise((resolve) => setTimeout(resolve, 1500));

      // In a real app, this would:
      // 1. Generate the report data
      // 2. Create the file in the selected format
      // 3. Save or share the file

      Alert.alert(
        'Export Complete',
        `Your ${selectedReport} report has been exported as ${selectedFormat.toUpperCase()}.`,
        [
          { text: 'Share', onPress: () => {} },
          { text: 'Done', style: 'cancel' },
        ]
      );
    } catch (error) {
      Alert.alert('Export Failed', 'There was an error exporting your report. Please try again.');
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <ScreenContainer>
      <Header
        title="Export Report"
        onBack={() => navigation.goBack()}
      />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Report Type Selection */}
        <Text variant="body" weight="semiBold" style={styles.sectionTitle}>
          Report Type
        </Text>
        <View style={styles.optionsList}>
          {REPORT_OPTIONS.map((option) => (
            <Pressable
              key={option.key}
              onPress={() => setSelectedReport(option.key)}
              style={[
                styles.optionCard,
                { borderColor: colors.border },
                selectedReport === option.key && {
                  borderColor: colors.primary,
                  backgroundColor: colors.primaryLight,
                },
              ]}
            >
              <View style={styles.optionContent}>
                <Text
                  variant="body"
                  weight={selectedReport === option.key ? 'semiBold' : 'medium'}
                >
                  {option.label}
                </Text>
                <Text variant="caption" color="muted">
                  {option.description}
                </Text>
              </View>
              <View
                style={[
                  styles.radioOuter,
                  { borderColor: selectedReport === option.key ? colors.primary : colors.border },
                ]}
              >
                {selectedReport === option.key && (
                  <View style={[styles.radioInner, { backgroundColor: colors.primary }]} />
                )}
              </View>
            </Pressable>
          ))}
        </View>

        {/* Time Period Selection */}
        <Text variant="body" weight="semiBold" style={styles.sectionTitle}>
          Time Period
        </Text>
        <View style={styles.periodSelector}>
          {PERIOD_OPTIONS.map((option) => (
            <Pressable
              key={option.key}
              onPress={() => setSelectedPeriod(option.key)}
              style={[
                styles.periodButton,
                selectedPeriod === option.key && { backgroundColor: colors.primary },
              ]}
            >
              <Text
                variant="caption"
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

        {/* Format Selection */}
        <Text variant="body" weight="semiBold" style={styles.sectionTitle}>
          Export Format
        </Text>
        <View style={styles.formatGrid}>
          {FORMAT_OPTIONS.map((option) => {
            const IconComp = option.icon;
            const isSelected = selectedFormat === option.key;
            return (
              <Pressable
                key={option.key}
                onPress={() => setSelectedFormat(option.key)}
                style={[
                  styles.formatCard,
                  { borderColor: colors.border },
                  isSelected && {
                    borderColor: colors.primary,
                    backgroundColor: colors.primaryLight,
                  },
                ]}
              >
                <View style={styles.formatIconContainer}>
                  <IconComp
                    size={28}
                    color={isSelected ? colors.primary : colors.textSecondary}
                    strokeWidth={1.5}
                  />
                </View>
                <Text
                  variant="bodySmall"
                  weight={isSelected ? 'semiBold' : 'medium'}
                >
                  {option.label}
                </Text>
                <Text variant="caption" color="muted" align="center">
                  {option.description}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {/* Preview Card */}
        <Card style={styles.previewCard}>
          <Text variant="body" weight="semiBold" style={styles.cardTitle}>
            Report Preview
          </Text>

          <View style={styles.previewRow}>
            <Text variant="caption" color="muted">Period</Text>
            <Text variant="bodySmall" weight="medium">
              {new Date(start).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
              {' - '}
              {new Date(end).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
            </Text>
          </View>

          <View style={styles.previewRow}>
            <Text variant="caption" color="muted">Total Transactions</Text>
            <Text variant="bodySmall" weight="medium">{stats.totalCount}</Text>
          </View>

          <View style={styles.previewRow}>
            <Text variant="caption" color="muted">Total Amount</Text>
            <Text variant="bodySmall" weight="medium">{formatAmount(stats.totalAmount)}</Text>
          </View>

          <View style={styles.previewRow}>
            <Text variant="caption" color="muted">Categories</Text>
            <Text variant="bodySmall" weight="medium">{stats.uniqueCategories}</Text>
          </View>

          <View style={styles.previewRow}>
            <Text variant="caption" color="muted">Merchants</Text>
            <Text variant="bodySmall" weight="medium">{stats.uniqueMerchants}</Text>
          </View>

          {selectedReport === 'detailed' && (
            <View style={[styles.previewNote, { backgroundColor: colors.warningLight }]}>
              <Text variant="caption" style={{ color: colors.warning }}>
                This report will include {expenses.length} individual transactions
              </Text>
            </View>
          )}
        </Card>

        {/* Export Options */}
        <Card style={styles.optionsCard}>
          <Text variant="body" weight="semiBold" style={styles.cardTitle}>
            Options
          </Text>

          <Pressable style={styles.optionRow}>
            <Text variant="bodySmall">Include charts and graphs</Text>
            <View style={[styles.checkbox, { borderColor: colors.primary, backgroundColor: colors.primary }]}>
              <IconCheck size={14} color="#FFFFFF" strokeWidth={2.5} />
            </View>
          </Pressable>

          <Pressable style={styles.optionRow}>
            <Text variant="bodySmall">Include transaction notes</Text>
            <View style={[styles.checkbox, { borderColor: colors.border }]} />
          </Pressable>

          <Pressable style={styles.optionRow}>
            <Text variant="bodySmall">Include tags</Text>
            <View style={[styles.checkbox, { borderColor: colors.border }]} />
          </Pressable>
        </Card>
      </ScrollView>

      {/* Export Button */}
      <View style={[styles.footer, { borderTopColor: colors.border }]}>
        <Button
          variant="primary"
          size="lg"
          fullWidth
          onPress={handleExport}
          loading={isExporting}
          disabled={expenses.length === 0}
        >
          {isExporting ? 'Exporting...' : `Export ${selectedFormat.toUpperCase()}`}
        </Button>
        {expenses.length === 0 && (
          <Text variant="caption" color="muted" align="center" style={styles.noDataText}>
            No transactions in selected period
          </Text>
        )}
      </View>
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
  sectionTitle: {
    marginBottom: spacing[3],
    marginTop: spacing[2],
  },
  optionsList: {
    gap: spacing[2],
    marginBottom: spacing[4],
  },
  optionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing[4],
    borderWidth: 1,
    borderRadius: borderRadius.lg,
  },
  optionContent: {
    flex: 1,
  },
  radioOuter: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  periodSelector: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing[2],
    marginBottom: spacing[4],
  },
  periodButton: {
    paddingVertical: spacing[2],
    paddingHorizontal: spacing[3],
    borderRadius: 8,
    backgroundColor: 'rgba(0,0,0,0.05)',
  },
  formatGrid: {
    flexDirection: 'row',
    gap: spacing[3],
    marginBottom: spacing[4],
  },
  formatCard: {
    flex: 1,
    padding: spacing[4],
    borderWidth: 1,
    borderRadius: borderRadius.lg,
    alignItems: 'center',
    gap: spacing[2],
  },
  formatIconContainer: {
    marginBottom: spacing[1],
  },
  previewCard: {
    marginBottom: spacing[4],
  },
  cardTitle: {
    marginBottom: spacing[3],
  },
  previewRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing[2],
  },
  previewNote: {
    marginTop: spacing[3],
    padding: spacing[3],
    borderRadius: borderRadius.md,
  },
  optionsCard: {
    marginBottom: spacing[4],
  },
  optionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing[3],
  },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 4,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  footer: {
    padding: spacing[4],
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  noDataText: {
    marginTop: spacing[2],
  },
});

// =============================================================================
// DEFAULT EXPORT
// =============================================================================

export default ExportReportScreen;
