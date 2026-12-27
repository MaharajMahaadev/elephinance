/**
 * SearchInput Component
 * Search field with debounce and clear functionality
 */

import React, { useState, useCallback, useRef, useEffect } from 'react';
import {
  View,
  TextInput as RNTextInput,
  StyleSheet,
  ViewStyle,
  Pressable,
  ActivityIndicator,
} from 'react-native';
import { useThemeColors } from '../../theme';
import { borderRadius, spacing, fontSize } from '../../theme/tokens';
import { Text } from '../ui/Text';

// =============================================================================
// TYPES
// =============================================================================

export interface SearchInputProps {
  /**
   * Current search value
   */
  value: string;

  /**
   * Change handler (called on every keystroke)
   */
  onChangeText: (text: string) => void;

  /**
   * Search handler (called after debounce)
   */
  onSearch?: (text: string) => void;

  /**
   * Placeholder text
   * @default 'Search...'
   */
  placeholder?: string;

  /**
   * Debounce delay in milliseconds
   * @default 300
   */
  debounceMs?: number;

  /**
   * Show cancel button
   * @default false
   */
  showCancel?: boolean;

  /**
   * Cancel button handler
   */
  onCancel?: () => void;

  /**
   * Loading state
   * @default false
   */
  loading?: boolean;

  /**
   * Auto focus on mount
   * @default false
   */
  autoFocus?: boolean;

  /**
   * Search icon element (optional override)
   */
  searchIcon?: React.ReactNode;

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
// HOOKS
// =============================================================================

const useDebounce = (value: string, delay: number, callback?: (value: string) => void) => {
  useEffect(() => {
    if (!callback) return;

    const handler = setTimeout(() => {
      callback(value);
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delay, callback]);
};

// =============================================================================
// COMPONENT
// =============================================================================

export const SearchInput: React.FC<SearchInputProps> = ({
  value,
  onChangeText,
  onSearch,
  placeholder = 'Search...',
  debounceMs = 300,
  showCancel = false,
  onCancel,
  loading = false,
  autoFocus = false,
  searchIcon,
  disabled = false,
  style,
}) => {
  const colors = useThemeColors();
  const [isFocused, setIsFocused] = useState(false);
  const inputRef = useRef<RNTextInput>(null);

  // Debounced search callback
  useDebounce(value, debounceMs, onSearch);

  const handleFocus = useCallback(() => {
    setIsFocused(true);
  }, []);

  const handleBlur = useCallback(() => {
    setIsFocused(false);
  }, []);

  const handleClear = useCallback(() => {
    onChangeText('');
    inputRef.current?.focus();
  }, [onChangeText]);

  const handleCancel = useCallback(() => {
    onChangeText('');
    setIsFocused(false);
    inputRef.current?.blur();
    onCancel?.();
  }, [onChangeText, onCancel]);

  const showClearButton = value.length > 0 && !loading;
  const showCancelButton = showCancel && (isFocused || value.length > 0);

  return (
    <View style={[styles.wrapper, style]}>
      {/* Search Container */}
      <View
        style={[
          styles.container,
          {
            backgroundColor: colors.inputFilled,
            borderColor: isFocused ? colors.primary : 'transparent',
            borderWidth: isFocused ? 2 : 1,
          },
          disabled && styles.disabled,
        ]}
      >
        {/* Search Icon */}
        <View style={styles.iconContainer}>
          {searchIcon || (
            <Text style={{ color: colors.textMuted, fontSize: 16 }}>🔍</Text>
          )}
        </View>

        {/* Input */}
        <RNTextInput
          ref={inputRef}
          style={[styles.input, { color: colors.text }]}
          value={value}
          onChangeText={onChangeText}
          onFocus={handleFocus}
          onBlur={handleBlur}
          placeholder={placeholder}
          placeholderTextColor={colors.textMuted}
          autoFocus={autoFocus}
          editable={!disabled}
          returnKeyType="search"
          autoCapitalize="none"
          autoCorrect={false}
        />

        {/* Loading Indicator */}
        {loading && (
          <ActivityIndicator
            size="small"
            color={colors.primary}
            style={styles.loader}
          />
        )}

        {/* Clear Button */}
        {showClearButton && (
          <Pressable
            onPress={handleClear}
            style={styles.clearButton}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <View style={[styles.clearIcon, { backgroundColor: colors.textMuted }]}>
              <Text style={{ color: colors.inputFilled, fontSize: 10, fontWeight: '700' }}>✕</Text>
            </View>
          </Pressable>
        )}
      </View>

      {/* Cancel Button */}
      {showCancelButton && (
        <Pressable
          onPress={handleCancel}
          style={styles.cancelButton}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <Text variant="bodyMedium" color="accent">
            Cancel
          </Text>
        </Pressable>
      )}
    </View>
  );
};

// =============================================================================
// STYLES
// =============================================================================

const styles = StyleSheet.create({
  wrapper: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  container: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: borderRadius.lg,
    minHeight: 44,
    paddingHorizontal: spacing[3],
  },
  iconContainer: {
    marginRight: spacing[2],
  },
  input: {
    flex: 1,
    fontSize: fontSize.base,
    paddingVertical: spacing[2],
  },
  loader: {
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
  cancelButton: {
    marginLeft: spacing[3],
    paddingVertical: spacing[2],
  },
  disabled: {
    opacity: 0.6,
  },
});

// =============================================================================
// DEFAULT EXPORT
// =============================================================================

export default SearchInput;
