/**
 * ExpenseSearchScreen
 * Screen for searching expenses
 */

import React, { useState, useCallback, useMemo, useRef, useEffect } from 'react';
import {
  View,
  TextInput,
  StyleSheet,
  Keyboard,
  Pressable,
} from 'react-native';
import {
  IconBulb,
  IconTag,
  IconNotes,
} from '@tabler/icons-react-native';
import { useThemeColors } from '../../theme';
import { spacing, borderRadius, fontSize } from '../../theme/tokens';
import { ScreenContainer } from '../../components/layout/ScreenContainer';
import { Text } from '../../components/ui/Text';
import { ExpenseList } from '../../components/expense/ExpenseList';
import { DEFAULT_EXPENSE_CATEGORIES } from '../../components/expense/CategoryPicker';
import { useExpenseStore } from '../../store/slices/expenses/useExpenseStore';
import { useSettingsStore } from '../../store/slices/settings/useSettingsStore';
import type { Expense } from '../../types';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../../navigation/types';

// =============================================================================
// TYPES
// =============================================================================

type Props = NativeStackScreenProps<RootStackParamList, 'ExpenseSearch'>;

// =============================================================================
// HELPERS
// =============================================================================

/**
 * Search expenses by query
 */
function searchExpenses(expenses: Expense[], query: string): Expense[] {
  if (!query.trim()) return [];

  const normalizedQuery = query.toLowerCase().trim();
  const terms = normalizedQuery.split(/\s+/);

  return expenses.filter((expense) => {
    const searchableText = [
      expense.merchant,
      expense.category,
      expense.notes || '',
      ...(expense.tags || []),
    ]
      .join(' ')
      .toLowerCase();

    // All terms must match
    return terms.every((term) => searchableText.includes(term));
  }).sort((a, b) => {
    // Sort by date (newest first)
    return new Date(b.date).getTime() - new Date(a.date).getTime();
  });
}

// =============================================================================
// COMPONENT
// =============================================================================

export const ExpenseSearchScreen: React.FC<Props> = ({ navigation }) => {
  const colors = useThemeColors();
  const inputRef = useRef<TextInput>(null);

  // Store hooks
  const { expenses } = useExpenseStore();
  const { currencySymbol } = useSettingsStore();

  // State
  const [query, setQuery] = useState('');
  const [recentSearches, setRecentSearches] = useState<string[]>([]);

  // Focus input on mount
  useEffect(() => {
    const timer = setTimeout(() => {
      inputRef.current?.focus();
    }, 100);
    return () => clearTimeout(timer);
  }, []);

  // Build category map for icons
  const categoryMap = useMemo(() => {
    const map = new Map<string, { icon: string; name: string }>();
    DEFAULT_EXPENSE_CATEGORIES.forEach((cat) => {
      map.set(cat.id, { icon: cat.icon, name: cat.name });
    });
    return map;
  }, []);

  // Search results
  const searchResults = useMemo(
    () => searchExpenses(expenses, query),
    [expenses, query]
  );

  // Handle search
  const handleSearch = useCallback((text: string) => {
    setQuery(text);
  }, []);

  // Handle clear
  const handleClear = useCallback(() => {
    setQuery('');
    inputRef.current?.focus();
  }, []);

  // Handle cancel
  const handleCancel = useCallback(() => {
    Keyboard.dismiss();
    navigation.goBack();
  }, [navigation]);

  // Handle expense press
  const handleExpensePress = useCallback(
    (expense: Expense) => {
      // Add to recent searches
      if (query.trim() && !recentSearches.includes(query.trim())) {
        setRecentSearches((prev) => [query.trim(), ...prev.slice(0, 4)]);
      }
      navigation.navigate('ExpenseDetail', { expenseId: expense.id });
    },
    [navigation, query, recentSearches]
  );

  // Handle recent search tap
  const handleRecentSearchTap = useCallback((searchTerm: string) => {
    setQuery(searchTerm);
  }, []);

  return (
    <ScreenContainer>
      {/* Search Header */}
      <View style={[styles.header, { backgroundColor: colors.surface }]}>
        <View
          style={[
            styles.searchContainer,
            { backgroundColor: colors.backgroundSecondary, borderColor: colors.border },
          ]}
        >
          <Text style={styles.searchIcon}>🔍</Text>
          <TextInput
            ref={inputRef}
            value={query}
            onChangeText={handleSearch}
            placeholder="Search expenses..."
            placeholderTextColor={colors.textMuted}
            style={[styles.searchInput, { color: colors.text }]}
            autoCapitalize="none"
            autoCorrect={false}
            returnKeyType="search"
          />
          {query.length > 0 && (
            <Pressable onPress={handleClear} style={styles.clearButton}>
              <Text style={{ color: colors.textMuted, fontSize: 16 }}>✕</Text>
            </Pressable>
          )}
        </View>

        <Pressable onPress={handleCancel} style={styles.cancelButton}>
          <Text variant="body" style={{ color: colors.primary }}>
            Cancel
          </Text>
        </Pressable>
      </View>

      {/* Content */}
      {query.trim() ? (
        // Search Results
        <View style={styles.resultsContainer}>
          <View style={styles.resultsHeader}>
            <Text variant="bodySmall" color="muted">
              {searchResults.length} result{searchResults.length !== 1 ? 's' : ''} for "{query}"
            </Text>
          </View>

          <ExpenseList
            expenses={searchResults}
            currencySymbol={currencySymbol}
            categories={categoryMap}
            onExpensePress={handleExpensePress}
            enableSwipe={false}
            showSectionTotals={false}
            emptyTitle="No results found"
            emptyDescription={`No expenses match "${query}"`}
          />
        </View>
      ) : (
        // Recent Searches & Suggestions
        <View style={styles.suggestionsContainer}>
          {recentSearches.length > 0 && (
            <View style={styles.recentSection}>
              <View style={styles.sectionHeader}>
                <Text variant="bodySmall" weight="semiBold" color="muted">
                  RECENT SEARCHES
                </Text>
                <Pressable onPress={() => setRecentSearches([])}>
                  <Text variant="caption" style={{ color: colors.primary }}>
                    Clear
                  </Text>
                </Pressable>
              </View>

              {recentSearches.map((term, index) => (
                <Pressable
                  key={`${term}-${index}`}
                  onPress={() => handleRecentSearchTap(term)}
                  style={({ pressed }) => [
                    styles.recentItem,
                    { backgroundColor: pressed ? colors.backgroundSecondary : 'transparent' },
                  ]}
                >
                  <Text style={styles.recentIcon}>🕐</Text>
                  <Text variant="body">{term}</Text>
                </Pressable>
              ))}
            </View>
          )}

          {/* Search Tips */}
          <View style={styles.tipsSection}>
            <Text variant="bodySmall" weight="semiBold" color="muted" style={styles.sectionHeader}>
              SEARCH TIPS
            </Text>

            <View style={styles.tipItem}>
              <View style={styles.tipIconContainer}>
                <IconBulb size={20} color={colors.primary} strokeWidth={1.5} />
              </View>
              <View style={styles.tipContent}>
                <Text variant="body">Search by merchant</Text>
                <Text variant="caption" color="muted">
                  e.g., "Swiggy", "Amazon"
                </Text>
              </View>
            </View>

            <View style={styles.tipItem}>
              <View style={styles.tipIconContainer}>
                <IconTag size={20} color={colors.primary} strokeWidth={1.5} />
              </View>
              <View style={styles.tipContent}>
                <Text variant="body">Search by category</Text>
                <Text variant="caption" color="muted">
                  e.g., "food", "transport"
                </Text>
              </View>
            </View>

            <View style={styles.tipItem}>
              <View style={styles.tipIconContainer}>
                <IconNotes size={20} color={colors.primary} strokeWidth={1.5} />
              </View>
              <View style={styles.tipContent}>
                <Text variant="body">Search in notes</Text>
                <Text variant="caption" color="muted">
                  e.g., "lunch", "office"
                </Text>
              </View>
            </View>
          </View>
        </View>
      )}
    </ScreenContainer>
  );
};

// =============================================================================
// STYLES
// =============================================================================

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[3],
    gap: spacing[3],
  },
  searchContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    paddingHorizontal: spacing[3],
  },
  searchIcon: {
    fontSize: 16,
    marginRight: spacing[2],
  },
  searchInput: {
    flex: 1,
    paddingVertical: spacing[2.5],
    fontSize: fontSize.md,
  },
  clearButton: {
    padding: spacing[1.5],
    marginRight: -spacing[1],
  },
  cancelButton: {
    paddingVertical: spacing[2],
  },
  // Results
  resultsContainer: {
    flex: 1,
  },
  resultsHeader: {
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[2],
  },
  // Suggestions
  suggestionsContainer: {
    flex: 1,
    paddingTop: spacing[2],
  },
  recentSection: {
    marginBottom: spacing[6],
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[2],
  },
  recentItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[3],
    gap: spacing[3],
  },
  recentIcon: {
    fontSize: 16,
  },
  // Tips
  tipsSection: {
    paddingHorizontal: spacing[4],
  },
  tipItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingVertical: spacing[3],
    gap: spacing[3],
  },
  tipIconContainer: {
    marginTop: 2,
  },
  tipContent: {
    flex: 1,
  },
});

// =============================================================================
// DEFAULT EXPORT
// =============================================================================

export default ExpenseSearchScreen;
