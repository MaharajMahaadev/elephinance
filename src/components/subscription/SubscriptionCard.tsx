/**
 * SubscriptionCard Component
 * Individual subscription card with status and renewal info
 */

import React, { useCallback, useRef } from 'react';
import {
  View,
  Pressable,
  StyleSheet,
  Animated,
  PanResponder,
  Dimensions,
} from 'react-native';
import {
  IconMovie,
  IconMusic,
  IconDeviceTv,
  IconBox,
  IconBuildingCastle,
  IconStar,
  IconBrandApple,
  IconSearch,
  IconDeviceLaptop,
  IconBrandGithub,
  IconFolder,
  IconCloud,
  IconBarbell,
  IconShield,
  IconNews,
  IconLock,
  IconDatabase,
  IconDeviceGamepad2,
  IconDeviceMobile,
} from '@tabler/icons-react-native';
import { useThemeColors } from '../../theme';
import { spacing, borderRadius } from '../../theme/tokens';
import { Text } from '../ui/Text';
import { Badge } from '../ui/Badge';
import type { Subscription, SubscriptionStatus, SubscriptionCycle } from '../../types';

// Icon component type
type IconComponent = React.ComponentType<{ size?: number; color?: string; strokeWidth?: number }>;

// =============================================================================
// TYPES
// =============================================================================

export interface SubscriptionCardProps {
  /** Subscription data */
  subscription: Subscription;
  /** Currency symbol */
  currencySymbol: string;
  /** Callback when card is pressed */
  onPress?: (subscription: Subscription) => void;
  /** Callback for swipe to pause */
  onPause?: (subscription: Subscription) => void;
  /** Callback for swipe to cancel */
  onCancel?: (subscription: Subscription) => void;
  /** Enable swipe actions */
  enableSwipe?: boolean;
  /** Compact mode */
  compact?: boolean;
  /** Show renewal countdown */
  showRenewalInfo?: boolean;
}

// =============================================================================
// HELPERS
// =============================================================================

const SCREEN_WIDTH = Dimensions.get('window').width;
const SWIPE_THRESHOLD = SCREEN_WIDTH * 0.25;

/**
 * Format amount with currency
 */
function formatAmount(amount: number, symbol: string): string {
  if (amount >= 10000000) {
    return `${symbol}${(amount / 10000000).toFixed(2)}Cr`;
  }
  if (amount >= 100000) {
    return `${symbol}${(amount / 100000).toFixed(2)}L`;
  }
  return `${symbol}${amount.toLocaleString('en-IN', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  })}`;
}

/**
 * Get cycle label
 */
function getCycleLabel(cycle: SubscriptionCycle): string {
  const labels: Record<SubscriptionCycle, string> = {
    weekly: '/wk',
    monthly: '/mo',
    quarterly: '/qtr',
    yearly: '/yr',
  };
  return labels[cycle];
}

/**
 * Get status color
 */
function getStatusColor(status: SubscriptionStatus, colors: ReturnType<typeof useThemeColors>): string {
  switch (status) {
    case 'active':
      return colors.success;
    case 'paused':
      return colors.warning;
    case 'cancelled':
    case 'expired':
      return colors.error;
    default:
      return colors.textMuted;
  }
}

/**
 * Get status badge variant
 */
function getStatusBadgeVariant(status: SubscriptionStatus): 'success' | 'warning' | 'error' | 'secondary' {
  switch (status) {
    case 'active':
      return 'success';
    case 'paused':
      return 'warning';
    case 'cancelled':
    case 'expired':
      return 'error';
    default:
      return 'secondary';
  }
}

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
 * Get renewal text
 */
function getRenewalText(nextRenewal: string, status: SubscriptionStatus): string {
  if (status !== 'active') {
    return status.charAt(0).toUpperCase() + status.slice(1);
  }

  const days = getDaysUntilRenewal(nextRenewal);

  if (days < 0) {
    return `Overdue by ${Math.abs(days)} days`;
  }
  if (days === 0) {
    return 'Renews today';
  }
  if (days === 1) {
    return 'Renews tomorrow';
  }
  if (days <= 7) {
    return `Renews in ${days} days`;
  }

  const renewalDate = new Date(nextRenewal);
  return `Renews ${renewalDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`;
}

/**
 * Get default logo icon based on name
 */
function getDefaultIcon(name: string): IconComponent {
  const lowerName = name.toLowerCase();

  // Popular services
  const iconMap: Record<string, IconComponent> = {
    netflix: IconMovie,
    spotify: IconMusic,
    youtube: IconDeviceTv,
    amazon: IconBox,
    prime: IconBox,
    disney: IconBuildingCastle,
    hotstar: IconStar,
    'apple music': IconMusic,
    apple: IconBrandApple,
    google: IconSearch,
    microsoft: IconDeviceLaptop,
    github: IconBrandGithub,
    dropbox: IconFolder,
    icloud: IconCloud,
    gym: IconBarbell,
    fitness: IconBarbell,
    insurance: IconShield,
    news: IconNews,
    magazine: IconNews,
    vpn: IconLock,
    cloud: IconCloud,
    storage: IconDatabase,
    music: IconMusic,
    video: IconMovie,
    game: IconDeviceGamepad2,
    gaming: IconDeviceGamepad2,
  };

  for (const [key, icon] of Object.entries(iconMap)) {
    if (lowerName.includes(key)) {
      return icon;
    }
  }

  // Default icon
  return IconDeviceMobile;
}

// =============================================================================
// COMPONENT
// =============================================================================

export const SubscriptionCard: React.FC<SubscriptionCardProps> = ({
  subscription,
  currencySymbol,
  onPress,
  onPause,
  onCancel,
  enableSwipe = true,
  compact = false,
  showRenewalInfo = true,
}) => {
  const colors = useThemeColors();
  const translateX = useRef(new Animated.Value(0)).current;
  const isSwipingRef = useRef(false);

  const IconComponent = getDefaultIcon(subscription.name);
  const statusColor = getStatusColor(subscription.status, colors);
  const daysUntil = getDaysUntilRenewal(subscription.nextRenewal);
  const isUrgent = subscription.status === 'active' && daysUntil <= 3 && daysUntil >= 0;

  // Pan responder for swipe actions
  const panResponder = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, gestureState) => {
        return enableSwipe && Math.abs(gestureState.dx) > 10 && Math.abs(gestureState.dy) < 10;
      },
      onPanResponderGrant: () => {
        isSwipingRef.current = true;
      },
      onPanResponderMove: (_, gestureState) => {
        const newX = Math.max(-SWIPE_THRESHOLD * 2, Math.min(SWIPE_THRESHOLD * 2, gestureState.dx));
        translateX.setValue(newX);
      },
      onPanResponderRelease: (_, gestureState) => {
        isSwipingRef.current = false;

        if (gestureState.dx < -SWIPE_THRESHOLD && onCancel) {
          // Swipe left - cancel
          Animated.timing(translateX, {
            toValue: -SCREEN_WIDTH,
            duration: 200,
            useNativeDriver: true,
          }).start(() => {
            onCancel(subscription);
            translateX.setValue(0);
          });
        } else if (gestureState.dx > SWIPE_THRESHOLD && onPause && subscription.status === 'active') {
          // Swipe right - pause
          Animated.timing(translateX, {
            toValue: SCREEN_WIDTH,
            duration: 200,
            useNativeDriver: true,
          }).start(() => {
            onPause(subscription);
            translateX.setValue(0);
          });
        } else {
          // Reset position
          Animated.spring(translateX, {
            toValue: 0,
            useNativeDriver: true,
            friction: 8,
          }).start();
        }
      },
    })
  ).current;

  const handlePress = useCallback(() => {
    if (!isSwipingRef.current) {
      onPress?.(subscription);
    }
  }, [subscription, onPress]);

  return (
    <View style={styles.container}>
      {/* Background actions */}
      {enableSwipe && (
        <>
          {/* Left action (Pause) */}
          <View style={[styles.actionContainer, styles.leftAction, { backgroundColor: colors.warning }]}>
            <Text style={styles.actionText}>
              {subscription.status === 'active' ? 'Pause' : 'Resume'}
            </Text>
          </View>
          {/* Right action (Cancel) */}
          <View style={[styles.actionContainer, styles.rightAction, { backgroundColor: colors.error }]}>
            <Text style={styles.actionText}>Cancel</Text>
          </View>
        </>
      )}

      {/* Main content */}
      <Animated.View
        {...(enableSwipe ? panResponder.panHandlers : {})}
        style={[
          styles.card,
          {
            backgroundColor: colors.surface,
            borderColor: isUrgent ? colors.warning : colors.border,
            transform: [{ translateX }],
          },
          isUrgent && styles.urgentCard,
        ]}
      >
        <Pressable
          onPress={handlePress}
          style={({ pressed }) => [
            styles.pressable,
            compact && styles.pressableCompact,
            { opacity: pressed ? 0.7 : 1 },
          ]}
        >
          {/* Icon */}
          <View
            style={[
              styles.iconContainer,
              compact && styles.iconContainerCompact,
              { backgroundColor: colors.backgroundSecondary },
            ]}
          >
            <IconComponent size={compact ? 20 : 24} color={colors.primary} strokeWidth={1.5} />
          </View>

          {/* Details */}
          <View style={styles.details}>
            <View style={styles.nameRow}>
              <Text
                variant={compact ? 'bodySmall' : 'body'}
                weight="semiBold"
                numberOfLines={1}
                style={styles.name}
              >
                {subscription.name}
              </Text>
              <Badge
                variant="soft"
                color={getStatusBadgeVariant(subscription.status)}
                size="sm"
              >
                {subscription.status}
              </Badge>
            </View>

            {showRenewalInfo && (
              <Text
                variant="caption"
                color={isUrgent ? 'warning' : 'muted'}
                numberOfLines={1}
              >
                {getRenewalText(subscription.nextRenewal, subscription.status)}
              </Text>
            )}
          </View>

          {/* Amount */}
          <View style={styles.amountContainer}>
            <Text variant={compact ? 'bodySmall' : 'body'} weight="semiBold">
              {formatAmount(subscription.amount, currencySymbol)}
            </Text>
            <Text variant="caption" color="muted">
              {getCycleLabel(subscription.cycle)}
            </Text>
          </View>
        </Pressable>
      </Animated.View>
    </View>
  );
};

// =============================================================================
// STYLES
// =============================================================================

const styles = StyleSheet.create({
  container: {
    position: 'relative',
    overflow: 'hidden',
    marginHorizontal: spacing[4],
    marginBottom: spacing[3],
  },
  actionContainer: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    justifyContent: 'center',
    paddingHorizontal: spacing[6],
  },
  leftAction: {
    left: 0,
    right: '50%',
    alignItems: 'flex-start',
    borderRadius: borderRadius.lg,
  },
  rightAction: {
    right: 0,
    left: '50%',
    alignItems: 'flex-end',
    borderRadius: borderRadius.lg,
  },
  actionText: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: 14,
  },
  card: {
    borderRadius: borderRadius.lg,
    borderWidth: 1,
  },
  urgentCard: {
    borderWidth: 2,
  },
  pressable: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing[4],
  },
  pressableCompact: {
    padding: spacing[3],
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing[3],
  },
  iconContainerCompact: {
    width: 40,
    height: 40,
    borderRadius: 12,
  },
  details: {
    flex: 1,
    marginRight: spacing[3],
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[2],
    marginBottom: 2,
  },
  name: {
    flex: 1,
  },
  amountContainer: {
    alignItems: 'flex-end',
  },
});

// =============================================================================
// DEFAULT EXPORT
// =============================================================================

export default SubscriptionCard;
