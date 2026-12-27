/**
 * TextInput Component
 * Text entry field with variants, states, and features
 */

import React, { useState, useRef, useMemo, useCallback } from 'react';
import {
  View,
  TextInput as RNTextInput,
  TextInputProps as RNTextInputProps,
  StyleSheet,
  ViewStyle,
  TextStyle,
  Pressable,
  Animated,
} from 'react-native';
import { useThemeColors } from '../../theme';
import { borderRadius, spacing, fontSize, ThemeColors } from '../../theme/tokens';
import { Text } from '../ui/Text';

// =============================================================================
// TYPES
// =============================================================================

export type TextInputVariant = 'default' | 'filled' | 'underlined';

export type TextInputState = 'default' | 'focused' | 'error' | 'disabled';

export interface TextInputProps extends Omit<RNTextInputProps, 'style'> {
  /**
   * Input variant
   * @default 'default'
   */
  variant?: TextInputVariant;

  /**
   * Label text
   */
  label?: string;

  /**
   * Helper text (shown below input)
   */
  helperText?: string;

  /**
   * Error message (replaces helper text when present)
   */
  error?: string | boolean;

  /**
   * Show character count
   * @default false
   */
  showCount?: boolean;

  /**
   * Left icon element
   */
  leftIcon?: React.ReactNode;

  /**
   * Right icon element
   */
  rightIcon?: React.ReactNode;

  /**
   * Left action (pressable)
   */
  leftAction?: React.ReactNode;

  /**
   * Right action (pressable)
   */
  rightAction?: React.ReactNode;

  /**
   * Show clear button when has value
   * @default false
   */
  clearable?: boolean;

  /**
   * Clear button handler
   */
  onClear?: () => void;

  /**
   * Disabled state
   * @default false
   */
  disabled?: boolean;

  /**
   * Read-only state
   * @default false
   */
  readonly?: boolean;

  /**
   * Container style override
   */
  containerStyle?: ViewStyle;

  /**
   * Input style override
   */
  inputStyle?: TextStyle;

  /**
   * Input ref
   */
  inputRef?: React.RefObject<RNTextInput>;
}

// =============================================================================
// VARIANT STYLES
// =============================================================================

interface VariantStyles {
  container: ViewStyle;
  containerFocused: ViewStyle;
  containerError: ViewStyle;
  containerDisabled: ViewStyle;
}

const getVariantStyles = (
  variant: TextInputVariant,
  colors: ThemeColors
): VariantStyles => {
  switch (variant) {
    case 'default':
      return {
        container: {
          backgroundColor: colors.input,
          borderWidth: 1,
          borderColor: colors.border,
          borderRadius: borderRadius.lg,
        },
        containerFocused: {
          borderColor: colors.primary,
          borderWidth: 2,
        },
        containerError: {
          borderColor: colors.error,
          borderWidth: 2,
        },
        containerDisabled: {
          backgroundColor: colors.disabled,
          opacity: 0.6,
        },
      };

    case 'filled':
      return {
        container: {
          backgroundColor: colors.inputFilled,
          borderWidth: 0,
          borderRadius: borderRadius.lg,
          borderBottomWidth: 2,
          borderBottomColor: 'transparent',
        },
        containerFocused: {
          borderBottomColor: colors.primary,
        },
        containerError: {
          borderBottomColor: colors.error,
        },
        containerDisabled: {
          backgroundColor: colors.disabled,
          opacity: 0.6,
        },
      };

    case 'underlined':
      return {
        container: {
          backgroundColor: 'transparent',
          borderWidth: 0,
          borderBottomWidth: 1,
          borderBottomColor: colors.border,
          borderRadius: 0,
        },
        containerFocused: {
          borderBottomColor: colors.primary,
          borderBottomWidth: 2,
        },
        containerError: {
          borderBottomColor: colors.error,
          borderBottomWidth: 2,
        },
        containerDisabled: {
          opacity: 0.6,
        },
      };

    default:
      return {
        container: {},
        containerFocused: {},
        containerError: {},
        containerDisabled: {},
      };
  }
};

// =============================================================================
// COMPONENT
// =============================================================================

export const TextInput: React.FC<TextInputProps> = ({
  variant = 'default',
  label,
  helperText,
  error,
  showCount = false,
  leftIcon,
  rightIcon,
  leftAction,
  rightAction,
  clearable = false,
  onClear,
  disabled = false,
  readonly = false,
  containerStyle,
  inputStyle,
  inputRef,
  value,
  maxLength,
  multiline = false,
  numberOfLines = 1,
  onFocus,
  onBlur,
  onChangeText,
  placeholder,
  secureTextEntry,
  ...props
}) => {
  const colors = useThemeColors();
  const [isFocused, setIsFocused] = useState(false);
  const internalRef = useRef<RNTextInput>(null);
  const ref = inputRef || internalRef;

  const variantStyles = useMemo(
    () => getVariantStyles(variant, colors),
    [variant, colors]
  );

  const hasError = Boolean(error);
  const errorMessage = typeof error === 'string' ? error : undefined;
  const showClearButton = clearable && value && value.length > 0 && !disabled && !readonly;

  const handleFocus = useCallback(
    (e: any) => {
      setIsFocused(true);
      onFocus?.(e);
    },
    [onFocus]
  );

  const handleBlur = useCallback(
    (e: any) => {
      setIsFocused(false);
      onBlur?.(e);
    },
    [onBlur]
  );

  const handleClear = useCallback(() => {
    onChangeText?.('');
    onClear?.();
    ref.current?.focus();
  }, [onChangeText, onClear, ref]);

  const containerStateStyle = useMemo(() => {
    if (disabled) return variantStyles.containerDisabled;
    if (hasError) return variantStyles.containerError;
    if (isFocused) return variantStyles.containerFocused;
    return {};
  }, [disabled, hasError, isFocused, variantStyles]);

  const inputHeight = multiline
    ? Math.max(48, numberOfLines * 24)
    : 48;

  return (
    <View style={[styles.wrapper, containerStyle]}>
      {/* Label */}
      {label && (
        <Text
          variant="label"
          color={hasError ? 'error' : isFocused ? 'accent' : 'secondary'}
          style={styles.label}
        >
          {label}
        </Text>
      )}

      {/* Input Container */}
      <View
        style={[
          styles.container,
          { minHeight: inputHeight },
          variantStyles.container,
          containerStateStyle,
        ]}
      >
        {/* Left Icon/Action */}
        {(leftIcon || leftAction) && (
          <View style={styles.leftSlot}>
            {leftAction || leftIcon}
          </View>
        )}

        {/* Text Input */}
        <RNTextInput
          ref={ref}
          style={[
            styles.input,
            {
              color: colors.text,
              minHeight: inputHeight - 16,
            },
            multiline && styles.inputMultiline,
            inputStyle,
          ]}
          value={value}
          maxLength={maxLength}
          multiline={multiline}
          numberOfLines={numberOfLines}
          onFocus={handleFocus}
          onBlur={handleBlur}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={colors.textMuted}
          editable={!disabled && !readonly}
          secureTextEntry={secureTextEntry}
          selectionColor={colors.primary}
          {...props}
        />

        {/* Clear Button */}
        {showClearButton && (
          <Pressable
            onPress={handleClear}
            style={styles.clearButton}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <View style={[styles.clearIcon, { backgroundColor: colors.textMuted }]}>
              <Text style={{ color: colors.background, fontSize: 10, fontWeight: '700' }}>✕</Text>
            </View>
          </Pressable>
        )}

        {/* Right Icon/Action */}
        {(rightIcon || rightAction) && !showClearButton && (
          <View style={styles.rightSlot}>
            {rightAction || rightIcon}
          </View>
        )}
      </View>

      {/* Bottom Row: Helper/Error + Count */}
      {(helperText || errorMessage || showCount) && (
        <View style={styles.bottomRow}>
          {/* Helper/Error Text */}
          <View style={styles.helperContainer}>
            {errorMessage ? (
              <Text variant="caption" color="error">
                {errorMessage}
              </Text>
            ) : helperText ? (
              <Text variant="caption" color="muted">
                {helperText}
              </Text>
            ) : null}
          </View>

          {/* Character Count */}
          {showCount && maxLength && (
            <Text variant="caption" color="muted">
              {value?.length || 0}/{maxLength}
            </Text>
          )}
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
  label: {
    marginBottom: spacing[1],
  },
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing[3],
  },
  input: {
    flex: 1,
    fontSize: fontSize.base,
    paddingVertical: spacing[3],
  },
  inputMultiline: {
    textAlignVertical: 'top',
  },
  leftSlot: {
    marginRight: spacing[2],
  },
  rightSlot: {
    marginLeft: spacing[2],
  },
  clearButton: {
    marginLeft: spacing[2],
  },
  clearIcon: {
    width: 18,
    height: 18,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: spacing[1],
    paddingHorizontal: spacing[1],
  },
  helperContainer: {
    flex: 1,
  },
});

// =============================================================================
// CONVENIENCE COMPONENTS
// =============================================================================

export const FilledTextInput: React.FC<Omit<TextInputProps, 'variant'>> = (props) => (
  <TextInput variant="filled" {...props} />
);

export const UnderlinedTextInput: React.FC<Omit<TextInputProps, 'variant'>> = (props) => (
  <TextInput variant="underlined" {...props} />
);

// =============================================================================
// DEFAULT EXPORT
// =============================================================================

export default TextInput;
