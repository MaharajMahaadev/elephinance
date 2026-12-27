/**
 * PieChart Component
 * Animated pie/donut chart for category breakdowns
 */

import React, { useMemo } from 'react';
import { View, StyleSheet, Pressable } from 'react-native';
import Svg, { G, Path, Circle } from 'react-native-svg';
import { useThemeColors } from '../../theme';
import { spacing } from '../../theme/tokens';
import { Text } from '../ui/Text';

// =============================================================================
// TYPES
// =============================================================================

export interface PieChartSegment {
  /** Segment identifier */
  id: string;
  /** Display label */
  label: string;
  /** Value (amount) */
  value: number;
  /** Segment color */
  color: string;
  /** Optional icon/emoji */
  icon?: string;
}

export interface PieChartProps {
  /** Chart segments */
  segments: PieChartSegment[];
  /** Chart size (diameter) */
  size?: number;
  /** Inner radius for donut chart (0-1) */
  innerRadius?: number;
  /** Show center content */
  showCenter?: boolean;
  /** Center content (overrides default) */
  centerContent?: React.ReactNode;
  /** Currency symbol for center display */
  currencySymbol?: string;
  /** Show legend */
  showLegend?: boolean;
  /** Legend position */
  legendPosition?: 'bottom' | 'right';
  /** Callback when segment is pressed */
  onSegmentPress?: (segment: PieChartSegment) => void;
  /** Selected segment ID */
  selectedId?: string;
}

// =============================================================================
// HELPERS
// =============================================================================

/**
 * Calculate path for pie segment
 */
function describeArc(
  cx: number,
  cy: number,
  outerRadius: number,
  innerRadius: number,
  startAngle: number,
  endAngle: number
): string {
  const startOuter = polarToCartesian(cx, cy, outerRadius, endAngle);
  const endOuter = polarToCartesian(cx, cy, outerRadius, startAngle);
  const startInner = polarToCartesian(cx, cy, innerRadius, endAngle);
  const endInner = polarToCartesian(cx, cy, innerRadius, startAngle);

  const largeArcFlag = endAngle - startAngle <= 180 ? 0 : 1;

  if (innerRadius === 0) {
    // Pie slice (no hole)
    return [
      'M', cx, cy,
      'L', startOuter.x, startOuter.y,
      'A', outerRadius, outerRadius, 0, largeArcFlag, 0, endOuter.x, endOuter.y,
      'Z',
    ].join(' ');
  }

  // Donut segment
  return [
    'M', startOuter.x, startOuter.y,
    'A', outerRadius, outerRadius, 0, largeArcFlag, 0, endOuter.x, endOuter.y,
    'L', endInner.x, endInner.y,
    'A', innerRadius, innerRadius, 0, largeArcFlag, 1, startInner.x, startInner.y,
    'Z',
  ].join(' ');
}

function polarToCartesian(
  cx: number,
  cy: number,
  radius: number,
  angleInDegrees: number
): { x: number; y: number } {
  const angleInRadians = ((angleInDegrees - 90) * Math.PI) / 180;
  return {
    x: cx + radius * Math.cos(angleInRadians),
    y: cy + radius * Math.sin(angleInRadians),
  };
}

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
// LEGEND ITEM
// =============================================================================

interface LegendItemProps {
  segment: PieChartSegment;
  percentage: number;
  currencySymbol: string;
  isSelected: boolean;
  onPress: () => void;
}

const LegendItem: React.FC<LegendItemProps> = ({
  segment,
  percentage,
  currencySymbol,
  isSelected,
  onPress,
}) => {
  const colors = useThemeColors();

  return (
    <Pressable
      onPress={onPress}
      style={[
        styles.legendItem,
        isSelected && { backgroundColor: colors.backgroundSecondary },
      ]}
    >
      <View style={[styles.legendDot, { backgroundColor: segment.color }]} />
      <View style={styles.legendText}>
        <Text variant="bodySmall" weight={isSelected ? 'semiBold' : 'medium'} numberOfLines={1}>
          {segment.icon ? `${segment.icon} ` : ''}{segment.label}
        </Text>
        <Text variant="caption" color="muted">
          {formatAmount(segment.value, currencySymbol)} ({percentage.toFixed(0)}%)
        </Text>
      </View>
    </Pressable>
  );
};

// =============================================================================
// COMPONENT
// =============================================================================

export const PieChart: React.FC<PieChartProps> = ({
  segments,
  size = 200,
  innerRadius = 0.6,
  showCenter = true,
  centerContent,
  currencySymbol = '₹',
  showLegend = true,
  legendPosition = 'bottom',
  onSegmentPress,
  selectedId,
}) => {
  const colors = useThemeColors();

  // Calculate total and percentages
  const total = useMemo(
    () => segments.reduce((sum, seg) => sum + seg.value, 0),
    [segments]
  );

  // Calculate segment paths
  const segmentPaths = useMemo(() => {
    const paths: Array<{
      segment: PieChartSegment;
      path: string;
      percentage: number;
    }> = [];

    let currentAngle = 0;
    const cx = size / 2;
    const cy = size / 2;
    const outerR = size / 2 - 2;
    const innerR = outerR * innerRadius;

    for (const segment of segments) {
      const percentage = total > 0 ? (segment.value / total) * 100 : 0;
      const segmentAngle = (percentage / 100) * 360;

      if (segmentAngle > 0) {
        const path = describeArc(
          cx,
          cy,
          outerR,
          innerR,
          currentAngle,
          currentAngle + segmentAngle - 0.5 // Small gap between segments
        );

        paths.push({ segment, path, percentage });
        currentAngle += segmentAngle;
      }
    }

    return paths;
  }, [segments, total, size, innerRadius]);

  // Empty state
  if (segments.length === 0 || total === 0) {
    return (
      <View style={styles.emptyContainer}>
        <View style={[styles.emptyCircle, { width: size, height: size }]}>
          <Text variant="body" color="muted">
            No data
          </Text>
        </View>
      </View>
    );
  }

  const renderChart = () => (
    <View style={[styles.chartContainer, { width: size, height: size }]}>
      <Svg width={size} height={size}>
        <G>
          {segmentPaths.map(({ segment, path }) => {
            const isSelected = selectedId === segment.id;
            return (
              <Path
                key={segment.id}
                d={path}
                fill={segment.color}
                opacity={selectedId && !isSelected ? 0.4 : 1}
                onPress={() => onSegmentPress?.(segment)}
              />
            );
          })}
        </G>
      </Svg>

      {/* Center Content */}
      {showCenter && innerRadius > 0 && (
        <View style={styles.centerContent}>
          {centerContent ?? (
            <>
              <Text variant="caption" color="muted">
                Total
              </Text>
              <Text variant="h4" weight="bold">
                {formatAmount(total, currencySymbol)}
              </Text>
            </>
          )}
        </View>
      )}
    </View>
  );

  const renderLegend = () => (
    <View
      style={[
        styles.legend,
        legendPosition === 'right' && styles.legendRight,
      ]}
    >
      {segmentPaths.map(({ segment, percentage }) => (
        <LegendItem
          key={segment.id}
          segment={segment}
          percentage={percentage}
          currencySymbol={currencySymbol}
          isSelected={selectedId === segment.id}
          onPress={() => onSegmentPress?.(segment)}
        />
      ))}
    </View>
  );

  return (
    <View
      style={[
        styles.container,
        legendPosition === 'right' && styles.containerRow,
      ]}
    >
      {renderChart()}
      {showLegend && renderLegend()}
    </View>
  );
};

// =============================================================================
// STYLES
// =============================================================================

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
  },
  containerRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  chartContainer: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerContent: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  legend: {
    marginTop: spacing[4],
    width: '100%',
  },
  legendRight: {
    marginTop: 0,
    marginLeft: spacing[4],
    flex: 1,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing[2],
    paddingHorizontal: spacing[3],
    borderRadius: 8,
    marginBottom: spacing[1],
  },
  legendDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: spacing[3],
  },
  legendText: {
    flex: 1,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyCircle: {
    borderRadius: 999,
    borderWidth: 2,
    borderColor: '#E5E5E5',
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
  },
});

// =============================================================================
// DEFAULT EXPORT
// =============================================================================

export default PieChart;
