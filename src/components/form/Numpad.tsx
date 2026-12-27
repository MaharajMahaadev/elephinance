/**
 * Numpad Component
 * Calculator-style number entry with haptic feedback
 */

import React, { useCallback, useRef } from 'react';
import {
  View,
  Pressable,
  StyleSheet,
  ViewStyle,
  Animated,
  Vibration,
  Platform,
} from 'react-native';
import { useThemeColors } from '../../theme';
import { borderRadius, spacing, fontSize } from '../../theme/tokens';
import { Text } from '../ui/Text';

// =============================================================================
// TYPES
// =============================================================================

export type NumpadKey = '0' | '1' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9' | '.' | 'backspace' | 'clear';

export interface NumpadProps {
  /**
   * Key press handler
   */
  onKeyPress: (key: NumpadKey) => void;

  /**
   * Backspace handler
   */
  onBackspace?: () => void;

  /**
   * Clear handler (long press backspace)
   */
  onClear?: () => void;

  /**
   * Allow decimal point
   * @default true
   */
  allowDecimal?: boolean;

  /**
   * Maximum decimal places
   * @default 2
   */
  maxDecimalPlaces?: number;

  /**
   * Enable haptic feedback
   * @default true
   */
  hapticFeedback?: boolean;

  /**
   * Button height
   * @default 72
   */
  buttonHeight?: number;

  /**
   * Gap between buttons
   * @default 8
   */
  gap?: number;

  /**
   * Disabled state
   * @default false
   */
  disabled?: boolean;

  /**
   * Container style override
   */
  style?: ViewStyle;
}

// =============================================================================
// NUMPAD BUTTON
// =============================================================================

interface NumpadButtonProps {
  label: string | React.ReactNode;
  onPress: () => void;
  onLongPress?: () => void;
  height: number;
  disabled?: boolean;
  variant?: 'default' | 'action';
  haptic?: boolean;
}

const NumpadButton: React.FC<NumpadButtonProps> = ({
  label,
  onPress,
  onLongPress,
  height,
  disabled = false,
  variant = 'default',
  haptic = false, // Disabled by default - requires VIBRATE permission
}) => {
  const colors = useThemeColors();
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const handlePressIn = useCallback(() => {
    Animated.spring(scaleAnim, {
      toValue: 0.95,
      useNativeDriver: true,
      friction: 8,
      tension: 100,
    }).start();
  }, [scaleAnim]);

  const handlePressOut = useCallback(() => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      useNativeDriver: true,
      friction: 8,
      tension: 100,
    }).start();
  }, [scaleAnim]);

  const handlePress = useCallback(() => {
    if (haptic && Platform.OS !== 'web') {
      try {
        Vibration.vibrate(10);
      } catch {
        // Vibration permission not granted, silently ignore
      }
    }
    onPress();
  }, [haptic, onPress]);

  const handleLongPress = useCallback(() => {
    if (haptic && Platform.OS !== 'web') {
      try {
        Vibration.vibrate(20);
      } catch {
        // Vibration permission not granted, silently ignore
      }
    }
    onLongPress?.();
  }, [haptic, onLongPress]);

  const bgColor = variant === 'action' ? colors.secondary : 'transparent';

  return (
    <Pressable
      onPress={handlePress}
      onLongPress={handleLongPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      disabled={disabled}
      delayLongPress={500}
      style={styles.buttonWrapper}
    >
      <Animated.View
        style={[
          styles.button,
          {
            height,
            backgroundColor: bgColor,
            transform: [{ scale: scaleAnim }],
          },
          disabled && styles.disabled,
        ]}
      >
        {typeof label === 'string' ? (
          <Text
            style={[
              styles.buttonText,
              {
                fontSize: fontSize['2xl'],
                color: disabled ? colors.textMuted : colors.text,
              },
            ]}
            weight="medium"
          >
            {label}
          </Text>
        ) : (
          label
        )}
      </Animated.View>
    </Pressable>
  );
};

// =============================================================================
// COMPONENT
// =============================================================================

export const Numpad: React.FC<NumpadProps> = ({
  onKeyPress,
  onBackspace,
  onClear,
  allowDecimal = true,
  maxDecimalPlaces = 2,
  hapticFeedback = false, // Disabled by default - requires VIBRATE permission
  buttonHeight = 72,
  gap = spacing[2],
  disabled = false,
  style,
}) => {
  const colors = useThemeColors();

  const handleKeyPress = useCallback(
    (key: NumpadKey) => {
      if (disabled) return;
      onKeyPress(key);
    },
    [disabled, onKeyPress]
  );

  const handleBackspace = useCallback(() => {
    if (disabled) return;
    if (onBackspace) {
      onBackspace();
    } else {
      onKeyPress('backspace');
    }
  }, [disabled, onBackspace, onKeyPress]);

  const handleClear = useCallback(() => {
    if (disabled) return;
    if (onClear) {
      onClear();
    } else {
      onKeyPress('clear');
    }
  }, [disabled, onClear, onKeyPress]);

  const renderBackspaceIcon = () => (
    <Text
      style={{
        fontSize: fontSize.xl,
        color: disabled ? colors.textMuted : colors.text,
      }}
    >
      ⌫
    </Text>
  );

  return (
    <View style={[styles.container, { gap }, style]}>
      {/* Row 1: 1-2-3 */}
      <View style={[styles.row, { gap }]}>
        <NumpadButton
          label="1"
          onPress={() => handleKeyPress('1')}
          height={buttonHeight}
          disabled={disabled}
          haptic={hapticFeedback}
        />
        <NumpadButton
          label="2"
          onPress={() => handleKeyPress('2')}
          height={buttonHeight}
          disabled={disabled}
          haptic={hapticFeedback}
        />
        <NumpadButton
          label="3"
          onPress={() => handleKeyPress('3')}
          height={buttonHeight}
          disabled={disabled}
          haptic={hapticFeedback}
        />
      </View>

      {/* Row 2: 4-5-6 */}
      <View style={[styles.row, { gap }]}>
        <NumpadButton
          label="4"
          onPress={() => handleKeyPress('4')}
          height={buttonHeight}
          disabled={disabled}
          haptic={hapticFeedback}
        />
        <NumpadButton
          label="5"
          onPress={() => handleKeyPress('5')}
          height={buttonHeight}
          disabled={disabled}
          haptic={hapticFeedback}
        />
        <NumpadButton
          label="6"
          onPress={() => handleKeyPress('6')}
          height={buttonHeight}
          disabled={disabled}
          haptic={hapticFeedback}
        />
      </View>

      {/* Row 3: 7-8-9 */}
      <View style={[styles.row, { gap }]}>
        <NumpadButton
          label="7"
          onPress={() => handleKeyPress('7')}
          height={buttonHeight}
          disabled={disabled}
          haptic={hapticFeedback}
        />
        <NumpadButton
          label="8"
          onPress={() => handleKeyPress('8')}
          height={buttonHeight}
          disabled={disabled}
          haptic={hapticFeedback}
        />
        <NumpadButton
          label="9"
          onPress={() => handleKeyPress('9')}
          height={buttonHeight}
          disabled={disabled}
          haptic={hapticFeedback}
        />
      </View>

      {/* Row 4: .-0-backspace */}
      <View style={[styles.row, { gap }]}>
        <NumpadButton
          label={allowDecimal ? '.' : ''}
          onPress={() => allowDecimal && handleKeyPress('.')}
          height={buttonHeight}
          disabled={disabled || !allowDecimal}
          haptic={hapticFeedback}
        />
        <NumpadButton
          label="0"
          onPress={() => handleKeyPress('0')}
          height={buttonHeight}
          disabled={disabled}
          haptic={hapticFeedback}
        />
        <NumpadButton
          label={renderBackspaceIcon()}
          onPress={handleBackspace}
          onLongPress={handleClear}
          height={buttonHeight}
          variant="action"
          disabled={disabled}
          haptic={hapticFeedback}
        />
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
  row: {
    flexDirection: 'row',
  },
  buttonWrapper: {
    flex: 1,
  },
  button: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: borderRadius.lg,
  },
  buttonText: {
    textAlign: 'center',
  },
  disabled: {
    opacity: 0.5,
  },
});

// =============================================================================
// NUMPAD WITH VALUE MANAGEMENT
// =============================================================================

export interface ManagedNumpadProps extends Omit<NumpadProps, 'onKeyPress' | 'onBackspace' | 'onClear'> {
  /**
   * Current value (in minor units, e.g., cents/paise)
   */
  value: number;

  /**
   * Change handler (receives value in minor units)
   */
  onChange: (value: number) => void;

  /**
   * Maximum value
   */
  maxValue?: number;
}

export const ManagedNumpad: React.FC<ManagedNumpadProps> = ({
  value,
  onChange,
  maxValue,
  allowDecimal = true,
  maxDecimalPlaces = 2,
  ...props
}) => {
  // Convert to string representation for easier manipulation
  const valueStr = useRef(value === 0 ? '' : (value / 100).toFixed(maxDecimalPlaces).replace(/\.?0+$/, ''));

  const handleKeyPress = useCallback(
    (key: NumpadKey) => {
      let newStr = valueStr.current;

      if (key === 'backspace') {
        newStr = newStr.slice(0, -1);
      } else if (key === 'clear') {
        newStr = '';
      } else if (key === '.') {
        if (!newStr.includes('.') && allowDecimal) {
          newStr = newStr === '' ? '0.' : newStr + '.';
        }
      } else {
        // Digit
        const decimalIndex = newStr.indexOf('.');
        if (decimalIndex !== -1) {
          const decimals = newStr.length - decimalIndex - 1;
          if (decimals >= maxDecimalPlaces) return;
        }
        newStr = newStr + key;
      }

      valueStr.current = newStr;

      // Convert to minor units
      const numValue = parseFloat(newStr || '0');
      const minorUnits = Math.round(numValue * 100);

      // Check max value
      if (maxValue !== undefined && minorUnits > maxValue) return;

      onChange(minorUnits);
    },
    [allowDecimal, maxDecimalPlaces, maxValue, onChange]
  );

  return (
    <Numpad
      onKeyPress={handleKeyPress}
      allowDecimal={allowDecimal}
      maxDecimalPlaces={maxDecimalPlaces}
      {...props}
    />
  );
};

// =============================================================================
// DEFAULT EXPORT
// =============================================================================

export default Numpad;
