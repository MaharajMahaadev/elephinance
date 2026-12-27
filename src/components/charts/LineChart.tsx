/**
 * LineChart Component
 * Animated line chart for trends over time
 */

import React, { useMemo } from 'react';
import { View, StyleSheet, Pressable } from 'react-native';
import Svg, { Path, Circle, Line, G, Defs, LinearGradient, Stop } from 'react-native-svg';
import { useThemeColors } from '../../theme';
import { spacing } from '../../theme/tokens';
import { Text } from '../ui/Text';

// =============================================================================
// TYPES
// =============================================================================

export interface LineChartPoint {
  /** X-axis value (e.g., date, day number) */
  x: number | string;
  /** Y-axis value */
  y: number;
  /** Display label for x-axis */
  label?: string;
}

export interface LineChartSeries {
  /** Series identifier */
  id: string;
  /** Series name for legend */
  name: string;
  /** Data points */
  data: LineChartPoint[];
  /** Line color */
  color: string;
  /** Show area fill under line */
  showFill?: boolean;
}

export interface LineChartProps {
  /** Chart series (multiple lines) */
  series: LineChartSeries[];
  /** Chart width (defaults to 100%) */
  width?: number;
  /** Chart height */
  height?: number;
  /** Show grid lines */
  showGrid?: boolean;
  /** Show data points */
  showPoints?: boolean;
  /** Show x-axis labels */
  showXLabels?: boolean;
  /** Show y-axis labels */
  showYLabels?: boolean;
  /** Number of y-axis grid lines */
  gridLines?: number;
  /** Currency symbol for y-axis */
  currencySymbol?: string;
  /** Smooth curve (bezier) vs straight lines */
  curved?: boolean;
  /** Callback when point is pressed */
  onPointPress?: (series: LineChartSeries, point: LineChartPoint, index: number) => void;
  /** Selected point index */
  selectedIndex?: number;
  /** Show legend */
  showLegend?: boolean;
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

/**
 * Create SVG path from points
 */
function createLinePath(
  points: { x: number; y: number }[],
  curved: boolean
): string {
  if (points.length === 0) return '';
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;

  if (!curved) {
    return points
      .map((p, i) => (i === 0 ? `M ${p.x} ${p.y}` : `L ${p.x} ${p.y}`))
      .join(' ');
  }

  // Bezier curve
  let path = `M ${points[0].x} ${points[0].y}`;

  for (let i = 1; i < points.length; i++) {
    const prev = points[i - 1];
    const curr = points[i];
    const cpX = (prev.x + curr.x) / 2;
    path += ` C ${cpX} ${prev.y}, ${cpX} ${curr.y}, ${curr.x} ${curr.y}`;
  }

  return path;
}

/**
 * Create area fill path
 */
function createAreaPath(
  points: { x: number; y: number }[],
  baseY: number,
  curved: boolean
): string {
  if (points.length === 0) return '';

  const linePath = createLinePath(points, curved);
  const lastPoint = points[points.length - 1];
  const firstPoint = points[0];

  return `${linePath} L ${lastPoint.x} ${baseY} L ${firstPoint.x} ${baseY} Z`;
}

// =============================================================================
// COMPONENT
// =============================================================================

export const LineChart: React.FC<LineChartProps> = ({
  series,
  width,
  height = 200,
  showGrid = true,
  showPoints = true,
  showXLabels = true,
  showYLabels = true,
  gridLines = 4,
  currencySymbol = '₹',
  curved = true,
  onPointPress,
  selectedIndex,
  showLegend = true,
}) => {
  const colors = useThemeColors();

  // Chart dimensions
  const padding = {
    left: showYLabels ? 50 : 16,
    right: 16,
    top: 20,
    bottom: showXLabels ? 30 : 16,
  };

  // Calculate min/max values across all series
  const { minY, maxY, pointCount, labels } = useMemo(() => {
    let min = Infinity;
    let max = -Infinity;
    let count = 0;
    const xLabels: string[] = [];

    for (const s of series) {
      if (s.data.length > count) {
        count = s.data.length;
      }
      for (const point of s.data) {
        if (point.y < min) min = point.y;
        if (point.y > max) max = point.y;
      }
    }

    // Get labels from first series
    if (series.length > 0) {
      for (const point of series[0].data) {
        xLabels.push(point.label ?? String(point.x));
      }
    }

    // Add padding to range
    const range = max - min;
    min = Math.max(0, min - range * 0.1);
    max = max + range * 0.1;

    return { minY: min || 0, maxY: max || 100, pointCount: count, labels: xLabels };
  }, [series]);

  // Calculate chart area
  const chartWidth = (width ?? 300) - padding.left - padding.right;
  const chartHeight = height - padding.top - padding.bottom;

  // Generate grid values
  const gridValues = useMemo(() => {
    const values: number[] = [];
    for (let i = 0; i <= gridLines; i++) {
      values.push(minY + ((maxY - minY) / gridLines) * i);
    }
    return values;
  }, [minY, maxY, gridLines]);

  // Convert data points to SVG coordinates
  const seriesPoints = useMemo(() => {
    return series.map((s) => ({
      series: s,
      points: s.data.map((point, index) => ({
        x: padding.left + (index / (pointCount - 1 || 1)) * chartWidth,
        y: padding.top + chartHeight - ((point.y - minY) / (maxY - minY || 1)) * chartHeight,
        data: point,
        index,
      })),
    }));
  }, [series, pointCount, chartWidth, chartHeight, minY, maxY, padding]);

  // Empty state
  if (series.length === 0 || pointCount === 0) {
    return (
      <View style={[styles.emptyContainer, { height }]}>
        <Text variant="body" color="muted">
          No data
        </Text>
      </View>
    );
  }

  const svgWidth = width ?? 300;

  return (
    <View style={styles.container}>
      <Svg width={svgWidth} height={height}>
        <Defs>
          {series.map((s) => (
            <LinearGradient
              key={`gradient-${s.id}`}
              id={`gradient-${s.id}`}
              x1="0%"
              y1="0%"
              x2="0%"
              y2="100%"
            >
              <Stop offset="0%" stopColor={s.color} stopOpacity={0.3} />
              <Stop offset="100%" stopColor={s.color} stopOpacity={0.05} />
            </LinearGradient>
          ))}
        </Defs>

        {/* Grid Lines */}
        {showGrid && (
          <G>
            {gridValues.map((value, index) => {
              const y = padding.top + chartHeight - ((value - minY) / (maxY - minY || 1)) * chartHeight;
              return (
                <Line
                  key={index}
                  x1={padding.left}
                  y1={y}
                  x2={svgWidth - padding.right}
                  y2={y}
                  stroke={colors.border}
                  strokeWidth={1}
                  strokeDasharray="4,4"
                  opacity={0.5}
                />
              );
            })}
          </G>
        )}

        {/* Area Fills */}
        {seriesPoints.map(({ series: s, points }) =>
          s.showFill ? (
            <Path
              key={`area-${s.id}`}
              d={createAreaPath(points, padding.top + chartHeight, curved)}
              fill={`url(#gradient-${s.id})`}
            />
          ) : null
        )}

        {/* Lines */}
        {seriesPoints.map(({ series: s, points }) => (
          <Path
            key={`line-${s.id}`}
            d={createLinePath(points, curved)}
            stroke={s.color}
            strokeWidth={2}
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        ))}

        {/* Data Points */}
        {showPoints &&
          seriesPoints.map(({ series: s, points }) =>
            points.map((point) => {
              const isSelected = selectedIndex === point.index;
              return (
                <Circle
                  key={`point-${s.id}-${point.index}`}
                  cx={point.x}
                  cy={point.y}
                  r={isSelected ? 6 : 4}
                  fill={isSelected ? s.color : colors.background}
                  stroke={s.color}
                  strokeWidth={2}
                  onPress={() => onPointPress?.(s, point.data, point.index)}
                />
              );
            })
          )}

        {/* Y-Axis Labels */}
        {showYLabels && (
          <G>
            {gridValues.map((value, index) => {
              const y = padding.top + chartHeight - ((value - minY) / (maxY - minY || 1)) * chartHeight;
              return (
                <View
                  key={`ylabel-${index}`}
                  style={[
                    styles.yLabel,
                    {
                      top: y - 8,
                      left: 0,
                      width: padding.left - 8,
                    },
                  ]}
                >
                  <Text
                    variant="caption"
                    color="muted"
                    style={{ fontSize: 10, textAlign: 'right' }}
                  >
                    {formatValue(value, currencySymbol)}
                  </Text>
                </View>
              );
            })}
          </G>
        )}
      </Svg>

      {/* X-Axis Labels */}
      {showXLabels && (
        <View style={[styles.xLabelsContainer, { marginLeft: padding.left }]}>
          {labels.map((label, index) => {
            // Only show a few labels to avoid crowding
            const showLabel = index === 0 ||
                             index === labels.length - 1 ||
                             index === Math.floor(labels.length / 2);

            if (!showLabel && labels.length > 7) return null;

            return (
              <Text
                key={index}
                variant="caption"
                color="muted"
                style={[
                  styles.xLabel,
                  {
                    left: `${(index / (labels.length - 1 || 1)) * 100}%`,
                  },
                ]}
              >
                {label}
              </Text>
            );
          })}
        </View>
      )}

      {/* Legend */}
      {showLegend && series.length > 1 && (
        <View style={styles.legend}>
          {series.map((s) => (
            <View key={s.id} style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: s.color }]} />
              <Text variant="caption" color="muted">
                {s.name}
              </Text>
            </View>
          ))}
        </View>
      )}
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
  },
  yLabel: {
    position: 'absolute',
  },
  xLabelsContainer: {
    position: 'relative',
    height: 20,
    marginRight: 16,
  },
  xLabel: {
    position: 'absolute',
    fontSize: 10,
    transform: [{ translateX: -15 }],
  },
  legend: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: spacing[3],
    gap: spacing[4],
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[2],
  },
  legendDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
});

// =============================================================================
// DEFAULT EXPORT
// =============================================================================

export default LineChart;
