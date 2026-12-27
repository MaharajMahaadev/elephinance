/**
 * Slider Component
 * Range slider with value tooltip and step markers
 */

import React, { useState, useCallback, useMemo, useRef } from 'react';
import {
  View,
  StyleSheet,
  ViewStyle,
  PanResponder,
  Animated,
  LayoutChangeEvent,
} from 'react-native';
import { useThemeColors } from '../../theme';
import { borderRadius, spacing } from '../../theme/tokens';
import { Text } from '../ui/Text';

// =============================================================================
// TYPES
// =============================================================================

export interface SliderProps {
  /**
   * Current value
   */
  value: number;

  /**
   * Change handler
   */
  onChange: (value: number) => void;

  /**
   * Minimum value
   * @default 0
   */
  min?: number;

  /**
   * Maximum value
   * @default 100
   */
  max?: number;

  /**
   * Step increment
   * @default 1
   */
  step?: number;

  /**
   * Show value tooltip while dragging
   * @default true
   */
  showTooltip?: boolean;

  /**
   * Show step markers
   * @default false
   */
  showMarkers?: boolean;

  /**
   * Format value for display
   */
  formatValue?: (value: number) => string;

  /**
   * Label text
   */
  label?: string;

  /**
   * Show min/max labels
   * @default false
   */
  showMinMax?: boolean;

  /**
   * Disabled state
   * @default false
   */
  disabled?: boolean;

  /**
   * Track height
   * @default 4
   */
  trackHeight?: number;

  /**
   * Thumb size
   * @default 24
   */
  thumbSize?: number;

  /**
   * Active color override
   */
  activeColor?: string;

  /**
   * Container style override
   */
  style?: ViewStyle;
}

// =============================================================================
// COMPONENT
// =============================================================================

export const Slider: React.FC<SliderProps> = ({
  value,
  onChange,
  min = 0,
  max = 100,
  step = 1,
  showTooltip = true,
  showMarkers = false,
  formatValue,
  label,
  showMinMax = false,
  disabled = false,
  trackHeight = 4,
  thumbSize = 24,
  activeColor,
  style,
}) => {
  const colors = useThemeColors();
  const [isDragging, setIsDragging] = useState(false);
  const [trackWidth, setTrackWidth] = useState(0);
  const tooltipOpacity = useRef(new Animated.Value(0)).current;

  const trackActiveColor = activeColor || colors.primary;
  const trackInactiveColor = colors.border;

  // Calculate percentage
  const percentage = useMemo(() => {
    return ((value - min) / (max - min)) * 100;
  }, [value, min, max]);

  // Calculate step markers
  const markers = useMemo(() => {
    if (!showMarkers) return [];
    const count = Math.floor((max - min) / step);
    if (count > 20) return []; // Too many markers
    return Array.from({ length: count + 1 }, (_, i) => min + i * step);
  }, [showMarkers, min, max, step]);

  // Format display value
  const displayValue = useMemo(() => {
    if (formatValue) return formatValue(value);
    return String(value);
  }, [value, formatValue]);

  const handleLayout = useCallback((e: LayoutChangeEvent) => {
    setTrackWidth(e.nativeEvent.layout.width);
  }, []);

  const valueFromPosition = useCallback(
    (positionX: number): number => {
      const clampedX = Math.max(0, Math.min(positionX, trackWidth));
      const rawValue = min + (clampedX / trackWidth) * (max - min);

      // Snap to step
      const steppedValue = Math.round(rawValue / step) * step;

      // Clamp to min/max
      return Math.max(min, Math.min(max, steppedValue));
    },
    [trackWidth, min, max, step]
  );

  const showTooltipAnim = useCallback(() => {
    Animated.timing(tooltipOpacity, {
      toValue: 1,
      duration: 150,
      useNativeDriver: true,
    }).start();
  }, [tooltipOpacity]);

  const hideTooltipAnim = useCallback(() => {
    Animated.timing(tooltipOpacity, {
      toValue: 0,
      duration: 150,
      useNativeDriver: true,
    }).start();
  }, [tooltipOpacity]);

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => !disabled,
      onMoveShouldSetPanResponder: () => !disabled,
      onPanResponderGrant: (_, gestureState) => {
        setIsDragging(true);
        if (showTooltip) showTooltipAnim();
        const newValue = valueFromPosition(gestureState.x0 - thumbSize / 2);
        onChange(newValue);
      },
      onPanResponderMove: (_, gestureState) => {
        const thumbPosition = (percentage / 100) * trackWidth;
        const newX = thumbPosition + gestureState.dx;
        const newValue = valueFromPosition(newX);
        onChange(newValue);
      },
      onPanResponderRelease: () => {
        setIsDragging(false);
        if (showTooltip) hideTooltipAnim();
      },
      onPanResponderTerminate: () => {
        setIsDragging(false);
        if (showTooltip) hideTooltipAnim();
      },
    })
  ).current;

  const thumbLeft = (percentage / 100) * trackWidth - thumbSize / 2;

  return (
    <View style={[styles.wrapper, style]}>
      {/* Label */}
      {label && (
        <View style={styles.labelRow}>
          <Text variant="label" color="secondary">
            {label}
          </Text>
          <Text variant="body" weight="medium">
            {displayValue}
          </Text>
        </View>
      )}

      {/* Slider Track */}
      <View style={styles.sliderContainer}>
        <View
          style={[
            styles.track,
            {
              height: trackHeight,
              backgroundColor: trackInactiveColor,
              borderRadius: trackHeight / 2,
            },
            disabled && styles.disabled,
          ]}
          onLayout={handleLayout}
        >
          {/* Active Track */}
          <View
            style={[
              styles.activeTrack,
              {
                width: `${percentage}%`,
                height: trackHeight,
                backgroundColor: trackActiveColor,
                borderRadius: trackHeight / 2,
              },
            ]}
          />

          {/* Step Markers */}
          {markers.map((markerValue) => {
            const markerPercentage = ((markerValue - min) / (max - min)) * 100;
            return (
              <View
                key={markerValue}
                style={[
                  styles.marker,
                  {
                    left: `${markerPercentage}%`,
                    width: 2,
                    height: trackHeight + 4,
                    backgroundColor:
                      markerPercentage <= percentage
                        ? trackActiveColor
                        : trackInactiveColor,
                  },
                ]}
              />
            );
          })}
        </View>

        {/* Thumb */}
        <Animated.View
          {...panResponder.panHandlers}
          style={[
            styles.thumb,
            {
              width: thumbSize,
              height: thumbSize,
              borderRadius: thumbSize / 2,
              backgroundColor: colors.background,
              borderColor: trackActiveColor,
              left: Math.max(0, thumbLeft),
              top: -(thumbSize - trackHeight) / 2,
              transform: [{ scale: isDragging ? 1.1 : 1 }],
            },
            disabled && styles.disabled,
          ]}
        >
          {/* Tooltip */}
          {showTooltip && (
            <Animated.View
              style={[
                styles.tooltip,
                {
                  backgroundColor: colors.card,
                  opacity: tooltipOpacity,
                  bottom: thumbSize + 8,
                },
              ]}
            >
              <Text variant="caption" weight="semiBold">
                {displayValue}
              </Text>
              <View
                style={[
                  styles.tooltipArrow,
                  { borderTopColor: colors.card },
                ]}
              />
            </Animated.View>
          )}
        </Animated.View>
      </View>

      {/* Min/Max Labels */}
      {showMinMax && (
        <View style={styles.minMaxRow}>
          <Text variant="caption" color="muted">
            {formatValue ? formatValue(min) : min}
          </Text>
          <Text variant="caption" color="muted">
            {formatValue ? formatValue(max) : max}
          </Text>
        </View>
      )}
    </View>
  );
};

// =============================================================================
// STYLES
// =============================================================================

const styles = StyleSheet.create({
  wrapper: {
    width: '100%',
  },
  labelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing[3],
  },
  sliderContainer: {
    position: 'relative',
    paddingVertical: spacing[3],
  },
  track: {
    width: '100%',
    position: 'relative',
  },
  activeTrack: {
    position: 'absolute',
    left: 0,
    top: 0,
  },
  marker: {
    position: 'absolute',
    top: -2,
    marginLeft: -1,
  },
  thumb: {
    position: 'absolute',
    borderWidth: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 3,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tooltip: {
    position: 'absolute',
    paddingHorizontal: spacing[2],
    paddingVertical: spacing[1],
    borderRadius: borderRadius.sm,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
    alignItems: 'center',
  },
  tooltipArrow: {
    position: 'absolute',
    bottom: -6,
    width: 0,
    height: 0,
    borderLeftWidth: 6,
    borderRightWidth: 6,
    borderTopWidth: 6,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
  },
  minMaxRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: spacing[1],
  },
  disabled: {
    opacity: 0.5,
  },
});

// =============================================================================
// DEFAULT EXPORT
// =============================================================================

export default Slider;
