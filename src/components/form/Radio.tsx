/**
 * Radio Component
 * Radio button with animation and group support
 */

import React, { useEffect, useRef, useCallback, createContext, useContext } from 'react';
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

export type RadioSize = 'sm' | 'md' | 'lg';

export type RadioDirection = 'horizontal' | 'vertical';

export interface RadioProps {
  /**
   * Radio value
   */
  value: string;

  /**
   * Label text
   */
  label?: string;

  /**
   * Description text (below label)
   */
  description?: string;

  /**
   * Radio size
   * @default 'md'
   */
  size?: RadioSize;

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

export interface RadioGroupProps {
  /**
   * Currently selected value
   */
  value: string;

  /**
   * Change handler
   */
  onChange: (value: string) => void;

  /**
   * Array of options
   */
  options?: Array<{
    value: string;
    label: string;
    description?: string;
    disabled?: boolean;
  }>;

  /**
   * Layout direction
   * @default 'vertical'
   */
  direction?: RadioDirection;

  /**
   * Radio size
   * @default 'md'
   */
  size?: RadioSize;

  /**
   * Gap between radios
   * @default 12
   */
  gap?: number;

  /**
   * Children (Radio components)
   */
  children?: React.ReactNode;

  /**
   * Disabled state for all radios
   * @default false
   */
  disabled?: boolean;

  /**
   * Container style override
   */
  style?: ViewStyle;
}

// =============================================================================
// SIZE CONFIGURATIONS
// =============================================================================

const sizeConfig: Record<RadioSize, { outerSize: number; innerSize: number }> = {
  sm: {
    outerSize: 18,
    innerSize: 8,
  },
  md: {
    outerSize: 22,
    innerSize: 10,
  },
  lg: {
    outerSize: 28,
    innerSize: 14,
  },
};

// =============================================================================
// CONTEXT
// =============================================================================

interface RadioContextValue {
  value: string;
  onChange: (value: string) => void;
  size: RadioSize;
  disabled: boolean;
}

const RadioContext = createContext<RadioContextValue | null>(null);

const useRadioContext = () => {
  const context = useContext(RadioContext);
  if (!context) {
    throw new Error('Radio must be used within a RadioGroup');
  }
  return context;
};

// =============================================================================
// RADIO COMPONENT
// =============================================================================

export const Radio: React.FC<RadioProps> = ({
  value,
  label,
  description,
  size: sizeProp,
  disabled: disabledProp = false,
  style,
}) => {
  const colors = useThemeColors();
  const context = useRadioContext();

  const size = sizeProp || context.size;
  const disabled = disabledProp || context.disabled;
  const isSelected = context.value === value;
  const config = sizeConfig[size];

  const scale = useRef(new Animated.Value(isSelected ? 1 : 0)).current;

  useEffect(() => {
    Animated.spring(scale, {
      toValue: isSelected ? 1 : 0,
      useNativeDriver: true,
      friction: 6,
      tension: 100,
    }).start();
  }, [isSelected, scale]);

  const handlePress = useCallback(() => {
    if (!disabled) {
      context.onChange(value);
    }
  }, [disabled, context, value]);

  const borderColor = isSelected ? colors.primary : colors.border;

  return (
    <Pressable
      onPress={handlePress}
      disabled={disabled}
      style={[styles.container, style]}
      accessibilityRole="radio"
      accessibilityState={{ checked: isSelected, disabled }}
    >
      {/* Radio Circle */}
      <View
        style={[
          styles.outer,
          {
            width: config.outerSize,
            height: config.outerSize,
            borderRadius: config.outerSize / 2,
            borderColor,
          },
          disabled && styles.disabled,
        ]}
      >
        <Animated.View
          style={[
            styles.inner,
            {
              width: config.innerSize,
              height: config.innerSize,
              borderRadius: config.innerSize / 2,
              backgroundColor: colors.primary,
              transform: [{ scale }],
            },
          ]}
        />
      </View>

      {/* Label and Description */}
      {(label || description) && (
        <View style={styles.textContainer}>
          {label && (
            <Text
              variant="body"
              color={disabled ? 'muted' : 'primary'}
            >
              {label}
            </Text>
          )}
          {description && (
            <Text
              variant="caption"
              color="muted"
              style={styles.description}
            >
              {description}
            </Text>
          )}
        </View>
      )}
    </Pressable>
  );
};

// =============================================================================
// RADIO GROUP COMPONENT
// =============================================================================

export const RadioGroup: React.FC<RadioGroupProps> = ({
  value,
  onChange,
  options,
  direction = 'vertical',
  size = 'md',
  gap = spacing[3],
  children,
  disabled = false,
  style,
}) => {
  const contextValue: RadioContextValue = {
    value,
    onChange,
    size,
    disabled,
  };

  const content = options
    ? options.map((option) => (
        <Radio
          key={option.value}
          value={option.value}
          label={option.label}
          description={option.description}
          disabled={option.disabled}
        />
      ))
    : children;

  return (
    <RadioContext.Provider value={contextValue}>
      <View
        style={[
          styles.group,
          direction === 'horizontal' && styles.groupHorizontal,
          { gap },
          style,
        ]}
        accessibilityRole="radiogroup"
      >
        {content}
      </View>
    </RadioContext.Provider>
  );
};

// =============================================================================
// STYLES
// =============================================================================

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  outer: {
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  inner: {
    // Styles applied inline
  },
  disabled: {
    opacity: 0.5,
  },
  textContainer: {
    flex: 1,
    marginLeft: spacing[3],
    paddingTop: 1,
  },
  description: {
    marginTop: spacing[0.5],
  },
  group: {
    flexDirection: 'column',
  },
  groupHorizontal: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
});

// =============================================================================
// DEFAULT EXPORT
// =============================================================================

export default Radio;
