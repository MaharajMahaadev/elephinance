/**
 * TrendIndicator Component
 * Shows trend direction with percentage change
 */

import React from 'react';
import { View, StyleSheet } from 'react-native';
import { useThemeColors } from '../../theme';
import { spacing, borderRadius } from '../../theme/tokens';
import { Text } from '../ui/Text';

// =============================================================================
// TYPES
// =============================================================================

export interface TrendIndicatorProps {
  /** Current value */
  value: number;
  /** Previous value for comparison */
  previousValue?: number;
  /** Pre-calculated percentage change (overrides calculation) */
  percentageChange?: number;
  /** Trend direction (overrides calculation) */
  direction?: 'up' | 'down' | 'neutral';
  /** Size variant */
  size?: 'sm' | 'md' | 'lg';
  /** Show percentage value */
  showPercentage?: boolean;
  /** Show absolute change */
  showAbsoluteChange?: boolean;
  /** Currency symbol for absolute change */
  currencySymbol?: string;
  /** Invert colors (red for up, green for down - for expenses) */
  invertColors?: boolean;
  /** Show background pill */
  showBackground?: boolean;
  /** Custom label instead of percentage */
  label?: string;
}

// =============================================================================
// HELPERS
// =============================================================================

function calculateChange(
  current: number,
  previous: number
): { percentage: number; direction: 'up' | 'down' | 'neutral' } {
  if (previous === 0) {
    if (current > 0) return { percentage: 100, direction: 'up' };
    if (current < 0) return { percentage: 100, direction: 'down' };
    return { percentage: 0, direction: 'neutral' };
  }

  const percentage = ((current - previous) / Math.abs(previous)) * 100;

  if (Math.abs(percentage) < 0.1) {
    return { percentage: 0, direction: 'neutral' };
  }

  return {
    percentage: Math.abs(percentage),
    direction: percentage > 0 ? 'up' : 'down',
  };
}

function formatAmount(amount: number, symbol: string): string {
  const absAmount = Math.abs(amount);
  const sign = amount >= 0 ? '+' : '-';

  if (absAmount >= 10000000) {
    return `${sign}${symbol}${(absAmount / 10000000).toFixed(1)}Cr`;
  }
  if (absAmount >= 100000) {
    return `${sign}${symbol}${(absAmount / 100000).toFixed(1)}L`;
  }
  if (absAmount >= 1000) {
    return `${sign}${symbol}${(absAmount / 1000).toFixed(1)}K`;
  }
  return `${sign}${symbol}${absAmount.toFixed(0)}`;
}

// =============================================================================
// COMPONENT
// =============================================================================

export const TrendIndicator: React.FC<TrendIndicatorProps> = ({
  value,
  previousValue,
  percentageChange: providedPercentage,
  direction: providedDirection,
  size = 'md',
  showPercentage = true,
  showAbsoluteChange = false,
  currencySymbol = '₹',
  invertColors = false,
  showBackground = false,
  label,
}) => {
  const colors = useThemeColors();

  // Calculate or use provided values
  const { percentage, direction } = React.useMemo(() => {
    if (providedPercentage !== undefined && providedDirection) {
      return { percentage: providedPercentage, direction: providedDirection };
    }
    if (providedPercentage !== undefined) {
      return {
        percentage: providedPercentage,
        direction: providedPercentage > 0 ? 'up' : providedPercentage < 0 ? 'down' : 'neutral',
      } as const;
    }
    if (previousValue !== undefined) {
      return calculateChange(value, previousValue);
    }
    return { percentage: 0, direction: 'neutral' as const };
  }, [value, previousValue, providedPercentage, providedDirection]);

  // Get colors based on direction
  const getColor = () => {
    if (direction === 'neutral') return colors.textMuted;
    if (invertColors) {
      return direction === 'up' ? colors.error : colors.success;
    }
    return direction === 'up' ? colors.success : colors.error;
  };

  const getBackgroundColor = () => {
    if (direction === 'neutral') return colors.backgroundSecondary;
    if (invertColors) {
      return direction === 'up' ? colors.errorLight : colors.successLight;
    }
    return direction === 'up' ? colors.successLight : colors.errorLight;
  };

  // Get arrow symbol
  const getArrow = () => {
    if (direction === 'up') return '↑';
    if (direction === 'down') return '↓';
    return '→';
  };

  // Size-based styling
  const sizeStyles = {
    sm: {
      fontSize: 12,
      padding: spacing[1],
      iconSize: 10,
    },
    md: {
      fontSize: 14,
      padding: spacing[2],
      iconSize: 12,
    },
    lg: {
      fontSize: 16,
      padding: spacing[2],
      iconSize: 14,
    },
  };

  const currentSize = sizeStyles[size];
  const color = getColor();

  // Format display text
  const displayText = React.useMemo(() => {
    if (label) return label;

    const parts: string[] = [];

    if (showPercentage) {
      parts.push(`${percentage.toFixed(1)}%`);
    }

    if (showAbsoluteChange && previousValue !== undefined) {
      const change = value - previousValue;
      parts.push(formatAmount(change, currencySymbol));
    }

    return parts.join(' ');
  }, [label, showPercentage, percentage, showAbsoluteChange, value, previousValue, currencySymbol]);

  return (
    <View
      style={[
        styles.container,
        showBackground && styles.withBackground,
        showBackground && {
          backgroundColor: getBackgroundColor(),
          paddingHorizontal: currentSize.padding,
          paddingVertical: currentSize.padding / 2,
        },
      ]}
    >
      <Text
        style={[
          { color, fontSize: currentSize.iconSize, fontWeight: '600' },
          styles.arrow,
        ]}
      >
        {getArrow()}
      </Text>
      <Text
        style={[
          { color, fontSize: currentSize.fontSize, fontWeight: '600' },
        ]}
      >
        {displayText}
      </Text>
    </View>
  );
};

// =============================================================================
// COMPARISON COMPONENT
// =============================================================================

export interface TrendComparisonProps {
  /** Current period label */
  currentLabel: string;
  /** Current value */
  currentValue: number;
  /** Previous period label */
  previousLabel: string;
  /** Previous value */
  previousValue: number;
  /** Currency symbol */
  currencySymbol?: string;
  /** Invert colors for expenses */
  invertColors?: boolean;
}

export const TrendComparison: React.FC<TrendComparisonProps> = ({
  currentLabel,
  currentValue,
  previousLabel,
  previousValue,
  currencySymbol = '₹',
  invertColors = false,
}) => {
  const colors = useThemeColors();

  const formatValue = (val: number) => {
    if (val >= 10000000) {
      return `${currencySymbol}${(val / 10000000).toFixed(2)}Cr`;
    }
    if (val >= 100000) {
      return `${currencySymbol}${(val / 100000).toFixed(2)}L`;
    }
    if (val >= 1000) {
      return `${currencySymbol}${(val / 1000).toFixed(1)}K`;
    }
    return `${currencySymbol}${val.toLocaleString('en-IN')}`;
  };

  return (
    <View style={styles.comparisonContainer}>
      <View style={styles.comparisonItem}>
        <Text variant="caption" color="muted">
          {currentLabel}
        </Text>
        <Text variant="h4" weight="bold">
          {formatValue(currentValue)}
        </Text>
      </View>

      <View style={styles.comparisonDivider}>
        <View style={[styles.dividerLine, { backgroundColor: colors.border }]} />
        <TrendIndicator
          value={currentValue}
          previousValue={previousValue}
          invertColors={invertColors}
          showBackground
          size="sm"
        />
        <View style={[styles.dividerLine, { backgroundColor: colors.border }]} />
      </View>

      <View style={styles.comparisonItem}>
        <Text variant="caption" color="muted">
          {previousLabel}
        </Text>
        <Text variant="body" color="secondary">
          {formatValue(previousValue)}
        </Text>
      </View>
    </View>
  );
};

// =============================================================================
// STYLES
// =============================================================================

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  withBackground: {
    borderRadius: borderRadius.full,
  },
  arrow: {
    marginRight: spacing[1],
  },
  // Comparison styles
  comparisonContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  comparisonItem: {
    alignItems: 'center',
    flex: 1,
  },
  comparisonDivider: {
    alignItems: 'center',
    paddingHorizontal: spacing[3],
  },
  dividerLine: {
    width: 1,
    height: 16,
    marginVertical: spacing[1],
  },
});

// =============================================================================
// DEFAULT EXPORT
// =============================================================================

export default TrendIndicator;
