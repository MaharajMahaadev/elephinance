/**
 * SubscriptionList Component
 * Grouped list of subscriptions by status or renewal date
 */

import React, { useCallback, useMemo } from 'react';
import {
  View,
  SectionList,
  StyleSheet,
  RefreshControl,
  SectionListData,
  SectionListRenderItem,
} from 'react-native';
import { useThemeColors } from '../../theme';
import { spacing } from '../../theme/tokens';
import { Text } from '../ui/Text';
import { SubscriptionCard } from './SubscriptionCard';
import { EmptyState } from '../feedback/EmptyState';
import type { Subscription, SubscriptionStatus } from '../../types';

// =============================================================================
// TYPES
// =============================================================================

export interface SubscriptionSection {
  /** Section title */
  title: string;
  /** Section key */
  key: string;
  /** Subscriptions in this section */
  data: Subscription[];
  /** Section subtitle (e.g., total amount) */
  subtitle?: string;
}

export interface SubscriptionListProps {
  /** Subscriptions to display */
  subscriptions: Subscription[];
  /** Currency symbol */
  currencySymbol: string;
  /** Grouping mode */
  groupBy?: 'status' | 'renewal' | 'category' | 'none';
  /** Category names map */
  categories?: Map<string, string>;
  /** Callback when subscription is pressed */
  onSubscriptionPress?: (subscription: Subscription) => void;
  /** Callback for pause action */
  onPauseSubscription?: (subscription: Subscription) => void;
  /** Callback for cancel action */
  onCancelSubscription?: (subscription: Subscription) => void;
  /** Callback for resume action */
  onResumeSubscription?: (subscription: Subscription) => void;
  /** Enable swipe actions */
  enableSwipe?: boolean;
  /** Refresh control */
  refreshing?: boolean;
  /** Refresh handler */
  onRefresh?: () => void;
  /** Empty state title */
  emptyTitle?: string;
  /** Empty state description */
  emptyDescription?: string;
  /** Empty state action */
  emptyAction?: { label: string; onPress: () => void };
  /** Show renewal info */
  showRenewalInfo?: boolean;
  /** Compact mode */
  compact?: boolean;
}

// =============================================================================
// HELPERS
// =============================================================================

/**
 * Calculate days until renewal
 */
function getDaysUntilRenewal(nextRenewal: string): number {
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  const renewalDate = new Date(nextRenewal);
  const diffTime = renewalDate.getTime() - now.getTime();
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
}

/**
 * Group subscriptions by status
 */
function groupByStatus(subscriptions: Subscription[]): SubscriptionSection[] {
  const statusOrder: SubscriptionStatus[] = ['active', 'paused', 'cancelled', 'expired'];
  const statusLabels: Record<SubscriptionStatus, string> = {
    active: 'Active',
    paused: 'Paused',
    cancelled: 'Cancelled',
    expired: 'Expired',
  };

  const sections: SubscriptionSection[] = [];

  for (const status of statusOrder) {
    const subs = subscriptions.filter((s) => s.status === status);
    if (subs.length > 0) {
      sections.push({
        title: statusLabels[status],
        key: status,
        data: subs.sort((a, b) => a.name.localeCompare(b.name)),
      });
    }
  }

  return sections;
}

/**
 * Group subscriptions by renewal timing
 */
function groupByRenewal(subscriptions: Subscription[]): SubscriptionSection[] {
  const sections: SubscriptionSection[] = [];

  // Only active subscriptions
  const active = subscriptions.filter((s) => s.status === 'active');
  const inactive = subscriptions.filter((s) => s.status !== 'active');

  // Group active by renewal time
  const overdue = active.filter((s) => getDaysUntilRenewal(s.nextRenewal) < 0);
  const thisWeek = active.filter((s) => {
    const days = getDaysUntilRenewal(s.nextRenewal);
    return days >= 0 && days <= 7;
  });
  const thisMonth = active.filter((s) => {
    const days = getDaysUntilRenewal(s.nextRenewal);
    return days > 7 && days <= 30;
  });
  const later = active.filter((s) => getDaysUntilRenewal(s.nextRenewal) > 30);

  if (overdue.length > 0) {
    sections.push({
      title: 'Overdue',
      key: 'overdue',
      data: overdue.sort((a, b) => getDaysUntilRenewal(a.nextRenewal) - getDaysUntilRenewal(b.nextRenewal)),
    });
  }

  if (thisWeek.length > 0) {
    sections.push({
      title: 'Renewing This Week',
      key: 'this_week',
      data: thisWeek.sort((a, b) => getDaysUntilRenewal(a.nextRenewal) - getDaysUntilRenewal(b.nextRenewal)),
    });
  }

  if (thisMonth.length > 0) {
    sections.push({
      title: 'Renewing This Month',
      key: 'this_month',
      data: thisMonth.sort((a, b) => getDaysUntilRenewal(a.nextRenewal) - getDaysUntilRenewal(b.nextRenewal)),
    });
  }

  if (later.length > 0) {
    sections.push({
      title: 'Renewing Later',
      key: 'later',
      data: later.sort((a, b) => getDaysUntilRenewal(a.nextRenewal) - getDaysUntilRenewal(b.nextRenewal)),
    });
  }

  if (inactive.length > 0) {
    sections.push({
      title: 'Inactive',
      key: 'inactive',
      data: inactive.sort((a, b) => a.name.localeCompare(b.name)),
    });
  }

  return sections;
}

/**
 * Group subscriptions by category
 */
function groupByCategory(
  subscriptions: Subscription[],
  categories: Map<string, string>
): SubscriptionSection[] {
  const categoryGroups = new Map<string, Subscription[]>();

  for (const sub of subscriptions) {
    const existing = categoryGroups.get(sub.categoryId) || [];
    categoryGroups.set(sub.categoryId, [...existing, sub]);
  }

  return Array.from(categoryGroups.entries())
    .map(([categoryId, subs]) => ({
      title: categories.get(categoryId) || categoryId,
      key: categoryId,
      data: subs.sort((a, b) => a.name.localeCompare(b.name)),
    }))
    .sort((a, b) => a.title.localeCompare(b.title));
}

// =============================================================================
// SECTION HEADER
// =============================================================================

interface SectionHeaderProps {
  title: string;
  subtitle?: string;
}

const SectionHeader: React.FC<SectionHeaderProps> = ({ title, subtitle }) => {
  const colors = useThemeColors();

  return (
    <View style={[styles.sectionHeader, { backgroundColor: colors.background }]}>
      <Text variant="bodySmall" weight="semiBold" color="muted">
        {title.toUpperCase()}
      </Text>
      {subtitle && (
        <Text variant="caption" color="muted">
          {subtitle}
        </Text>
      )}
    </View>
  );
};

// =============================================================================
// COMPONENT
// =============================================================================

export const SubscriptionList: React.FC<SubscriptionListProps> = ({
  subscriptions,
  currencySymbol,
  groupBy = 'renewal',
  categories = new Map(),
  onSubscriptionPress,
  onPauseSubscription,
  onCancelSubscription,
  onResumeSubscription,
  enableSwipe = true,
  refreshing = false,
  onRefresh,
  emptyTitle = 'No subscriptions yet',
  emptyDescription = 'Add your first subscription to start tracking recurring expenses.',
  emptyAction,
  showRenewalInfo = true,
  compact = false,
}) => {
  const colors = useThemeColors();

  // Group subscriptions
  const sections = useMemo(() => {
    if (subscriptions.length === 0) return [];

    switch (groupBy) {
      case 'status':
        return groupByStatus(subscriptions);
      case 'renewal':
        return groupByRenewal(subscriptions);
      case 'category':
        return groupByCategory(subscriptions, categories);
      case 'none':
        return [{
          title: 'All Subscriptions',
          key: 'all',
          data: subscriptions.sort((a, b) => a.name.localeCompare(b.name)),
        }];
      default:
        return groupByRenewal(subscriptions);
    }
  }, [subscriptions, groupBy, categories]);

  // Render subscription item
  const renderItem: SectionListRenderItem<Subscription, SubscriptionSection> = useCallback(
    ({ item }) => (
      <SubscriptionCard
        subscription={item}
        currencySymbol={currencySymbol}
        onPress={onSubscriptionPress}
        onPause={item.status === 'active' ? onPauseSubscription : onResumeSubscription}
        onCancel={onCancelSubscription}
        enableSwipe={enableSwipe}
        compact={compact}
        showRenewalInfo={showRenewalInfo}
      />
    ),
    [
      currencySymbol,
      onSubscriptionPress,
      onPauseSubscription,
      onCancelSubscription,
      onResumeSubscription,
      enableSwipe,
      compact,
      showRenewalInfo,
    ]
  );

  // Render section header
  const renderSectionHeader = useCallback(
    ({ section }: { section: SectionListData<Subscription, SubscriptionSection> }) => (
      <SectionHeader title={section.title} subtitle={section.subtitle} />
    ),
    []
  );

  // Key extractor
  const keyExtractor = useCallback((item: Subscription) => item.id, []);

  // Empty state
  if (subscriptions.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <EmptyState
          icon="📱"
          title={emptyTitle}
          description={emptyDescription}
          action={emptyAction}
          useMascot
        />
      </View>
    );
  }

  return (
    <SectionList
      sections={sections}
      keyExtractor={keyExtractor}
      renderItem={renderItem}
      renderSectionHeader={renderSectionHeader}
      stickySectionHeadersEnabled
      showsVerticalScrollIndicator={false}
      contentContainerStyle={styles.listContent}
      refreshControl={
        onRefresh ? (
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={colors.primary}
            colors={[colors.primary]}
          />
        ) : undefined
      }
    />
  );
};

// =============================================================================
// STYLES
// =============================================================================

const styles = StyleSheet.create({
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: spacing[4],
  },
  listContent: {
    paddingBottom: spacing[8],
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[2],
  },
});

// =============================================================================
// DEFAULT EXPORT
// =============================================================================

export default SubscriptionList;
