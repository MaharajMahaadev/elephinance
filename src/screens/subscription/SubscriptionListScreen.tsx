/**
 * SubscriptionListScreen
 * Main subscription management screen with list and totals
 */

import React, { useCallback, useMemo, useState } from 'react';
import { View, StyleSheet, Pressable } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { IconPlus } from '@tabler/icons-react-native';
import { useThemeColors } from '../../theme';
import { spacing, borderRadius } from '../../theme/tokens';
import { Text } from '../../components/ui/Text';
import { ScreenContainer } from '../../components/layout/ScreenContainer';
import { Header } from '../../components/layout/Header';
import {
  SubscriptionList,
  SubscriptionTotalCard,
  RenewalAlert,
} from '../../components/subscription';
import { useSubscriptionStore } from '../../store/slices/subscriptions/useSubscriptionStore';
import { useAccountStore } from '../../store/slices/accounts/useAccountStore';
import { useSettingsStore } from '../../store/slices/settings/useSettingsStore';
import { useToast } from '../../components/feedback/ToastProvider';
import type { RootStackParamList } from '../../navigation/types';
import type { Subscription, SubscriptionStatus } from '../../types';

// =============================================================================
// TYPES
// =============================================================================

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

type FilterTab = 'all' | 'active' | 'paused' | 'expiring';

// =============================================================================
// FILTER TABS
// =============================================================================

interface FilterTabsProps {
  activeTab: FilterTab;
  onTabChange: (tab: FilterTab) => void;
  counts: {
    all: number;
    active: number;
    paused: number;
    expiring: number;
  };
}

const FilterTabs: React.FC<FilterTabsProps> = ({ activeTab, onTabChange, counts }) => {
  const colors = useThemeColors();

  const tabs: { key: FilterTab; label: string }[] = [
    { key: 'all', label: 'All' },
    { key: 'active', label: 'Active' },
    { key: 'paused', label: 'Paused' },
    { key: 'expiring', label: 'Expiring' },
  ];

  return (
    <View style={styles.tabContainer}>
      {tabs.map((tab) => {
        const isActive = activeTab === tab.key;
        const count = counts[tab.key];

        return (
          <Pressable
            key={tab.key}
            onPress={() => onTabChange(tab.key)}
            style={[
              styles.tab,
              {
                backgroundColor: isActive ? colors.primary : colors.backgroundSecondary,
              },
            ]}
          >
            <Text
              variant="bodySmall"
              weight={isActive ? 'semiBold' : 'medium'}
              style={{ color: isActive ? '#FFFFFF' : colors.text }}
            >
              {tab.label}
            </Text>
            {count > 0 && (
              <View
                style={[
                  styles.tabBadge,
                  {
                    backgroundColor: isActive ? 'rgba(255,255,255,0.2)' : colors.border,
                  },
                ]}
              >
                <Text
                  variant="caption"
                  weight="semiBold"
                  style={{ color: isActive ? '#FFFFFF' : colors.textMuted }}
                >
                  {count}
                </Text>
              </View>
            )}
          </Pressable>
        );
      })}
    </View>
  );
};

// =============================================================================
// COMPONENT
// =============================================================================

export const SubscriptionListScreen: React.FC = () => {
  const colors = useThemeColors();
  const navigation = useNavigation<NavigationProp>();
  const toast = useToast();

  // Stores
  const {
    getAllSubscriptions,
    getActiveSubscriptions,
    getSubscriptionsByStatus,
    getUpcomingRenewals,
    getMonthlyTotal,
    getYearlyTotal,
    pauseSubscription,
    resumeSubscription,
    cancelSubscription,
  } = useSubscriptionStore();

  const { getCurrencySymbol } = useSettingsStore();

  // State
  const [activeTab, setActiveTab] = useState<FilterTab>('all');
  const [refreshing, setRefreshing] = useState(false);

  // Get data
  const allSubscriptions = getAllSubscriptions();
  const activeSubscriptions = getActiveSubscriptions();
  const pausedSubscriptions = getSubscriptionsByStatus('paused');
  const upcomingRenewals = getUpcomingRenewals(7);
  const monthlyTotal = getMonthlyTotal();
  const yearlyTotal = getYearlyTotal();
  const currencySymbol = getCurrencySymbol();

  // Filter counts
  const counts = useMemo(
    () => ({
      all: allSubscriptions.length,
      active: activeSubscriptions.length,
      paused: pausedSubscriptions.length,
      expiring: upcomingRenewals.length,
    }),
    [allSubscriptions.length, activeSubscriptions.length, pausedSubscriptions.length, upcomingRenewals.length]
  );

  // Filter subscriptions based on active tab
  const filteredSubscriptions = useMemo(() => {
    switch (activeTab) {
      case 'active':
        return activeSubscriptions;
      case 'paused':
        return pausedSubscriptions;
      case 'expiring':
        // Get subscriptions with upcoming renewals
        const renewalIds = new Set(upcomingRenewals.map((r) => r.subscriptionId));
        return allSubscriptions.filter((s) => renewalIds.has(s.id));
      default:
        return allSubscriptions;
    }
  }, [activeTab, allSubscriptions, activeSubscriptions, pausedSubscriptions, upcomingRenewals]);

  // Category names map
  const categoryNames = useMemo(() => {
    const map = new Map<string, string>();
    map.set('entertainment', 'Entertainment');
    map.set('utilities', 'Utilities');
    map.set('food', 'Food & Delivery');
    map.set('health', 'Health & Fitness');
    map.set('education', 'Education');
    map.set('software', 'Software');
    map.set('news', 'News & Reading');
    map.set('other', 'Other');
    return map;
  }, []);

  // Handlers
  const handleAddSubscription = useCallback(() => {
    navigation.navigate('AddSubscription', {});
  }, [navigation]);

  const handleSubscriptionPress = useCallback(
    (subscription: Subscription) => {
      navigation.navigate('SubscriptionDetail', { subscriptionId: subscription.id });
    },
    [navigation]
  );

  const handlePauseSubscription = useCallback(
    (subscription: Subscription) => {
      pauseSubscription(subscription.id);
      toast.success(`${subscription.name} paused`);
    },
    [pauseSubscription, toast]
  );

  const handleResumeSubscription = useCallback(
    (subscription: Subscription) => {
      resumeSubscription(subscription.id);
      toast.success(`${subscription.name} resumed`);
    },
    [resumeSubscription, toast]
  );

  const handleCancelSubscription = useCallback(
    (subscription: Subscription) => {
      cancelSubscription(subscription.id);
      toast.info(`${subscription.name} cancelled`);
    },
    [cancelSubscription, toast]
  );

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    // Simulate refresh delay
    await new Promise((resolve) => setTimeout(resolve, 500));
    setRefreshing(false);
  }, []);

  const handleRenewalAlertPress = useCallback(() => {
    setActiveTab('expiring');
  }, []);

  return (
    <ScreenContainer>
      <Header
        title="Subscriptions"
        showMenu
        rightActions={[
          {
            icon: IconPlus,
            onPress: handleAddSubscription,
            accessibilityLabel: 'Add subscription',
          },
        ]}
      />

      <View style={styles.content}>
        {/* Total Card */}
        <SubscriptionTotalCard
          monthlyTotal={monthlyTotal}
          yearlyTotal={yearlyTotal}
          activeCount={activeSubscriptions.length}
          currencySymbol={currencySymbol}
        />

        {/* Renewal Alert */}
        {upcomingRenewals.length > 0 && (
          <RenewalAlert
            renewals={upcomingRenewals}
            currencySymbol={currencySymbol}
            onPress={handleRenewalAlertPress}
          />
        )}

        {/* Filter Tabs */}
        <FilterTabs
          activeTab={activeTab}
          onTabChange={setActiveTab}
          counts={counts}
        />

        {/* Subscription List */}
        <SubscriptionList
          subscriptions={filteredSubscriptions}
          currencySymbol={currencySymbol}
          categories={categoryNames}
          groupBy={activeTab === 'all' ? 'renewal' : 'none'}
          onSubscriptionPress={handleSubscriptionPress}
          onPauseSubscription={handlePauseSubscription}
          onResumeSubscription={handleResumeSubscription}
          onCancelSubscription={handleCancelSubscription}
          refreshing={refreshing}
          onRefresh={handleRefresh}
          emptyTitle={
            activeTab === 'all'
              ? 'No subscriptions yet'
              : activeTab === 'active'
              ? 'No active subscriptions'
              : activeTab === 'paused'
              ? 'No paused subscriptions'
              : 'No upcoming renewals'
          }
          emptyDescription={
            activeTab === 'all'
              ? 'Start tracking your subscriptions to manage recurring expenses.'
              : activeTab === 'expiring'
              ? 'No subscriptions are renewing in the next 7 days.'
              : undefined
          }
          emptyAction={
            activeTab === 'all'
              ? {
                  label: 'Add Subscription',
                  onPress: handleAddSubscription,
                }
              : undefined
          }
        />
      </View>
    </ScreenContainer>
  );
};

// =============================================================================
// STYLES
// =============================================================================

const styles = StyleSheet.create({
  content: {
    flex: 1,
  },
  tabContainer: {
    flexDirection: 'row',
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[2],
    gap: spacing[2],
  },
  tab: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing[3],
    paddingVertical: spacing[2],
    borderRadius: borderRadius.full,
    gap: spacing[1.5],
  },
  tabBadge: {
    minWidth: 20,
    height: 20,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 6,
  },
});

// =============================================================================
// DEFAULT EXPORT
// =============================================================================

export default SubscriptionListScreen;
