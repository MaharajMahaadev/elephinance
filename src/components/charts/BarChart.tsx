/**
 * BarChart Component
 * Animated bar chart for comparisons and trends
 */

import React, { useMemo } from 'react';
import { View, StyleSheet, Pressable } from 'react-native';
import { useThemeColors } from '../../theme';
import { spacing, borderRadius } from '../../theme/tokens';
import { Text } from '../ui/Text';

// =============================================================================
// TYPES
// =============================================================================

export interface BarChartData {
  /** Bar identifier */
  id: string;
  /** Display label */
  label: string;
  /** Value */
  value: number;
  /** Optional bar color (defaults to primary) */
  color?: string;
  /** Secondary value for stacked/grouped bars */
  secondaryValue?: number;
  /** Secondary color */
  secondaryColor?: string;
}

export interface BarChartProps {
  /** Chart data */
  data: BarChartData[];
  /** Chart height */
  height?: number;
  /** Bar width (or 'auto' for equal distribution) */
  barWidth?: number | 'auto';
  /** Gap between bars */
  barGap?: number;
  /** Show values on bars */
  showValues?: boolean;
  /** Value position */
  valuePosition?: 'top' | 'inside';
  /** Show grid lines */
  showGrid?: boolean;
  /** Number of grid lines */
  gridLines?: number;
  /** Currency symbol for formatting */
  currencySymbol?: string;
  /** Horizontal layout */
  horizontal?: boolean;
  /** Stacked bars (for dual values) */
  stacked?: boolean;
  /** Callback when bar is pressed */
  onBarPress?: (item: BarChartData) => void;
  /** Selected bar ID */
  selectedId?: string;
  /** Bar border radius */
  barRadius?: number;
}

// =============================================================================
// HELPERS
// =============================================================================

function formatValue(value: number, symbol: string): string {
  if (value >= 10000000) {
    return `${symbol}${(value / 10000000).toFixed(1)}Cr`;
  }
  if (value >= 100000) {
    return `${symbol}${(value / 100000).toFixed(1)}L`;
  }
  if (value >= 1000) {
    return `${symbol}${(value / 1000).toFixed(1)}K`;
  }
  return `${symbol}${value.toFixed(0)}`;
}

// =============================================================================
// COMPONENT
// =============================================================================

export const BarChart: React.FC<BarChartProps> = ({
  data,
  height = 200,
  barWidth = 'auto',
  barGap = 8,
  showValues = true,
  valuePosition = 'top',
  showGrid = true,
  gridLines = 4,
  currencySymbol = '₹',
  horizontal = false,
  stacked = false,
  onBarPress,
  selectedId,
  barRadius = 4,
}) => {
  const colors = useThemeColors();

  // Calculate max value for scaling
  const maxValue = useMemo(() => {
    let max = 0;
    for (const item of data) {
      const total = stacked
        ? item.value + (item.secondaryValue ?? 0)
        : Math.max(item.value, item.secondaryValue ?? 0);
      if (total > max) max = total;
    }
    return max || 1;
  }, [data, stacked]);

  // Calculate bar dimensions
  const calculatedBarWidth = useMemo(() => {
    if (barWidth !== 'auto') return barWidth;
    const totalGaps = (data.length - 1) * barGap;
    const availableWidth = 100 - totalGaps / data.length;
    return availableWidth / data.length;
  }, [barWidth, barGap, data.length]);

  // Generate grid values
  const gridValues = useMemo(() => {
    const values: number[] = [];
    for (let i = 0; i <= gridLines; i++) {
      values.push((maxValue / gridLines) * i);
    }
    return values;
  }, [maxValue, gridLines]);

  // Empty state
  if (data.length === 0) {
    return (
      <View style={[styles.emptyContainer, { height }]}>
        <Text variant="body" color="muted">
          No data
        </Text>
      </View>
    );
  }

  const renderVerticalBars = () => (
    <View style={[styles.chartArea, { height }]}>
      {/* Grid Lines */}
      {showGrid && (
        <View style={styles.gridContainer}>
          {gridValues.map((value, index) => (
            <View key={index} style={styles.gridLine}>
              <Text variant="caption" color="muted" style={styles.gridLabel}>
                {formatValue(value, currencySymbol)}
              </Text>
              <View style={[styles.gridDash, { backgroundColor: colors.border }]} />
            </View>
          ))}
        </View>
      )}

      {/* Bars */}
      <View style={styles.barsContainer}>
        {data.map((item, index) => {
          const barHeight = (item.value / maxValue) * (height - 40);
          const secondaryHeight = item.secondaryValue
            ? (item.secondaryValue / maxValue) * (height - 40)
            : 0;
          const isSelected = selectedId === item.id;
          const barColor = item.color ?? colors.primary;

          return (
            <Pressable
              key={item.id}
              onPress={() => onBarPress?.(item)}
              style={[
                styles.barWrapper,
                { marginRight: index < data.length - 1 ? barGap : 0 },
              ]}
            >
              {/* Value Label (top) */}
              {showValues && valuePosition === 'top' && (
                <Text
                  variant="caption"
                  weight="medium"
                  color="muted"
                  style={styles.valueLabel}
                >
                  {formatValue(item.value, currencySymbol)}
                </Text>
              )}

              {/* Bar */}
              <View style={styles.barColumn}>
                {stacked && item.secondaryValue ? (
                  <>
                    <View
                      style={[
                        styles.bar,
                        {
                          height: secondaryHeight,
                          width: calculatedBarWidth,
                          backgroundColor: item.secondaryColor ?? colors.primaryLight,
                          borderTopLeftRadius: barRadius,
                          borderTopRightRadius: barRadius,
                          opacity: selectedId && !isSelected ? 0.4 : 1,
                        },
                      ]}
                    />
                    <View
                      style={[
                        styles.bar,
                        {
                          height: barHeight,
                          width: calculatedBarWidth,
                          backgroundColor: barColor,
                          borderBottomLeftRadius: barRadius,
                          borderBottomRightRadius: barRadius,
                          opacity: selectedId && !isSelected ? 0.4 : 1,
                        },
                      ]}
                    />
                  </>
                ) : (
                  <View
                    style={[
                      styles.bar,
                      {
                        height: barHeight,
                        width: calculatedBarWidth,
                        backgroundColor: barColor,
                        borderRadius: barRadius,
                        opacity: selectedId && !isSelected ? 0.4 : 1,
                      },
                    ]}
                  >
                    {showValues && valuePosition === 'inside' && barHeight > 30 && (
                      <Text
                        variant="caption"
                        weight="semiBold"
                        style={styles.insideValue}
                      >
                        {formatValue(item.value, currencySymbol)}
                      </Text>
                    )}
                  </View>
                )}
              </View>

              {/* Label */}
              <Text
                variant="caption"
                color="muted"
                align="center"
                numberOfLines={1}
                style={styles.barLabel}
              >
                {item.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );

  const renderHorizontalBars = () => (
    <View style={styles.horizontalChart}>
      {data.map((item, index) => {
        const barPercent = (item.value / maxValue) * 100;
        const isSelected = selectedId === item.id;
        const barColor = item.color ?? colors.primary;

        return (
          <Pressable
            key={item.id}
            onPress={() => onBarPress?.(item)}
            style={styles.horizontalBarWrapper}
          >
            <Text
              variant="bodySmall"
              weight="medium"
              numberOfLines={1}
              style={styles.horizontalLabel}
            >
              {item.label}
            </Text>
            <View style={styles.horizontalBarContainer}>
              <View
                style={[
                  styles.horizontalBar,
                  {
                    width: `${barPercent}%`,
                    backgroundColor: barColor,
                    borderRadius: barRadius,
                    opacity: selectedId && !isSelected ? 0.4 : 1,
                  },
                ]}
              />
            </View>
            <Text
              variant="caption"
              weight="medium"
              style={styles.horizontalValue}
            >
              {formatValue(item.value, currencySymbol)}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );

  return (
    <View style={styles.container}>
      {horizontal ? renderHorizontalBars() : renderVerticalBars()}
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
  chartArea: {
    position: 'relative',
  },
  gridContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 24,
    justifyContent: 'space-between',
    flexDirection: 'column-reverse',
  },
  gridLine: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  gridLabel: {
    width: 40,
    fontSize: 10,
  },
  gridDash: {
    flex: 1,
    height: 1,
    opacity: 0.5,
  },
  barsContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'center',
    position: 'absolute',
    bottom: 24,
    left: 44,
    right: 0,
    top: 20,
  },
  barWrapper: {
    alignItems: 'center',
    flex: 1,
    maxWidth: 60,
  },
  barColumn: {
    flex: 1,
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  bar: {
    justifyContent: 'flex-end',
    alignItems: 'center',
    minHeight: 4,
  },
  valueLabel: {
    marginBottom: spacing[1],
  },
  insideValue: {
    color: '#FFFFFF',
    marginBottom: spacing[1],
  },
  barLabel: {
    marginTop: spacing[1],
    maxWidth: 50,
  },
  // Horizontal styles
  horizontalChart: {
    width: '100%',
  },
  horizontalBarWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing[3],
  },
  horizontalLabel: {
    width: 80,
    marginRight: spacing[2],
  },
  horizontalBarContainer: {
    flex: 1,
    height: 24,
    backgroundColor: 'rgba(0,0,0,0.05)',
    borderRadius: 4,
    overflow: 'hidden',
  },
  horizontalBar: {
    height: '100%',
  },
  horizontalValue: {
    width: 60,
    marginLeft: spacing[2],
    textAlign: 'right',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});

// =============================================================================
// DEFAULT EXPORT
// =============================================================================

export default BarChart;
