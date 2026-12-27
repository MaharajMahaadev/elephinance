/**
 * AddSubscriptionScreen
 * Screen for adding or editing a subscription
 */

import React, { useCallback, useState, useMemo } from 'react';
import { View, StyleSheet, ScrollView, Pressable, Modal } from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import {
  IconChevronDown,
  IconCheck,
  IconReceipt,
  IconRepeat,
} from '@tabler/icons-react-native';
import { useThemeColors } from '../../theme';
import { spacing, borderRadius } from '../../theme/tokens';
import { Text } from '../../components/ui/Text';
import { ScreenContainer } from '../../components/layout/ScreenContainer';
import { Header } from '../../components/layout/Header';
import {
  SubscriptionForm,
  PopularSubscriptions,
  type SubscriptionFormData,
  type PopularSubscription,
} from '../../components/subscription';
import { useSubscriptionStore } from '../../store/slices/subscriptions/useSubscriptionStore';
import { useAccountStore } from '../../store/slices/accounts/useAccountStore';
import { useSettingsStore } from '../../store/slices/settings/useSettingsStore';
import { useToast } from '../../components/feedback/ToastProvider';
import type { RootStackParamList } from '../../navigation/types';

// =============================================================================
// TYPES
// =============================================================================

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;
type RouteProps = RouteProp<RootStackParamList, 'AddSubscription'>;

type ViewMode = 'popular' | 'form';
type EntryType = 'expense' | 'subscription';

interface EntryTypeOption {
  value: EntryType;
  label: string;
  icon: React.ComponentType<{ size?: number; color?: string; strokeWidth?: number }>;
}

const ENTRY_TYPES: EntryTypeOption[] = [
  { value: 'expense', label: 'Expense', icon: IconReceipt },
  { value: 'subscription', label: 'Subscription', icon: IconRepeat },
];

// =============================================================================
// COMPONENT
// =============================================================================

export const AddSubscriptionScreen: React.FC = () => {
  const colors = useThemeColors();
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<RouteProps>();
  const toast = useToast();

  const editId = route.params?.editId;
  const isEditing = !!editId;

  // Stores
  const {
    addSubscription,
    updateSubscription,
    getSubscriptionById,
  } = useSubscriptionStore();

  const { getAllAccounts } = useAccountStore();
  const { getCurrencySymbol, currency } = useSettingsStore();

  const accounts = getAllAccounts();
  const currencySymbol = getCurrencySymbol();
  const existingSubscription = editId ? getSubscriptionById(editId) : undefined;

  // State
  const [viewMode, setViewMode] = useState<ViewMode>(isEditing ? 'form' : 'popular');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPopular, setSelectedPopular] = useState<PopularSubscription | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [showEntryTypeModal, setShowEntryTypeModal] = useState(false);

  // Current entry type (always subscription on this screen)
  const currentEntryType = ENTRY_TYPES[1]; // subscription

  // Handle entry type change
  const handleEntryTypeChange = useCallback((entryType: EntryType) => {
    if (entryType === 'expense') {
      navigation.replace('AddExpense', {});
    }
  }, [navigation]);

  // Initial form values
  const initialValues = useMemo(() => {
    if (existingSubscription) {
      return {
        name: existingSubscription.name,
        amount: existingSubscription.amount,
        cycle: existingSubscription.cycle,
        billingDay: existingSubscription.billingDay,
        categoryId: existingSubscription.categoryId,
        accountId: existingSubscription.accountId,
        reminderDays: existingSubscription.reminderDays,
        autoRenew: existingSubscription.autoRenew,
        notes: existingSubscription.notes ?? '',
        websiteUrl: existingSubscription.websiteUrl ?? '',
      };
    }

    if (selectedPopular) {
      return {
        name: selectedPopular.name,
        amount: selectedPopular.amount,
        cycle: selectedPopular.cycle,
        categoryId: selectedPopular.categoryId,
        websiteUrl: selectedPopular.websiteUrl ?? '',
      };
    }

    return undefined;
  }, [existingSubscription, selectedPopular]);

  // Handlers
  const handlePopularSelect = useCallback((subscription: PopularSubscription) => {
    setSelectedPopular(subscription);
    setViewMode('form');
  }, []);

  const handleCustomAdd = useCallback(() => {
    setSelectedPopular(null);
    setViewMode('form');
  }, []);

  const handleCancel = useCallback(() => {
    if (viewMode === 'form' && !isEditing) {
      setViewMode('popular');
      setSelectedPopular(null);
    } else {
      navigation.goBack();
    }
  }, [viewMode, isEditing, navigation]);

  const handleSubmit = useCallback(
    async (data: SubscriptionFormData) => {
      setIsLoading(true);

      try {
        if (isEditing && editId) {
          // Update existing subscription
          updateSubscription(editId, {
            name: data.name,
            amount: data.amount,
            cycle: data.cycle,
            billingDay: data.billingDay,
            categoryId: data.categoryId,
            accountId: data.accountId,
            reminderDays: data.reminderDays,
            autoRenew: data.autoRenew,
            notes: data.notes || null,
            websiteUrl: data.websiteUrl || null,
          });

          toast.success('Subscription updated');
        } else {
          // Add new subscription
          addSubscription({
            name: data.name,
            amount: data.amount,
            currency,
            cycle: data.cycle,
            billingDay: data.billingDay,
            categoryId: data.categoryId,
            accountId: data.accountId,
            reminderDays: data.reminderDays,
            autoRenew: data.autoRenew,
            notes: data.notes || null,
            websiteUrl: data.websiteUrl || null,
            logoUrl: selectedPopular?.logoUrl ?? null,
          });

          toast.success('Subscription added');
        }

        navigation.goBack();
      } catch (error) {
        toast.error('Failed to save subscription');
      } finally {
        setIsLoading(false);
      }
    },
    [isEditing, editId, updateSubscription, addSubscription, currency, selectedPopular, toast, navigation]
  );

  return (
    <ScreenContainer>
      <Header
        title={isEditing ? 'Edit Subscription' : 'Add Subscription'}
        onBack={handleCancel}
      />

      {/* Entry Type Selector */}
      {!isEditing && (
        <View style={styles.entryTypeSelectorContainer}>
          <Pressable
            style={[
              styles.entryTypeSelector,
              { backgroundColor: colors.backgroundSecondary, borderColor: colors.border },
            ]}
            onPress={() => setShowEntryTypeModal(true)}
          >
            <View style={styles.entryTypeSelectorContent}>
              <currentEntryType.icon size={20} color={colors.primary} strokeWidth={2} />
              <Text variant="body" weight="semiBold">
                {currentEntryType.label}
              </Text>
            </View>
            <IconChevronDown size={20} color={colors.textMuted} strokeWidth={1.5} />
          </Pressable>
        </View>
      )}

      {/* Entry Type Modal */}
      <Modal
        visible={showEntryTypeModal}
        animationType="slide"
        transparent
        onRequestClose={() => setShowEntryTypeModal(false)}
      >
        <Pressable
          style={styles.modalOverlay}
          onPress={() => setShowEntryTypeModal(false)}
        >
          <View style={[styles.modalContent, { backgroundColor: colors.card }]}>
            <View style={styles.modalHeader}>
              <Text variant="h4" weight="semiBold">
                What are you adding?
              </Text>
            </View>
            {ENTRY_TYPES.map((type) => {
              const isSelected = type.value === 'subscription';
              const Icon = type.icon;
              return (
                <Pressable
                  key={type.value}
                  style={[
                    styles.modalItem,
                    isSelected && { backgroundColor: colors.primaryMuted },
                  ]}
                  onPress={() => {
                    setShowEntryTypeModal(false);
                    if (type.value !== 'subscription') {
                      handleEntryTypeChange(type.value);
                    }
                  }}
                >
                  <Icon
                    size={24}
                    color={isSelected ? colors.primary : colors.textMuted}
                    strokeWidth={isSelected ? 2 : 1.5}
                  />
                  <Text
                    variant="body"
                    weight={isSelected ? 'semiBold' : 'regular'}
                    style={styles.modalItemText}
                  >
                    {type.label}
                  </Text>
                  {isSelected && (
                    <IconCheck size={20} color={colors.primary} strokeWidth={2} />
                  )}
                </Pressable>
              );
            })}
          </View>
        </Pressable>
      </Modal>

      {viewMode === 'popular' ? (
        <View style={styles.popularContainer}>
          {/* Popular Subscriptions */}
          <PopularSubscriptions
            onSelect={handlePopularSelect}
            searchQuery={searchQuery}
            showSearch
            onSearchChange={setSearchQuery}
            currencySymbol={currencySymbol}
          />

          {/* Custom Add Button */}
          <View style={styles.customAddContainer}>
            <Pressable
              onPress={handleCustomAdd}
              style={[
                styles.customAddButton,
                { backgroundColor: colors.backgroundSecondary, borderColor: colors.border },
              ]}
            >
              <Text style={styles.customAddIcon}>➕</Text>
              <View>
                <Text variant="body" weight="semiBold">
                  Add Custom Subscription
                </Text>
                <Text variant="caption" color="muted">
                  Enter details manually
                </Text>
              </View>
            </Pressable>
          </View>
        </View>
      ) : (
        <SubscriptionForm
          initialValues={initialValues}
          onSubmit={handleSubmit}
          onCancel={handleCancel}
          accounts={accounts}
          currencySymbol={currencySymbol}
          isLoading={isLoading}
          submitLabel={isEditing ? 'Save Changes' : 'Add Subscription'}
          mode={isEditing ? 'edit' : 'add'}
        />
      )}
    </ScreenContainer>
  );
};

// =============================================================================
// STYLES
// =============================================================================

const styles = StyleSheet.create({
  popularContainer: {
    flex: 1,
  },
  customAddContainer: {
    padding: spacing[4],
    paddingTop: spacing[2],
  },
  customAddButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing[4],
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    borderStyle: 'dashed',
    gap: spacing[3],
  },
  customAddIcon: {
    fontSize: 24,
  },
  entryTypeSelectorContainer: {
    paddingHorizontal: spacing[4],
    paddingTop: spacing[4],
  },
  entryTypeSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: spacing[3],
    borderRadius: borderRadius.lg,
    borderWidth: 1,
  },
  entryTypeSelectorContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[2.5],
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    borderTopLeftRadius: borderRadius['2xl'],
    borderTopRightRadius: borderRadius['2xl'],
    paddingBottom: spacing[8],
  },
  modalHeader: {
    padding: spacing[4],
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: 'rgba(0,0,0,0.1)',
  },
  modalItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing[4],
    gap: spacing[3],
  },
  modalItemText: {
    flex: 1,
  },
});

// =============================================================================
// DEFAULT EXPORT
// =============================================================================

export default AddSubscriptionScreen;
