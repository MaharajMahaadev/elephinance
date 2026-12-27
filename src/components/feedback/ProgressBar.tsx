/**
 * ProgressBar Component
 * Horizontal progress indicator with animation
 */

import React, { useEffect, useRef, useMemo } from 'react';
import {
  View,
  StyleSheet,
  ViewStyle,
  Animated,
  Easing,
} from 'react-native';
import { useThemeColors } from '../../theme';
import { borderRadius, spacing, ThemeColors } from '../../theme/tokens';
import { Text } from '../ui/Text';

// =============================================================================
// TYPES
// =============================================================================

export type ProgressBarSize = 'sm' | 'md' | 'lg';

export type ProgressBarColor =
  | 'primary'
  | 'success'
  | 'warning'
  | 'error'
  | 'info'
  | 'income'
  | 'expense';

export interface ProgressBarProps {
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
   * Bar size
   * @default 'md'
   */
  size?: ProgressBarSize;

  /**
   * Bar color
   * @default 'primary'
   */
  color?: ProgressBarColor;

  /**
   * Show percentage label
   * @default false
   */
  showLabel?: boolean;

  /**
   * Label position
   * @default 'right'
   */
  labelPosition?: 'left' | 'right' | 'top' | 'inside';

  /**
   * Custom label formatter
   */
  formatLabel?: (value: number, max: number) => string;

  /**
   * Indeterminate (loading) mode
   * @default false
   */
  indeterminate?: boolean;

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
   * Container style override
   */
  style?: ViewStyle;
}

// =============================================================================
// SIZE CONFIGURATIONS
// =============================================================================

const sizeConfig: Record<ProgressBarSize, number> = {
  sm: 4,
  md: 8,
  lg: 12,
};

// =============================================================================
// COLOR MAPPING
// =============================================================================

const getProgressColor = (color: ProgressBarColor, colors: ThemeColors): string => {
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
// INDETERMINATE ANIMATION
// =============================================================================

const useIndeterminateAnimation = (indeterminate: boolean) => {
  const translateX = useRef(new Animated.Value(-100)).current;
  const width = useRef(new Animated.Value(30)).current;

  useEffect(() => {
    if (!indeterminate) return;

    const animation = Animated.loop(
      Animated.sequence([
        Animated.parallel([
          Animated.timing(translateX, {
            toValue: 100,
            duration: 1000,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
          Animated.sequence([
            Animated.timing(width, {
              toValue: 60,
              duration: 500,
              useNativeDriver: false,
            }),
            Animated.timing(width, {
              toValue: 30,
              duration: 500,
              useNativeDriver: false,
            }),
          ]),
        ]),
        Animated.timing(translateX, {
          toValue: -100,
          duration: 0,
          useNativeDriver: true,
        }),
      ])
    );

    animation.start();

    return () => {
      animation.stop();
    };
  }, [indeterminate, translateX, width]);

  return { translateX, width };
};

// =============================================================================
// COMPONENT
// =============================================================================

export const ProgressBar: React.FC<ProgressBarProps> = ({
  value,
  max = 100,
  size = 'md',
  color = 'primary',
  showLabel = false,
  labelPosition = 'right',
  formatLabel,
  indeterminate = false,
  animated = true,
  showTrack = true,
  style,
}) => {
  const colors = useThemeColors();
  const progressAnim = useRef(new Animated.Value(0)).current;
  const { translateX, width } = useIndeterminateAnimation(indeterminate);

  const barHeight = sizeConfig[size];
  const progressColor = getProgressColor(color, colors);
  const percentage = Math.min(100, Math.max(0, (value / max) * 100));

  // Animate progress change
  useEffect(() => {
    if (indeterminate) return;

    if (animated) {
      Animated.timing(progressAnim, {
        toValue: percentage,
        duration: 300,
        easing: Easing.out(Easing.ease),
        useNativeDriver: false,
      }).start();
    } else {
      progressAnim.setValue(percentage);
    }
  }, [percentage, animated, indeterminate, progressAnim]);

  const label = useMemo(() => {
    if (formatLabel) return formatLabel(value, max);
    return `${Math.round(percentage)}%`;
  }, [formatLabel, value, max, percentage]);

  const renderLabel = () => {
    if (!showLabel || indeterminate) return null;
    return (
      <Text
        variant="caption"
        color="secondary"
        weight="medium"
        style={
          labelPosition === 'left' ? styles.labelLeft :
          labelPosition === 'right' ? styles.labelRight :
          labelPosition === 'top' ? styles.labelTop :
          styles.labelInside
        }
      >
        {label}
      </Text>
    );
  };

  const progressWidth = progressAnim.interpolate({
    inputRange: [0, 100],
    outputRange: ['0%', '100%'],
  });

  return (
    <View style={[styles.container, style]}>
      {labelPosition === 'top' && renderLabel()}

      <View style={styles.barRow}>
        {labelPosition === 'left' && renderLabel()}

        <View
          style={[
            styles.track,
            {
              height: barHeight,
              borderRadius: barHeight / 2,
              backgroundColor: showTrack ? colors.border : 'transparent',
            },
          ]}
        >
          {indeterminate ? (
            <Animated.View
              style={[
                styles.progressIndeterminate,
                {
                  height: barHeight,
                  borderRadius: barHeight / 2,
                  backgroundColor: progressColor,
                  width: width.interpolate({
                    inputRange: [0, 100],
                    outputRange: ['0%', '100%'],
                  }),
                  transform: [
                    {
                      translateX: translateX.interpolate({
                        inputRange: [-100, 100],
                        outputRange: ['-100%', '100%'],
                      }) as any,
                    },
                  ],
                },
              ]}
            />
          ) : (
            <Animated.View
              style={[
                styles.progress,
                {
                  height: barHeight,
                  borderRadius: barHeight / 2,
                  backgroundColor: progressColor,
                  width: progressWidth,
                },
              ]}
            >
              {labelPosition === 'inside' && percentage > 15 && (
                <Text
                  variant="caption"
                  weight="semiBold"
                  style={[styles.labelInsideText, { color: colors.textOnPrimary }]}
                >
                  {label}
                </Text>
              )}
            </Animated.View>
          )}
        </View>

        {labelPosition === 'right' && renderLabel()}
      </View>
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
  barRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  track: {
    flex: 1,
    overflow: 'hidden',
  },
  progress: {
    justifyContent: 'center',
  },
  progressIndeterminate: {
    position: 'absolute',
    left: 0,
    top: 0,
  },
  labelLeft: {
    marginRight: spacing[2],
  },
  labelRight: {
    marginLeft: spacing[2],
  },
  labelTop: {
    marginBottom: spacing[1],
  },
  labelInside: {
    // Style applied to inside label
  },
  labelInsideText: {
    paddingHorizontal: spacing[2],
    fontSize: 10,
  },
});

// =============================================================================
// DEFAULT EXPORT
// =============================================================================

export default ProgressBar;
