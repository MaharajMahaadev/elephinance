/**
 * MerchantAutocomplete Component
 * Merchant search input with autocomplete suggestions
 */

import React, { useState, useCallback, useMemo, useRef, useEffect } from 'react';
import {
  View,
  TextInput,
  Pressable,
  StyleSheet,
  FlatList,
  Keyboard,
  ListRenderItem,
  Animated,
} from 'react-native';
import { useThemeColors } from '../../theme';
import { spacing, borderRadius, fontSize } from '../../theme/tokens';
import { Text } from '../ui/Text';

// =============================================================================
// TYPES
// =============================================================================

export interface MerchantSuggestion {
  /** Merchant name */
  name: string;
  /** Normalized name for matching */
  normalizedName: string;
  /** Number of times used */
  useCount: number;
  /** Last used date */
  lastUsed: string;
  /** Suggested category ID */
  categoryId?: string;
  /** Category icon */
  categoryIcon?: string;
}

export interface MerchantAutocompleteProps {
  /** Current value */
  value: string;
  /** Change handler */
  onChangeText: (text: string) => void;
  /** Selection handler */
  onSelect: (merchant: MerchantSuggestion) => void;
  /** Recent/frequent merchants for suggestions */
  suggestions: MerchantSuggestion[];
  /** Placeholder text */
  placeholder?: string;
  /** Label above input */
  label?: string;
  /** Maximum suggestions to show */
  maxSuggestions?: number;
  /** Error message */
  error?: string;
  /** Disabled state */
  disabled?: boolean;
  /** Auto focus */
  autoFocus?: boolean;
  /** Show recent merchants when empty */
  showRecentWhenEmpty?: boolean;
}

// =============================================================================
// HELPERS
// =============================================================================

/**
 * Normalize string for matching
 */
function normalize(str: string): string {
  return str.toLowerCase().trim().replace(/\s+/g, ' ');
}

/**
 * Calculate match score
 */
function calculateMatchScore(query: string, merchant: MerchantSuggestion): number {
  const normalizedQuery = normalize(query);
  const name = merchant.normalizedName;

  // Exact match
  if (name === normalizedQuery) return 100;

  // Starts with query
  if (name.startsWith(normalizedQuery)) return 80 + (normalizedQuery.length / name.length) * 10;

  // Contains query
  if (name.includes(normalizedQuery)) return 50 + (normalizedQuery.length / name.length) * 10;

  // Word match
  const words = name.split(' ');
  for (const word of words) {
    if (word.startsWith(normalizedQuery)) {
      return 40;
    }
  }

  return 0;
}

// =============================================================================
// SUGGESTION ITEM
// =============================================================================

interface SuggestionItemProps {
  suggestion: MerchantSuggestion;
  onPress: () => void;
  query: string;
}

const SuggestionItem: React.FC<SuggestionItemProps> = ({
  suggestion,
  onPress,
  query,
}) => {
  const colors = useThemeColors();

  // Highlight matching text
  const renderHighlightedText = () => {
    const name = suggestion.name;
    const normalizedName = suggestion.normalizedName;
    const normalizedQuery = normalize(query);

    if (!query) {
      return <Text variant="body">{name}</Text>;
    }

    const matchIndex = normalizedName.indexOf(normalizedQuery);
    if (matchIndex === -1) {
      return <Text variant="body">{name}</Text>;
    }

    const beforeMatch = name.slice(0, matchIndex);
    const match = name.slice(matchIndex, matchIndex + query.length);
    const afterMatch = name.slice(matchIndex + query.length);

    return (
      <Text variant="body">
        {beforeMatch}
        <Text weight="semiBold" style={{ color: colors.primary }}>
          {match}
        </Text>
        {afterMatch}
      </Text>
    );
  };

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.suggestionItem,
        { backgroundColor: pressed ? colors.backgroundSecondary : 'transparent' },
      ]}
    >
      {suggestion.categoryIcon && (
        <Text style={styles.suggestionIcon}>{suggestion.categoryIcon}</Text>
      )}
      <View style={styles.suggestionContent}>
        {renderHighlightedText()}
        {suggestion.useCount > 1 && (
          <Text variant="caption" color="muted">
            Used {suggestion.useCount} times
          </Text>
        )}
      </View>
    </Pressable>
  );
};

// =============================================================================
// COMPONENT
// =============================================================================

export const MerchantAutocomplete: React.FC<MerchantAutocompleteProps> = ({
  value,
  onChangeText,
  onSelect,
  suggestions,
  placeholder = 'Enter merchant name',
  label,
  maxSuggestions = 5,
  error,
  disabled = false,
  autoFocus = false,
  showRecentWhenEmpty = true,
}) => {
  const colors = useThemeColors();
  const inputRef = useRef<TextInput>(null);
  const [isFocused, setIsFocused] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const dropdownAnim = useRef(new Animated.Value(0)).current;

  // Filter and sort suggestions
  const filteredSuggestions = useMemo(() => {
    if (!value && showRecentWhenEmpty) {
      // Show recent merchants when empty
      return suggestions
        .sort((a, b) => new Date(b.lastUsed).getTime() - new Date(a.lastUsed).getTime())
        .slice(0, maxSuggestions);
    }

    if (!value) return [];

    // Filter and score merchants
    const scored = suggestions
      .map((s) => ({ ...s, score: calculateMatchScore(value, s) }))
      .filter((s) => s.score > 0)
      .sort((a, b) => b.score - a.score || b.useCount - a.useCount);

    return scored.slice(0, maxSuggestions);
  }, [value, suggestions, maxSuggestions, showRecentWhenEmpty]);

  // Show/hide suggestions dropdown
  useEffect(() => {
    const shouldShow = isFocused && filteredSuggestions.length > 0;
    setShowSuggestions(shouldShow);

    Animated.timing(dropdownAnim, {
      toValue: shouldShow ? 1 : 0,
      duration: 200,
      useNativeDriver: true,
    }).start();
  }, [isFocused, filteredSuggestions.length, dropdownAnim]);

  const handleFocus = useCallback(() => {
    setIsFocused(true);
  }, []);

  const handleBlur = useCallback(() => {
    // Delay to allow suggestion press to register
    setTimeout(() => {
      setIsFocused(false);
    }, 150);
  }, []);

  const handleSelect = useCallback(
    (suggestion: MerchantSuggestion) => {
      onChangeText(suggestion.name);
      onSelect(suggestion);
      Keyboard.dismiss();
      setIsFocused(false);
    },
    [onChangeText, onSelect]
  );

  const handleClear = useCallback(() => {
    onChangeText('');
    inputRef.current?.focus();
  }, [onChangeText]);

  const renderSuggestion: ListRenderItem<MerchantSuggestion> = useCallback(
    ({ item }) => (
      <SuggestionItem
        suggestion={item}
        onPress={() => handleSelect(item)}
        query={value}
      />
    ),
    [handleSelect, value]
  );

  return (
    <View style={styles.container}>
      {label && (
        <Text variant="bodySmall" weight="medium" color="muted" style={styles.label}>
          {label}
        </Text>
      )}

      {/* Input */}
      <View
        style={[
          styles.inputContainer,
          {
            backgroundColor: colors.backgroundSecondary,
            borderColor: error ? colors.error : isFocused ? colors.primary : colors.border,
          },
          disabled && styles.disabled,
        ]}
      >
        <Text style={styles.searchIcon}>🔍</Text>
        <TextInput
          ref={inputRef}
          value={value}
          onChangeText={onChangeText}
          onFocus={handleFocus}
          onBlur={handleBlur}
          placeholder={placeholder}
          placeholderTextColor={colors.textMuted}
          style={[styles.input, { color: colors.text }]}
          editable={!disabled}
          autoFocus={autoFocus}
          autoCapitalize="words"
          autoCorrect={false}
          returnKeyType="done"
        />
        {value.length > 0 && (
          <Pressable onPress={handleClear} style={styles.clearButton}>
            <Text style={{ color: colors.textMuted, fontSize: 16 }}>✕</Text>
          </Pressable>
        )}
      </View>

      {error && (
        <Text variant="caption" color="error" style={styles.error}>
          {error}
        </Text>
      )}

      {/* Suggestions Dropdown */}
      {showSuggestions && (
        <Animated.View
          style={[
            styles.dropdown,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
              opacity: dropdownAnim,
              transform: [
                {
                  translateY: dropdownAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [-10, 0],
                  }),
                },
              ],
            },
          ]}
        >
          {!value && showRecentWhenEmpty && (
            <View style={styles.dropdownHeader}>
              <Text variant="caption" color="muted" weight="medium">
                RECENT MERCHANTS
              </Text>
            </View>
          )}
          <FlatList
            data={filteredSuggestions}
            keyExtractor={(item) => item.normalizedName}
            renderItem={renderSuggestion}
            keyboardShouldPersistTaps="handled"
            style={styles.suggestionList}
          />
        </Animated.View>
      )}
    </View>
  );
};

// =============================================================================
// STYLES
// =============================================================================

const styles = StyleSheet.create({
  container: {
    marginVertical: spacing[2],
    zIndex: 100,
  },
  label: {
    marginBottom: spacing[1.5],
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: borderRadius.lg,
    paddingHorizontal: spacing[3],
  },
  searchIcon: {
    fontSize: 16,
    marginRight: spacing[2],
  },
  input: {
    flex: 1,
    paddingVertical: spacing[3],
    fontSize: fontSize.md,
  },
  clearButton: {
    padding: spacing[2],
    marginRight: -spacing[2],
  },
  disabled: {
    opacity: 0.5,
  },
  error: {
    marginTop: spacing[1],
    marginLeft: spacing[1],
  },
  // Dropdown
  dropdown: {
    position: 'absolute',
    top: '100%',
    left: 0,
    right: 0,
    marginTop: spacing[1],
    borderWidth: 1,
    borderRadius: borderRadius.lg,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
    maxHeight: 250,
  },
  dropdownHeader: {
    paddingHorizontal: spacing[3],
    paddingTop: spacing[3],
    paddingBottom: spacing[2],
  },
  suggestionList: {
    maxHeight: 220,
  },
  suggestionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing[3],
    paddingVertical: spacing[3],
  },
  suggestionIcon: {
    fontSize: 20,
    marginRight: spacing[3],
  },
  suggestionContent: {
    flex: 1,
  },
});

// =============================================================================
// DEFAULT EXPORT
// =============================================================================

export default MerchantAutocomplete;
