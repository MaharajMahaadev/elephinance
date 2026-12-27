/**
 * CategoryManagementScreen
 * Manage expense and income categories
 */

import React, { useCallback, useState, useMemo } from 'react';
import {
  View,
  ScrollView,
  Pressable,
  StyleSheet,
  Alert,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import {
  IconPencil,
  IconTrash,
  IconInfoCircle,
} from '@tabler/icons-react-native';
import { useThemeColors } from '../../theme';
import { CategoryIcon } from '../../utils/categoryIcons';
import { spacing, borderRadius } from '../../theme/tokens';
import { Text } from '../../components/ui/Text';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { ScreenContainer } from '../../components/layout/ScreenContainer';
import { Header } from '../../components/layout/Header';
import { useToast } from '../../components/feedback/ToastProvider';
import type { SettingsStackParamList } from '../../navigation/types';

// =============================================================================
// TYPES
// =============================================================================

type NavigationProp = NativeStackNavigationProp<SettingsStackParamList>;

interface Category {
  id: string;
  name: string;
  color: string;
  type: 'expense' | 'income';
  isDefault?: boolean;
}

interface CategoryRowProps {
  category: Category;
  onEdit: () => void;
  onDelete: () => void;
}

// =============================================================================
// DEFAULT CATEGORIES
// =============================================================================

const DEFAULT_EXPENSE_CATEGORIES: Category[] = [
  { id: 'food', name: 'Food & Dining', color: '#E67E22', type: 'expense', isDefault: true },
  { id: 'shopping', name: 'Shopping', color: '#9B59B6', type: 'expense', isDefault: true },
  { id: 'transport', name: 'Transport', color: '#3498DB', type: 'expense', isDefault: true },
  { id: 'bills', name: 'Bills & Utilities', color: '#E74C3C', type: 'expense', isDefault: true },
  { id: 'entertainment', name: 'Entertainment', color: '#1ABC9C', type: 'expense', isDefault: true },
  { id: 'health', name: 'Health', color: '#27AE60', type: 'expense', isDefault: true },
  { id: 'travel', name: 'Travel', color: '#2980B9', type: 'expense', isDefault: true },
  { id: 'education', name: 'Education', color: '#8E44AD', type: 'expense', isDefault: true },
  { id: 'personal', name: 'Personal Care', color: '#F39C12', type: 'expense', isDefault: true },
  { id: 'other', name: 'Other', color: '#95A5A6', type: 'expense', isDefault: true },
];

const DEFAULT_INCOME_CATEGORIES: Category[] = [
  { id: 'salary', name: 'Salary', color: '#27AE60', type: 'income', isDefault: true },
  { id: 'freelance', name: 'Freelance', color: '#3498DB', type: 'income', isDefault: true },
  { id: 'investments', name: 'Investments', color: '#9B59B6', type: 'income', isDefault: true },
  { id: 'gifts', name: 'Gifts', color: '#E74C3C', type: 'income', isDefault: true },
  { id: 'refunds', name: 'Refunds', color: '#1ABC9C', type: 'income', isDefault: true },
  { id: 'other_income', name: 'Other', color: '#95A5A6', type: 'income', isDefault: true },
];

// =============================================================================
// CATEGORY ROW
// =============================================================================

const CategoryRow: React.FC<CategoryRowProps> = ({ category, onEdit, onDelete }) => {
  const colors = useThemeColors();

  return (
    <View style={styles.categoryRow}>
      <Pressable
        onPress={onEdit}
        style={styles.categoryContent}
      >
        <View style={[styles.categoryIconContainer, { backgroundColor: category.color + '20' }]}>
          <CategoryIcon category={category.id} size={20} color={category.color} />
        </View>
        <View style={styles.categoryInfo}>
          <Text variant="body" weight="medium">
            {category.name}
          </Text>
          {category.isDefault && (
            <Text variant="caption" color="muted">
              Default
            </Text>
          )}
        </View>
      </Pressable>
      <View style={styles.categoryActions}>
        <Pressable onPress={onEdit} style={styles.actionButton}>
          <IconPencil size={18} color={colors.primary} strokeWidth={1.5} />
        </Pressable>
        {!category.isDefault && (
          <Pressable onPress={onDelete} style={styles.actionButton}>
            <IconTrash size={18} color={colors.error} strokeWidth={1.5} />
          </Pressable>
        )}
      </View>
    </View>
  );
};

// =============================================================================
// COMPONENT
// =============================================================================

export const CategoryManagementScreen: React.FC = () => {
  const colors = useThemeColors();
  const navigation = useNavigation<NavigationProp>();
  const toast = useToast();

  // State (would typically come from a store)
  const [expenseCategories, setExpenseCategories] = useState<Category[]>(DEFAULT_EXPENSE_CATEGORIES);
  const [incomeCategories, setIncomeCategories] = useState<Category[]>(DEFAULT_INCOME_CATEGORIES);

  // Handlers
  const handleAddCategory = useCallback((type: 'expense' | 'income') => {
    navigation.navigate('CategoryEditor', {});
    // Would navigate to category editor
    toast.info('Category editor coming soon');
  }, [navigation, toast]);

  const handleEditCategory = useCallback((category: Category) => {
    navigation.navigate('CategoryEditor', { categoryId: category.id });
    toast.info('Category editor coming soon');
  }, [navigation, toast]);

  const handleDeleteCategory = useCallback((category: Category) => {
    Alert.alert(
      'Delete Category',
      `Are you sure you want to delete "${category.name}"? Expenses in this category will be moved to "Other".`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            if (category.type === 'expense') {
              setExpenseCategories((prev) => prev.filter((c) => c.id !== category.id));
            } else {
              setIncomeCategories((prev) => prev.filter((c) => c.id !== category.id));
            }
            toast.success('Category deleted');
          },
        },
      ]
    );
  }, [toast]);

  return (
    <ScreenContainer>
      <Header
        title="Categories"
        onBack={() => navigation.goBack()}
      />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Expense Categories */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text variant="caption" weight="semiBold" color="muted">
              EXPENSE CATEGORIES
            </Text>
            <Pressable onPress={() => handleAddCategory('expense')}>
              <Text style={{ color: colors.primary, fontWeight: '600' }}>+ Add</Text>
            </Pressable>
          </View>
          <Card style={styles.card}>
            {expenseCategories.map((category, index) => (
              <React.Fragment key={category.id}>
                <CategoryRow
                  category={category}
                  onEdit={() => handleEditCategory(category)}
                  onDelete={() => handleDeleteCategory(category)}
                />
                {index < expenseCategories.length - 1 && (
                  <View style={[styles.divider, { backgroundColor: colors.border }]} />
                )}
              </React.Fragment>
            ))}
          </Card>
        </View>

        {/* Income Categories */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text variant="caption" weight="semiBold" color="muted">
              INCOME CATEGORIES
            </Text>
            <Pressable onPress={() => handleAddCategory('income')}>
              <Text style={{ color: colors.primary, fontWeight: '600' }}>+ Add</Text>
            </Pressable>
          </View>
          <Card style={styles.card}>
            {incomeCategories.map((category, index) => (
              <React.Fragment key={category.id}>
                <CategoryRow
                  category={category}
                  onEdit={() => handleEditCategory(category)}
                  onDelete={() => handleDeleteCategory(category)}
                />
                {index < incomeCategories.length - 1 && (
                  <View style={[styles.divider, { backgroundColor: colors.border }]} />
                )}
              </React.Fragment>
            ))}
          </Card>
        </View>

        {/* Info */}
        <Card style={[styles.infoCard, { backgroundColor: colors.backgroundSecondary }]}>
          <View style={styles.infoRow}>
            <IconInfoCircle size={16} color={colors.textMuted} strokeWidth={1.5} />
            <Text variant="caption" color="muted" style={styles.infoText}>
              Default categories cannot be deleted, but you can customize their names and icons.
            </Text>
          </View>
        </Card>

        {/* Bottom spacing */}
        <View style={{ height: spacing[8] }} />
      </ScrollView>
    </ScreenContainer>
  );
};

// =============================================================================
// STYLES
// =============================================================================

const styles = StyleSheet.create({
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: spacing[4],
    paddingTop: spacing[4],
  },
  section: {
    marginBottom: spacing[4],
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing[1],
    marginBottom: spacing[2],
  },
  card: {
    padding: 0,
    overflow: 'hidden',
  },
  categoryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing[3],
    paddingHorizontal: spacing[4],
  },
  categoryContent: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  categoryIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing[3],
  },
  categoryInfo: {
    flex: 1,
  },
  categoryActions: {
    flexDirection: 'row',
    gap: spacing[2],
  },
  actionButton: {
    padding: spacing[2],
  },
  divider: {
    height: 1,
    marginLeft: spacing[4] + 40 + spacing[3],
  },
  infoCard: {
    padding: spacing[4],
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  infoText: {
    flex: 1,
    marginLeft: spacing[2],
  },
});

// =============================================================================
// DEFAULT EXPORT
// =============================================================================

export default CategoryManagementScreen;
