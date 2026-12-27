/**
 * SubscriptionDetailScreen
 * Detailed view of a single subscription with actions
 */

import React, { useCallback, useMemo } from 'react';
import { View, ScrollView, Pressable, StyleSheet, Linking, Alert } from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { IconEdit, IconTrash } from '@tabler/icons-react-native';
import { useThemeColors } from '../../theme';
import { CategoryIcon, getCategoryColor, getCategoryName } from '../../utils/categoryIcons';
import { spacing, borderRadius } from '../../theme/tokens';
import { Text } from '../../components/ui/Text';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { ScreenContainer } from '../../components/layout/ScreenContainer';
import { Header } from '../../components/layout/Header';
import { RenewalCountdown } from '../../components/subscription';
import { useSubscriptionStore } from '../../store/slices/subscriptions/useSubscriptionStore';
import { useSettingsStore } from '../../store/slices/settings/useSettingsStore';
import { useToast } from '../../components/feedback/ToastProvider';
import type { RootStackParamList } from '../../navigation/types';
import type { SubscriptionStatus } from '../../types';

// =============================================================================
// TYPES
// =============================================================================

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;
type RouteProps = RouteProp<RootStackParamList, 'SubscriptionDetail'>;

// =============================================================================
// HELPERS
// =============================================================================

function formatAmount(amount: number, symbol: string): string {
  return `${symbol}${amount.toLocaleString('en-IN')}`;
}

function formatDate(dateStr: string): string {
  const date = new Date(dateStr);
  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

function getCycleLabel(cycle: string): string {
  const labels: Record<string, string> = {
    weekly: 'Weekly',
    monthly: 'Monthly',
    quarterly: 'Quarterly',
    yearly: 'Yearly',
  };
  return labels[cycle] || cycle;
}

function getCycleSuffix(cycle: string): string {
  const suffixes: Record<string, string> = {
    weekly: '/week',
    monthly: '/month',
    quarterly: '/quarter',
    yearly: '/year',
  };
  return suffixes[cycle] || '';
}

function getStatusColor(status: SubscriptionStatus, colors: ReturnType<typeof useThemeColors>): string {
  const statusColors: Record<SubscriptionStatus, string> = {
    active: colors.success,
    paused: colors.warning,
    cancelled: colors.error,
    expired: colors.textMuted,
  };
  return statusColors[status];
}

function getStatusLabel(status: SubscriptionStatus): string {
  const labels: Record<SubscriptionStatus, string> = {
    active: 'Active',
    paused: 'Paused',
    cancelled: 'Cancelled',
    expired: 'Expired',
  };
  return labels[status];
}

function getDaysUntilRenewal(nextRenewal: string): number {
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  const renewalDate = new Date(nextRenewal);
  const diffTime = renewalDate.getTime() - now.getTime();
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
}

// =============================================================================
// DETAIL ROW
// =============================================================================

interface DetailRowProps {
  label: string;
  value: string | React.ReactNode;
  onPress?: () => void;
}

const DetailRow: React.FC<DetailRowProps> = ({ label, value, onPress }) => {
  const colors = useThemeColors();

  const content = (
    <View style={styles.detailRow}>
      <Text variant="body" color="muted">
        {label}
      </Text>
      {typeof value === 'string' ? (
        <Text variant="body" weight="medium" style={onPress && { color: colors.primary }}>
          {value}
        </Text>
      ) : (
        value
      )}
    </View>
  );

  if (onPress) {
    return (
      <Pressable onPress={onPress}>
        {content}
      </Pressable>
    );
  }

  return content;
};

// =============================================================================
// COMPONENT
// =============================================================================

export const SubscriptionDetailScreen: React.FC = () => {
  const colors = useThemeColors();
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<RouteProps>();
  const toast = useToast();

  const { subscriptionId } = route.params;

  // Stores
  const {
    getSubscriptionById,
    pauseSubscription,
    resumeSubscription,
    cancelSubscription,
    markRenewed,
    deleteSubscription,
  } = useSubscriptionStore();

  const { getCurrencySymbol } = useSettingsStore();

  const subscription = getSubscriptionById(subscriptionId);
  const currencySymbol = getCurrencySymbol();

  // Category info
  const categoryInfo = useMemo(() => {
    const categoryId = subscription?.categoryId ?? 'other';
    return {
      name: getCategoryName(categoryId),
      color: getCategoryColor(categoryId),
      id: categoryId,
    };
  }, [subscription?.categoryId]);

  // Handlers
  const handleEdit = useCallback(() => {
    navigation.navigate('AddSubscription', { editId: subscriptionId });
  }, [navigation, subscriptionId]);

  const handleDelete = useCallback(() => {
    Alert.alert(
      'Delete Subscription',
      `Are you sure you want to delete "${subscription?.name}"? This action cannot be undone.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            deleteSubscription(subscriptionId);
            toast.success('Subscription deleted');
            navigation.goBack();
          },
        },
      ]
    );
  }, [subscription?.name, subscriptionId, deleteSubscription, toast, navigation]);

  const handlePause = useCallback(() => {
    pauseSubscription(subscriptionId);
    toast.success(`${subscription?.name} paused`);
  }, [pauseSubscription, subscriptionId, subscription?.name, toast]);

  const handleResume = useCallback(() => {
    resumeSubscription(subscriptionId);
    toast.success(`${subscription?.name} resumed`);
  }, [resumeSubscription, subscriptionId, subscription?.name, toast]);

  const handleCancel = useCallback(() => {
    Alert.alert(
      'Cancel Subscription',
      `Are you sure you want to cancel "${subscription?.name}"?`,
      [
        { text: 'No', style: 'cancel' },
        {
          text: 'Yes, Cancel',
          style: 'destructive',
          onPress: () => {
            cancelSubscription(subscriptionId);
            toast.info(`${subscription?.name} cancelled`);
          },
        },
      ]
    );
  }, [subscription?.name, subscriptionId, cancelSubscription, toast]);

  const handleMarkRenewed = useCallback(() => {
    markRenewed(subscriptionId);
    toast.success('Marked as renewed');
  }, [markRenewed, subscriptionId, toast]);

  const handleOpenWebsite = useCallback(async () => {
    if (subscription?.websiteUrl) {
      try {
        await Linking.openURL(subscription.websiteUrl);
      } catch {
        toast.error('Could not open website');
      }
    }
  }, [subscription?.websiteUrl, toast]);

  // Not found
  if (!subscription) {
    return (
      <ScreenContainer>
        <Header title="Subscription" onBack={() => navigation.goBack()} />
        <View style={styles.notFound}>
          <Text variant="body" color="muted" align="center">
            Subscription not found
          </Text>
          <Button variant="secondary" onPress={() => navigation.goBack()}>
            Go Back
          </Button>
        </View>
      </ScreenContainer>
    );
  }

  const daysUntil = getDaysUntilRenewal(subscription.nextRenewal);
  const isActive = subscription.status === 'active';
  const isPaused = subscription.status === 'paused';

  return (
    <ScreenContainer>
      <Header
        title="Subscription"
        onBack={() => navigation.goBack()}
        rightActions={[
          { icon: IconEdit, onPress: handleEdit },
          { icon: IconTrash, onPress: handleDelete },
        ]}
      />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Header Card */}
        <Card style={styles.headerCard}>
          <View style={styles.headerContent}>
            <View style={[styles.headerIconContainer, { backgroundColor: categoryInfo.color + '20' }]}>
              <CategoryIcon categoryId={categoryInfo.id} size={32} color={categoryInfo.color} />
            </View>
            <Text variant="h3" weight="bold" align="center">
              {subscription.name}
            </Text>
            <View style={styles.amountRow}>
              <Text variant="h2" weight="bold" style={{ color: colors.primary }}>
                {formatAmount(subscription.amount, currencySymbol)}
              </Text>
              <Text variant="body" color="muted">
                {getCycleSuffix(subscription.cycle)}
              </Text>
            </View>
            <View
              style={[
                styles.statusBadge,
                { backgroundColor: getStatusColor(subscription.status, colors) + '20' },
              ]}
            >
              <Text
                variant="caption"
                weight="semiBold"
                style={{ color: getStatusColor(subscription.status, colors) }}
              >
                {getStatusLabel(subscription.status)}
              </Text>
            </View>
          </View>
        </Card>

        {/* Renewal Info (for active subscriptions) */}
        {isActive && (
          <Card style={styles.renewalCard}>
            <View style={styles.renewalContent}>
              <View>
                <Text variant="caption" color="muted">
                  Next Renewal
                </Text>
                <Text variant="body" weight="semiBold">
                  {formatDate(subscription.nextRenewal)}
                </Text>
              </View>
              <RenewalCountdown daysUntil={daysUntil} pill />
            </View>
            {daysUntil <= 0 && (
              <Button
                variant="primary"
                size="sm"
                onPress={handleMarkRenewed}
                style={styles.renewButton}
              >
                Mark as Renewed
              </Button>
            )}
          </Card>
        )}

        {/* Details Section */}
        <Card style={styles.detailsCard}>
          <Text variant="bodySmall" weight="semiBold" color="muted" style={styles.sectionTitle}>
            DETAILS
          </Text>

          <DetailRow label="Category" value={categoryInfo.name} />
          <DetailRow label="Billing Cycle" value={getCycleLabel(subscription.cycle)} />
          <DetailRow label="Billing Day" value={`${subscription.billingDay}${getOrdinalSuffix(subscription.billingDay)}`} />
          <DetailRow label="Start Date" value={formatDate(subscription.startDate)} />
          {subscription.lastRenewal && (
            <DetailRow label="Last Renewal" value={formatDate(subscription.lastRenewal)} />
          )}
          <DetailRow
            label="Auto Renew"
            value={subscription.autoRenew ? 'Yes' : 'No'}
          />
          {subscription.websiteUrl && (
            <DetailRow
              label="Website"
              value="Open Website"
              onPress={handleOpenWebsite}
            />
          )}
        </Card>

        {/* Reminders Section */}
        {subscription.reminderDays.length > 0 && (
          <Card style={styles.detailsCard}>
            <Text variant="bodySmall" weight="semiBold" color="muted" style={styles.sectionTitle}>
              REMINDERS
            </Text>
            <View style={styles.reminderChips}>
              {subscription.reminderDays.map((days) => (
                <View
                  key={days}
                  style={[styles.reminderChip, { backgroundColor: colors.primaryLight }]}
                >
                  <Text variant="caption" weight="medium" style={{ color: colors.primary }}>
                    {days === 0 ? 'On the day' : `${days} day${days > 1 ? 's' : ''} before`}
                  </Text>
                </View>
              ))}
            </View>
          </Card>
        )}

        {/* Notes Section */}
        {subscription.notes && (
          <Card style={styles.detailsCard}>
            <Text variant="bodySmall" weight="semiBold" color="muted" style={styles.sectionTitle}>
              NOTES
            </Text>
            <Text variant="body">{subscription.notes}</Text>
          </Card>
        )}

        {/* Action Buttons */}
        <View style={styles.actions}>
          {isActive && (
            <>
              <Button
                variant="secondary"
                onPress={handlePause}
                style={styles.actionButton}
              >
                Pause Subscription
              </Button>
              <Button
                variant="outline"
                onPress={handleCancel}
                style={styles.actionButton}
              >
                Cancel Subscription
              </Button>
            </>
          )}
          {isPaused && (
            <Button
              variant="primary"
              onPress={handleResume}
              style={styles.actionButton}
            >
              Resume Subscription
            </Button>
          )}
        </View>

        {/* Bottom Spacing */}
        <View style={{ height: spacing[8] }} />
      </ScrollView>
    </ScreenContainer>
  );
};

// =============================================================================
// HELPERS
// =============================================================================

function getOrdinalSuffix(day: number): string {
  if (day > 3 && day < 21) return 'th';
  switch (day % 10) {
    case 1: return 'st';
    case 2: return 'nd';
    case 3: return 'rd';
    default: return 'th';
  }
}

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
  notFound: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing[4],
    gap: spacing[4],
  },
  headerCard: {
    marginBottom: spacing[3],
  },
  headerContent: {
    alignItems: 'center',
    padding: spacing[4],
  },
  headerIconContainer: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing[2],
  },
  amountRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginTop: spacing[2],
    gap: spacing[1],
  },
  statusBadge: {
    marginTop: spacing[3],
    paddingHorizontal: spacing[3],
    paddingVertical: spacing[1],
    borderRadius: borderRadius.full,
  },
  renewalCard: {
    marginBottom: spacing[3],
  },
  renewalContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  renewButton: {
    marginTop: spacing[3],
  },
  detailsCard: {
    marginBottom: spacing[3],
  },
  sectionTitle: {
    marginBottom: spacing[3],
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing[2],
  },
  reminderChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing[2],
  },
  reminderChip: {
    paddingHorizontal: spacing[3],
    paddingVertical: spacing[1.5],
    borderRadius: borderRadius.full,
  },
  actions: {
    marginTop: spacing[2],
    gap: spacing[3],
  },
  actionButton: {
    width: '100%',
  },
});

// =============================================================================
// DEFAULT EXPORT
// =============================================================================

export default SubscriptionDetailScreen;
