/**
 * Switch Component
 * Toggle switch with animation
 */

import React, { useEffect, useRef, useCallback } from 'react';
import {
  View,
  Pressable,
  StyleSheet,
  ViewStyle,
  Animated,
} from 'react-native';
import { useThemeColors } from '../../theme';
import { spacing } from '../../theme/tokens';
import { Text } from '../ui/Text';

// =============================================================================
// TYPES
// =============================================================================

export type SwitchSize = 'sm' | 'md' | 'lg';

export type SwitchLabelPosition = 'left' | 'right';

export interface SwitchProps {
  /**
   * Current value
   */
  value: boolean;

  /**
   * Change handler
   */
  onValueChange: (value: boolean) => void;

  /**
   * Label text
   */
  label?: string;

  /**
   * Label position
   * @default 'left'
   */
  labelPosition?: SwitchLabelPosition;

  /**
   * Switch size
   * @default 'md'
   */
  size?: SwitchSize;

  /**
   * Disabled state
   * @default false
   */
  disabled?: boolean;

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
// SIZE CONFIGURATIONS
// =============================================================================

const sizeConfig: Record<SwitchSize, { width: number; height: number; thumbSize: number; padding: number }> = {
  sm: {
    width: 40,
    height: 24,
    thumbSize: 18,
    padding: 3,
  },
  md: {
    width: 52,
    height: 32,
    thumbSize: 26,
    padding: 3,
  },
  lg: {
    width: 64,
    height: 38,
    thumbSize: 32,
    padding: 3,
  },
};

// =============================================================================
// COMPONENT
// =============================================================================

export const Switch: React.FC<SwitchProps> = ({
  value,
  onValueChange,
  label,
  labelPosition = 'left',
  size = 'md',
  disabled = false,
  activeColor,
  style,
}) => {
  const colors = useThemeColors();
  const config = sizeConfig[size];
  const translateX = useRef(new Animated.Value(value ? 1 : 0)).current;

  const thumbColor = colors.textOnPrimary;
  const trackActiveColor = activeColor || colors.primary;
  const trackInactiveColor = colors.border;

  useEffect(() => {
    Animated.spring(translateX, {
      toValue: value ? 1 : 0,
      useNativeDriver: false,
      friction: 8,
      tension: 60,
    }).start();
  }, [value, translateX]);

  const handlePress = useCallback(() => {
    if (!disabled) {
      onValueChange(!value);
    }
  }, [disabled, value, onValueChange]);

  const thumbTranslateX = translateX.interpolate({
    inputRange: [0, 1],
    outputRange: [config.padding, config.width - config.thumbSize - config.padding],
  });

  const trackColor = translateX.interpolate({
    inputRange: [0, 1],
    outputRange: [trackInactiveColor, trackActiveColor],
  });

  const renderSwitch = () => (
    <Pressable
      onPress={handlePress}
      disabled={disabled}
      accessibilityRole="switch"
      accessibilityState={{ checked: value, disabled }}
    >
      <Animated.View
        style={[
          styles.track,
          {
            width: config.width,
            height: config.height,
            borderRadius: config.height / 2,
            backgroundColor: trackColor,
          },
          disabled && styles.disabled,
        ]}
      >
        <Animated.View
          style={[
            styles.thumb,
            {
              width: config.thumbSize,
              height: config.thumbSize,
              borderRadius: config.thumbSize / 2,
              backgroundColor: thumbColor,
              transform: [{ translateX: thumbTranslateX }],
            },
          ]}
        />
      </Animated.View>
    </Pressable>
  );

  if (!label) {
    return renderSwitch();
  }

  return (
    <View
      style={[
        styles.container,
        labelPosition === 'right' && styles.containerReverse,
        style,
      ]}
    >
      {labelPosition === 'left' && (
        <Text
          variant="body"
          color={disabled ? 'muted' : 'primary'}
          style={styles.labelLeft}
        >
          {label}
        </Text>
      )}

      {renderSwitch()}

      {labelPosition === 'right' && (
        <Text
          variant="body"
          color={disabled ? 'muted' : 'primary'}
          style={styles.labelRight}
        >
          {label}
        </Text>
      )}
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
    justifyContent: 'space-between',
  },
  containerReverse: {
    justifyContent: 'flex-start',
  },
  track: {
    justifyContent: 'center',
  },
  thumb: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
    elevation: 2,
  },
  disabled: {
    opacity: 0.5,
  },
  labelLeft: {
    flex: 1,
    marginRight: spacing[3],
  },
  labelRight: {
    flex: 1,
    marginLeft: spacing[3],
  },
});

// =============================================================================
// DEFAULT EXPORT
// =============================================================================

export default Switch;
