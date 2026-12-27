/**
 * ProgressCircle Component
 * Circular progress indicator with animation
 */

import React, { useEffect, useRef, useMemo } from 'react';
import {
  View,
  StyleSheet,
  ViewStyle,
  Animated,
  Easing,
} from 'react-native';
import Svg, { Circle, G } from 'react-native-svg';
import { useThemeColors } from '../../theme';
import { ThemeColors } from '../../theme/tokens';
import { Text } from '../ui/Text';

// =============================================================================
// TYPES
// =============================================================================

export type ProgressCircleSize = 'sm' | 'md' | 'lg' | 'xl';

export type ProgressCircleColor =
  | 'primary'
  | 'success'
  | 'warning'
  | 'error'
  | 'info'
  | 'income'
  | 'expense';

export interface ProgressCircleProps {
  /**
   * Progress value (0-100)
   */
  value: number;

  /**
   * Maximum value
   * @default 100
   */
  max?: number;

  /**
   * Circle size
   * @default 'md'
   */
  size?: ProgressCircleSize | number;

  /**
   * Circle color
   * @default 'primary'
   */
  color?: ProgressCircleColor;

  /**
   * Stroke width
   */
  strokeWidth?: number;

  /**
   * Show percentage label
   * @default true
   */
  showLabel?: boolean;

  /**
   * Custom label
   */
  label?: string;

  /**
   * Custom sublabel
   */
  sublabel?: string;

  /**
   * Enable animation
   * @default true
   */
  animated?: boolean;

  /**
   * Show background track
   * @default true
   */
  showTrack?: boolean;

  /**
   * Line cap style
   * @default 'round'
   */
  lineCap?: 'butt' | 'round' | 'square';

  /**
   * Start angle in degrees (0 = top)
   * @default -90
   */
  startAngle?: number;

  /**
   * Container style override
   */
  style?: ViewStyle;

  /**
   * Children (rendered in center)
   */
  children?: React.ReactNode;
}

// =============================================================================
// SIZE CONFIGURATIONS
// =============================================================================

const sizeConfig: Record<ProgressCircleSize, { size: number; strokeWidth: number }> = {
  sm: { size: 40, strokeWidth: 3 },
  md: { size: 64, strokeWidth: 4 },
  lg: { size: 96, strokeWidth: 6 },
  xl: { size: 128, strokeWidth: 8 },
};

// =============================================================================
// COLOR MAPPING
// =============================================================================

const getProgressColor = (color: ProgressCircleColor, colors: ThemeColors): string => {
  switch (color) {
    case 'primary':
      return colors.primary;
    case 'success':
      return colors.success;
    case 'warning':
      return colors.warning;
    case 'error':
      return colors.error;
    case 'info':
      return colors.info;
    case 'income':
      return colors.income;
    case 'expense':
      return colors.expense;
    default:
      return colors.primary;
  }
};

// =============================================================================
// ANIMATED CIRCLE
// =============================================================================

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

// =============================================================================
// COMPONENT
// =============================================================================

export const ProgressCircle: React.FC<ProgressCircleProps> = ({
  value,
  max = 100,
  size: sizeProp = 'md',
  color = 'primary',
  strokeWidth: strokeWidthProp,
  showLabel = true,
  label: customLabel,
  sublabel,
  animated = true,
  showTrack = true,
  lineCap = 'round',
  startAngle = -90,
  style,
  children,
}) => {
  const colors = useThemeColors();
  const progressAnim = useRef(new Animated.Value(0)).current;

  // Get configuration
  const config = typeof sizeProp === 'number'
    ? { size: sizeProp, strokeWidth: sizeProp / 12 }
    : sizeConfig[sizeProp];

  const circleSize = config.size;
  const strokeWidth = strokeWidthProp ?? config.strokeWidth;
  const progressColor = getProgressColor(color, colors);

  // Calculate circle properties
  const radius = (circleSize - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const percentage = Math.min(100, Math.max(0, (value / max) * 100));

  // Animate progress change
  useEffect(() => {
    if (animated) {
      Animated.timing(progressAnim, {
        toValue: percentage,
        duration: 500,
        easing: Easing.out(Easing.ease),
        useNativeDriver: true,
      }).start();
    } else {
      progressAnim.setValue(percentage);
    }
  }, [percentage, animated, progressAnim]);

  const strokeDashoffset = progressAnim.interpolate({
    inputRange: [0, 100],
    outputRange: [circumference, 0],
  });

  const label = customLabel ?? `${Math.round(percentage)}%`;

  return (
    <View style={[styles.container, { width: circleSize, height: circleSize }, style]}>
      <Svg width={circleSize} height={circleSize}>
        <G rotation={startAngle} origin={`${circleSize / 2}, ${circleSize / 2}`}>
          {/* Background Track */}
          {showTrack && (
            <Circle
              cx={circleSize / 2}
              cy={circleSize / 2}
              r={radius}
              stroke={colors.border}
              strokeWidth={strokeWidth}
              fill="none"
            />
          )}

          {/* Progress */}
          <AnimatedCircle
            cx={circleSize / 2}
            cy={circleSize / 2}
            r={radius}
            stroke={progressColor}
            strokeWidth={strokeWidth}
            fill="none"
            strokeLinecap={lineCap}
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
          />
        </G>
      </Svg>

      {/* Center Content */}
      <View style={styles.centerContent}>
        {children || (
          showLabel && (
            <View style={styles.labelContainer}>
              <Text
                variant={circleSize >= 96 ? 'h3' : circleSize >= 64 ? 'bodyMedium' : 'caption'}
                weight="bold"
                align="center"
              >
                {label}
              </Text>
              {sublabel && (
                <Text
                  variant="caption"
                  color="muted"
                  align="center"
                >
                  {sublabel}
                </Text>
              )}
            </View>
          )
        )}
      </View>
    </View>
  );
};

// =============================================================================
// STYLES
// =============================================================================

const styles = StyleSheet.create({
  container: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerContent: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
  },
  labelContainer: {
    alignItems: 'center',
  },
});

// =============================================================================
// BUDGET PROGRESS (Specialized variant)
// =============================================================================

export interface BudgetProgressProps extends Omit<ProgressCircleProps, 'color'> {
  /**
   * Budget spent amount
   */
  spent: number;

  /**
   * Budget total amount
   */
  budget: number;

  /**
   * Currency symbol
   * @default '₹'
   */
  currency?: string;

  /**
   * Warning threshold (percentage)
   * @default 80
   */
  warningThreshold?: number;

  /**
   * Danger threshold (percentage)
   * @default 100
   */
  dangerThreshold?: number;
}

export const BudgetProgress: React.FC<BudgetProgressProps> = ({
  spent,
  budget,
  currency = '₹',
  warningThreshold = 80,
  dangerThreshold = 100,
  size = 'lg',
  ...props
}) => {
  const percentage = budget > 0 ? (spent / budget) * 100 : 0;

  const color: ProgressCircleColor = useMemo(() => {
    if (percentage >= dangerThreshold) return 'error';
    if (percentage >= warningThreshold) return 'warning';
    return 'success';
  }, [percentage, warningThreshold, dangerThreshold]);

  const formatAmount = (amount: number): string => {
    if (amount >= 100000) {
      return `${currency}${(amount / 100000).toFixed(1)}L`;
    }
    if (amount >= 1000) {
      return `${currency}${(amount / 1000).toFixed(1)}K`;
    }
    return `${currency}${amount.toFixed(0)}`;
  };

  return (
    <ProgressCircle
      value={spent}
      max={budget}
      color={color}
      size={size}
      showLabel={false}
      {...props}
    >
      <View style={styles.labelContainer}>
        <Text variant="bodySmall" color="muted">
          Spent
        </Text>
        <Text variant="h4" weight="bold">
          {formatAmount(spent)}
        </Text>
        <Text variant="caption" color="muted">
          of {formatAmount(budget)}
        </Text>
      </View>
    </ProgressCircle>
  );
};

// =============================================================================
// DEFAULT EXPORT
// =============================================================================

export default ProgressCircle;
