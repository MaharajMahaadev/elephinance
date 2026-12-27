/**
 * TransactionTypeToggle Component
 * Segmented control for selecting Credit (Income) or Debit (Expense)
 */

import React, { useCallback } from 'react';
import {
  View,
  Pressable,
  StyleSheet,
  Animated,
} from 'react-native';
import { useThemeColors } from '../../theme';
import { spacing, borderRadius } from '../../theme/tokens';
import { Text } from '../ui/Text';

// =============================================================================
// TYPES
// =============================================================================

export type TransactionType = 'credit' | 'debit';

export interface TransactionTypeToggleProps {
  /** Current selected type */
  type: TransactionType;
  /** Callback when type changes */
  onTypeChange: (type: TransactionType) => void;
  /** Whether the toggle is disabled */
  disabled?: boolean;
}

// =============================================================================
// CONSTANTS
// =============================================================================

const DEBIT_COLOR = '#EF4444'; // Red
const CREDIT_COLOR = '#22C55E'; // Green

// =============================================================================
// COMPONENT
// =============================================================================

export const TransactionTypeToggle: React.FC<TransactionTypeToggleProps> = ({
  type,
  onTypeChange,
  disabled = false,
}) => {
  const colors = useThemeColors();
  const animatedValue = React.useRef(new Animated.Value(type === 'debit' ? 0 : 1)).current;

  React.useEffect(() => {
    Animated.spring(animatedValue, {
      toValue: type === 'debit' ? 0 : 1,
      useNativeDriver: false,
      tension: 50,
      friction: 8,
    }).start();
  }, [type, animatedValue]);

  const handlePress = useCallback(
    (newType: TransactionType) => {
      if (!disabled && newType !== type) {
        onTypeChange(newType);
      }
    },
    [disabled, type, onTypeChange]
  );

  const indicatorLeft = animatedValue.interpolate({
    inputRange: [0, 1],
    outputRange: ['2%', '50%'],
  });

  const indicatorColor = animatedValue.interpolate({
    inputRange: [0, 1],
    outputRange: [DEBIT_COLOR, CREDIT_COLOR],
  });

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: colors.backgroundSecondary },
        disabled && styles.disabled,
      ]}
    >
      {/* Animated Indicator */}
      <Animated.View
        style={[
          styles.indicator,
          {
            left: indicatorLeft,
            backgroundColor: indicatorColor,
          },
        ]}
      />

      {/* Debit Button */}
      <Pressable
        style={styles.button}
        onPress={() => handlePress('debit')}
        disabled={disabled}
      >
        <Text
          variant="bodyMedium"
          weight={type === 'debit' ? 'semiBold' : 'regular'}
          style={StyleSheet.flatten([
            styles.buttonText,
            { color: type === 'debit' ? '#FFFFFF' : colors.textMuted },
          ])}
        >
          DEBIT
        </Text>
        <Text
          variant="caption"
          style={StyleSheet.flatten([
            styles.subtitleText,
            { color: type === 'debit' ? 'rgba(255,255,255,0.8)' : colors.textMuted },
          ])}
        >
          Expense
        </Text>
      </Pressable>

      {/* Credit Button */}
      <Pressable
        style={styles.button}
        onPress={() => handlePress('credit')}
        disabled={disabled}
      >
        <Text
          variant="bodyMedium"
          weight={type === 'credit' ? 'semiBold' : 'regular'}
          style={StyleSheet.flatten([
            styles.buttonText,
            { color: type === 'credit' ? '#FFFFFF' : colors.textMuted },
          ])}
        >
          CREDIT
        </Text>
        <Text
          variant="caption"
          style={StyleSheet.flatten([
            styles.subtitleText,
            { color: type === 'credit' ? 'rgba(255,255,255,0.8)' : colors.textMuted },
          ])}
        >
          Income
        </Text>
      </Pressable>
    </View>
  );
};

// =============================================================================
// STYLES
// =============================================================================

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    borderRadius: borderRadius.xl,
    padding: 4,
    position: 'relative',
  },
  indicator: {
    position: 'absolute',
    top: 4,
    bottom: 4,
    width: '48%',
    borderRadius: borderRadius.lg,
  },
  button: {
    flex: 1,
    paddingVertical: spacing[3],
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1,
  },
  buttonText: {
    textAlign: 'center',
    letterSpacing: 1,
  },
  subtitleText: {
    marginTop: 2,
    fontSize: 10,
  },
  disabled: {
    opacity: 0.5,
  },
});

export default TransactionTypeToggle;
