/**
 * CategoryPicker Component
 * Horizontal scrollable category selector with chips
 */

import React, { useCallback, useRef, useEffect } from 'react';
import {
  View,
  ScrollView,
  Pressable,
  StyleSheet,
  Animated,
  ViewStyle,
} from 'react-native';
import { IconList } from '@tabler/icons-react-native';
import { useThemeColors } from '../../theme';
import { spacing, borderRadius } from '../../theme/tokens';
import { Text } from '../ui/Text';
import { CategoryIcon, CATEGORY_COLORS } from '../../utils/categoryIcons';

// =============================================================================
// TYPES
// =============================================================================

export interface Category {
  /** Category ID */
  id: string;
  /** Display name */
  name: string;
  /** Color (hex) */
  color?: string;
  /** Category type */
  type?: 'expense' | 'income' | 'both';
}

export interface CategoryPickerProps {
  /** Available categories */
  categories: Category[];
  /** Selected category ID */
  selectedId?: string | null;
  /** Selection callback */
  onSelect: (category: Category) => void;
  /** Filter by type */
  filterType?: 'expense' | 'income' | 'both';
  /** Show all option */
  showAll?: boolean;
  /** All option label */
  allLabel?: string;
  /** Compact mode (smaller chips) */
  compact?: boolean;
  /** Container style */
  style?: ViewStyle;
  /** Label above picker */
  label?: string;
  /** Show icons */
  showIcons?: boolean;
}

// =============================================================================
// DEFAULT CATEGORIES
// =============================================================================

export const DEFAULT_EXPENSE_CATEGORIES: Category[] = [
  { id: 'food', name: 'Food', color: CATEGORY_COLORS.food, type: 'expense' },
  { id: 'shopping', name: 'Shopping', color: CATEGORY_COLORS.shopping, type: 'expense' },
  { id: 'transport', name: 'Transport', color: CATEGORY_COLORS.transport, type: 'expense' },
  { id: 'bills', name: 'Bills', color: CATEGORY_COLORS.bills, type: 'expense' },
  { id: 'entertainment', name: 'Entertainment', color: CATEGORY_COLORS.entertainment, type: 'expense' },
  { id: 'health', name: 'Health', color: CATEGORY_COLORS.health, type: 'expense' },
  { id: 'travel', name: 'Travel', color: CATEGORY_COLORS.travel, type: 'expense' },
  { id: 'education', name: 'Education', color: CATEGORY_COLORS.education, type: 'expense' },
  { id: 'groceries', name: 'Groceries', color: CATEGORY_COLORS.groceries, type: 'expense' },
  { id: 'fuel', name: 'Fuel', color: CATEGORY_COLORS.fuel, type: 'expense' },
  { id: 'rent', name: 'Rent', color: CATEGORY_COLORS.rent, type: 'expense' },
  { id: 'other', name: 'Other', color: CATEGORY_COLORS.other, type: 'expense' },
];

export const DEFAULT_INCOME_CATEGORIES: Category[] = [
  { id: 'salary', name: 'Salary', color: CATEGORY_COLORS.salary, type: 'income' },
  { id: 'freelance', name: 'Freelance', color: CATEGORY_COLORS.freelance, type: 'income' },
  { id: 'investments', name: 'Investment', color: CATEGORY_COLORS.investments, type: 'income' },
  { id: 'gifts', name: 'Gift', color: CATEGORY_COLORS.gifts, type: 'income' },
  { id: 'other', name: 'Other', color: CATEGORY_COLORS.other, type: 'income' },
];

// =============================================================================
// CATEGORY CHIP
// =============================================================================

interface CategoryChipProps {
  category: Category;
  selected: boolean;
  onPress: () => void;
  compact?: boolean;
  showIcon?: boolean;
}

const CategoryChip: React.FC<CategoryChipProps> = ({
  category,
  selected,
  onPress,
  compact = false,
  showIcon = true,
}) => {
  const colors = useThemeColors();
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const handlePressIn = useCallback(() => {
    Animated.spring(scaleAnim, {
      toValue: 0.95,
      useNativeDriver: true,
      friction: 8,
    }).start();
  }, [scaleAnim]);

  const handlePressOut = useCallback(() => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      useNativeDriver: true,
      friction: 8,
    }).start();
  }, [scaleAnim]);

  const backgroundColor = selected
    ? category.color || colors.primary
    : colors.backgroundSecondary;

  const textColor = selected ? '#FFFFFF' : colors.text;
  const iconColor = selected ? '#FFFFFF' : category.color || colors.textMuted;
  const isAllCategory = category.id === '';

  return (
    <Pressable
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
    >
      <Animated.View
        style={[
          styles.chip,
          compact && styles.chipCompact,
          {
            backgroundColor,
            transform: [{ scale: scaleAnim }],
          },
        ]}
      >
        {showIcon && (
          isAllCategory ? (
            <IconList size={compact ? 14 : 16} color={iconColor} strokeWidth={1.5} />
          ) : (
            <CategoryIcon
              categoryId={category.id}
              size={compact ? 14 : 16}
              color={iconColor}
              strokeWidth={1.5}
            />
          )
        )}
        <Text
          variant={compact ? 'caption' : 'bodySmall'}
          weight={selected ? 'semiBold' : 'medium'}
          style={{ color: textColor }}
          numberOfLines={1}
        >
          {category.name}
        </Text>
      </Animated.View>
    </Pressable>
  );
};

// =============================================================================
// COMPONENT
// =============================================================================

export const CategoryPicker: React.FC<CategoryPickerProps> = ({
  categories,
  selectedId,
  onSelect,
  filterType,
  showAll = false,
  allLabel = 'All',
  compact = false,
  style,
  label,
  showIcons = true,
}) => {
  const colors = useThemeColors();
  const scrollViewRef = useRef<ScrollView>(null);

  // Filter categories by type
  const filteredCategories = filterType
    ? categories.filter((cat) => cat.type === filterType || cat.type === 'both')
    : categories;

  // Scroll to selected category
  useEffect(() => {
    if (selectedId && scrollViewRef.current) {
      const selectedIndex = filteredCategories.findIndex((cat) => cat.id === selectedId);
      if (selectedIndex > 2) {
        // Approximate scroll position
        const chipWidth = compact ? 90 : 110;
        scrollViewRef.current.scrollTo({
          x: (selectedIndex - 1) * chipWidth,
          animated: true,
        });
      }
    }
  }, [selectedId, filteredCategories, compact]);

  const handleAllPress = useCallback(() => {
    onSelect({ id: '', name: allLabel, type: 'both' });
  }, [onSelect, allLabel]);

  return (
    <View style={[styles.container, style]}>
      {label && (
        <Text
          variant="bodySmall"
          weight="medium"
          color="muted"
          style={styles.label}
        >
          {label}
        </Text>
      )}

      <ScrollView
        ref={scrollViewRef}
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* All option */}
        {showAll && (
          <CategoryChip
            category={{ id: '', name: allLabel }}
            selected={!selectedId || selectedId === ''}
            onPress={handleAllPress}
            compact={compact}
            showIcon={showIcons}
          />
        )}

        {/* Category chips */}
        {filteredCategories.map((category) => (
          <CategoryChip
            key={category.id}
            category={category}
            selected={selectedId === category.id}
            onPress={() => onSelect(category)}
            compact={compact}
            showIcon={showIcons}
          />
        ))}
      </ScrollView>
    </View>
  );
};

// =============================================================================
// GRID VARIANT
// =============================================================================

export interface CategoryGridProps {
  categories: Category[];
  selectedId?: string | null;
  onSelect: (category: Category) => void;
  columns?: number;
  style?: ViewStyle;
  label?: string;
}

export const CategoryGrid: React.FC<CategoryGridProps> = ({
  categories,
  selectedId,
  onSelect,
  columns = 4,
  style,
  label,
}) => {
  const colors = useThemeColors();

  return (
    <View style={[styles.gridContainer, style]}>
      {label && (
        <Text
          variant="bodySmall"
          weight="medium"
          color="muted"
          style={styles.label}
        >
          {label}
        </Text>
      )}

      <View style={styles.grid}>
        {categories.map((category) => {
          const selected = selectedId === category.id;
          const iconColor = selected ? '#FFFFFF' : category.color || colors.textMuted;

          return (
            <Pressable
              key={category.id}
              onPress={() => onSelect(category)}
              style={({ pressed }) => [
                styles.gridItem,
                { width: `${100 / columns}%` },
                pressed && { opacity: 0.7 },
              ]}
            >
              <View
                style={[
                  styles.gridIcon,
                  {
                    backgroundColor: selected
                      ? category.color || colors.primary
                      : colors.backgroundSecondary,
                  },
                ]}
              >
                <CategoryIcon
                  categoryId={category.id}
                  size={24}
                  color={iconColor}
                  strokeWidth={1.5}
                />
              </View>
              <Text
                variant="caption"
                weight={selected ? 'semiBold' : 'regular'}
                color={selected ? 'primary' : 'secondary'}
                align="center"
                numberOfLines={1}
                style={styles.gridLabel}
              >
                {category.name}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
};

// =============================================================================
// STYLES
// =============================================================================

const styles = StyleSheet.create({
  container: {
    marginVertical: spacing[2],
  },
  label: {
    marginBottom: spacing[2],
    marginLeft: spacing[1],
  },
  scrollContent: {
    paddingHorizontal: spacing[1],
    gap: spacing[2],
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing[3],
    paddingVertical: spacing[2],
    borderRadius: borderRadius.full,
    gap: spacing[1.5],
  },
  chipCompact: {
    paddingHorizontal: spacing[2.5],
    paddingVertical: spacing[1.5],
  },
  // Grid styles
  gridContainer: {
    marginVertical: spacing[2],
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  gridItem: {
    alignItems: 'center',
    paddingVertical: spacing[3],
  },
  gridIcon: {
    width: 48,
    height: 48,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing[1.5],
  },
  gridLabel: {
    maxWidth: 70,
  },
});

// =============================================================================
// DEFAULT EXPORT
// =============================================================================

export default CategoryPicker;
