/**
 * SparkLine Component
 * Compact inline line chart for trends
 */

import React, { useMemo } from 'react';
import { View, StyleSheet } from 'react-native';
import Svg, { Path, Circle, Defs, LinearGradient, Stop } from 'react-native-svg';
import { useThemeColors } from '../../theme';

// =============================================================================
// TYPES
// =============================================================================

export interface SparkLineProps {
  /** Data points (y values only) */
  data: number[];
  /** Width */
  width?: number;
  /** Height */
  height?: number;
  /** Line color (defaults to primary) */
  color?: string;
  /** Line thickness */
  strokeWidth?: number;
  /** Show area fill */
  showFill?: boolean;
  /** Show end point dot */
  showEndPoint?: boolean;
  /** Smooth curve */
  curved?: boolean;
  /** Auto-color based on trend (green up, red down) */
  autoColor?: boolean;
  /** Animate on mount */
  animated?: boolean;
}

// =============================================================================
// HELPERS
// =============================================================================

function createPath(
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

  // Smooth bezier curve
  let path = `M ${points[0].x} ${points[0].y}`;

  for (let i = 1; i < points.length; i++) {
    const prev = points[i - 1];
    const curr = points[i];
    const cpX = (prev.x + curr.x) / 2;
    path += ` C ${cpX} ${prev.y}, ${cpX} ${curr.y}, ${curr.x} ${curr.y}`;
  }

  return path;
}

function createAreaPath(
  points: { x: number; y: number }[],
  baseY: number,
  curved: boolean
): string {
  if (points.length === 0) return '';

  const linePath = createPath(points, curved);
  const lastPoint = points[points.length - 1];
  const firstPoint = points[0];

  return `${linePath} L ${lastPoint.x} ${baseY} L ${firstPoint.x} ${baseY} Z`;
}

// =============================================================================
// COMPONENT
// =============================================================================

export const SparkLine: React.FC<SparkLineProps> = ({
  data,
  width = 80,
  height = 24,
  color,
  strokeWidth = 1.5,
  showFill = false,
  showEndPoint = true,
  curved = true,
  autoColor = false,
}) => {
  const colors = useThemeColors();

  // Calculate points
  const { points, lineColor, trend } = useMemo(() => {
    if (data.length === 0) {
      return { points: [], lineColor: colors.primary, trend: 'neutral' as const };
    }

    const minY = Math.min(...data);
    const maxY = Math.max(...data);
    const range = maxY - minY || 1;

    const padding = { x: 2, y: 4 };
    const chartWidth = width - padding.x * 2;
    const chartHeight = height - padding.y * 2;

    const pts = data.map((value, index) => ({
      x: padding.x + (index / (data.length - 1 || 1)) * chartWidth,
      y: padding.y + chartHeight - ((value - minY) / range) * chartHeight,
    }));

    // Determine trend
    const first = data[0];
    const last = data[data.length - 1];
    let trendDirection: 'up' | 'down' | 'neutral' = 'neutral';

    if (last > first) trendDirection = 'up';
    else if (last < first) trendDirection = 'down';

    // Determine color
    let finalColor = color ?? colors.primary;
    if (autoColor) {
      if (trendDirection === 'up') finalColor = colors.success;
      else if (trendDirection === 'down') finalColor = colors.error;
      else finalColor = colors.textMuted;
    }

    return { points: pts, lineColor: finalColor, trend: trendDirection };
  }, [data, width, height, color, autoColor, colors]);

  // Empty state
  if (data.length === 0) {
    return (
      <View style={[styles.container, { width, height }]}>
        <View style={[styles.emptyLine, { backgroundColor: colors.border }]} />
      </View>
    );
  }

  // Single point - just show a dot
  if (data.length === 1) {
    return (
      <View style={[styles.container, { width, height }]}>
        <Svg width={width} height={height}>
          <Circle cx={width / 2} cy={height / 2} r={3} fill={lineColor} />
        </Svg>
      </View>
    );
  }

  const lastPoint = points[points.length - 1];

  return (
    <View style={[styles.container, { width, height }]}>
      <Svg width={width} height={height}>
        {showFill && (
          <>
            <Defs>
              <LinearGradient id="sparkGradient" x1="0" y1="0" x2="0" y2="1">
                <Stop offset="0" stopColor={lineColor} stopOpacity={0.3} />
                <Stop offset="1" stopColor={lineColor} stopOpacity={0} />
              </LinearGradient>
            </Defs>
            <Path
              d={createAreaPath(points, height - 2, curved)}
              fill="url(#sparkGradient)"
            />
          </>
        )}

        <Path
          d={createPath(points, curved)}
          stroke={lineColor}
          strokeWidth={strokeWidth}
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {showEndPoint && lastPoint && (
          <Circle
            cx={lastPoint.x}
            cy={lastPoint.y}
            r={2.5}
            fill={lineColor}
          />
        )}
      </Svg>
    </View>
  );
};

// =============================================================================
// SPARK BAR VARIANT
// =============================================================================

export interface SparkBarProps {
  /** Data points */
  data: number[];
  /** Width */
  width?: number;
  /** Height */
  height?: number;
  /** Bar color */
  color?: string;
  /** Gap between bars */
  gap?: number;
  /** Auto-color based on value (positive/negative) */
  autoColor?: boolean;
}

export const SparkBar: React.FC<SparkBarProps> = ({
  data,
  width = 80,
  height = 24,
  color,
  gap = 1,
  autoColor = false,
}) => {
  const colors = useThemeColors();

  const bars = useMemo(() => {
    if (data.length === 0) return [];

    const maxAbs = Math.max(...data.map(Math.abs)) || 1;
    const barWidth = (width - gap * (data.length - 1)) / data.length;
    const centerY = height / 2;

    return data.map((value, index) => {
      const barHeight = (Math.abs(value) / maxAbs) * (height / 2 - 2);
      const isPositive = value >= 0;

      let barColor = color ?? colors.primary;
      if (autoColor) {
        barColor = isPositive ? colors.success : colors.error;
      }

      return {
        x: index * (barWidth + gap),
        y: isPositive ? centerY - barHeight : centerY,
        width: Math.max(barWidth, 2),
        height: Math.max(barHeight, 1),
        color: barColor,
      };
    });
  }, [data, width, height, gap, color, autoColor, colors]);

  if (data.length === 0) {
    return (
      <View style={[styles.container, { width, height }]}>
        <View style={[styles.emptyLine, { backgroundColor: colors.border }]} />
      </View>
    );
  }

  return (
    <View style={[styles.container, { width, height }]}>
      <Svg width={width} height={height}>
        {bars.map((bar, index) => (
          <View
            key={index}
            style={{
              position: 'absolute',
              left: bar.x,
              top: bar.y,
              width: bar.width,
              height: bar.height,
              backgroundColor: bar.color,
              borderRadius: 1,
            }}
          />
        ))}
      </Svg>
    </View>
  );
};

// =============================================================================
// SPARK AREA VARIANT
// =============================================================================

export interface SparkAreaProps {
  /** Data points */
  data: number[];
  /** Width */
  width?: number;
  /** Height */
  height?: number;
  /** Fill color */
  color?: string;
  /** Curved line */
  curved?: boolean;
}

export const SparkArea: React.FC<SparkAreaProps> = ({
  data,
  width = 80,
  height = 24,
  color,
  curved = true,
}) => {
  const colors = useThemeColors();
  const fillColor = color ?? colors.primary;

  const { points } = useMemo(() => {
    if (data.length === 0) return { points: [] };

    const minY = Math.min(...data);
    const maxY = Math.max(...data);
    const range = maxY - minY || 1;

    const pts = data.map((value, index) => ({
      x: (index / (data.length - 1 || 1)) * width,
      y: height - ((value - minY) / range) * (height - 2) - 1,
    }));

    return { points: pts };
  }, [data, width, height]);

  if (data.length === 0) {
    return (
      <View style={[styles.container, { width, height }]}>
        <View style={[styles.emptyLine, { backgroundColor: colors.border }]} />
      </View>
    );
  }

  return (
    <View style={[styles.container, { width, height }]}>
      <Svg width={width} height={height}>
        <Defs>
          <LinearGradient id="areaGradient" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={fillColor} stopOpacity={0.6} />
            <Stop offset="1" stopColor={fillColor} stopOpacity={0.1} />
          </LinearGradient>
        </Defs>
        <Path
          d={createAreaPath(points, height, curved)}
          fill="url(#areaGradient)"
        />
        <Path
          d={createPath(points, curved)}
          stroke={fillColor}
          strokeWidth={1}
          fill="none"
        />
      </Svg>
    </View>
  );
};

// =============================================================================
// STYLES
// =============================================================================

const styles = StyleSheet.create({
  container: {
    overflow: 'hidden',
  },
  emptyLine: {
    position: 'absolute',
    top: '50%',
    left: 0,
    right: 0,
    height: 1,
  },
});

// =============================================================================
// DEFAULT EXPORT
// =============================================================================

export default SparkLine;
