/**
 * UpcomingCard Component
 * Displays upcoming subscriptions and bills
 */

import React, { useMemo } from 'react';
import {
  View,
  Pressable,
  StyleSheet,
  ScrollView,
} from 'react-native';
import {
  IconBulb,
  IconDroplet,
  IconFlame,
  IconWifi,
  IconPhone,
  IconHome,
  IconShield,
  IconFileText,
  IconMovie,
  IconMusic,
  IconDeviceGamepad2,
  IconBarbell,
  IconNews,
  IconCloud,
  IconNotes,
  IconCalendar,
  IconSparkles,
} from '@tabler/icons-react-native';
import { useThemeColors } from '../../theme';
import { spacing, borderRadius } from '../../theme/tokens';
import { Text } from '../ui/Text';
import { Card } from '../ui/Card';
import { Badge } from '../ui/Badge';
import { Divider } from '../ui/Divider';

// =============================================================================
// TYPES
// =============================================================================

// Icon component type
type IconComponent = React.ComponentType<{ size?: number; color?: string; strokeWidth?: number }>;

export interface UpcomingItem {
  /** Unique identifier */
  id: string;
  /** Item name */
  name: string;
  /** Amount */
  amount: number;
  /** Due/renewal date (ISO string) */
  dueDate: string;
  /** Item type */
  type: 'subscription' | 'bill';
  /** Icon component (optional) */
  iconComponent?: IconComponent;
  /** Logo URL (optional) */
  logoUrl?: string;
  /** Whether amount is estimated */
  isEstimated?: boolean;
  /** Category */
  category?: string;
  /** Status */
  status?: 'upcoming' | 'due_today' | 'overdue';
}

export interface UpcomingCardProps {
  /** Array of upcoming items */
  items: UpcomingItem[];
  /** Currency symbol */
  currencySymbol: string;
  /** Maximum items to display */
  limit?: number;
  /** Callback when an item is pressed */
  onItemPress?: (itemId: string, itemType: 'subscription' | 'bill') => void;
  /** Callback when "See All" is pressed */
  onSeeAllPress?: () => void;
  /** Title for the card */
  title?: string;
  /** Show header */
  showHeader?: boolean;
}

// =============================================================================
// HELPERS
// =============================================================================

/**
 * Format currency amount
 */
function formatAmount(amount: number, symbol: string, isEstimated?: boolean): string {
  const prefix = isEstimated ? '~' : '';
  if (amount >= 100000) {
    return `${prefix}${symbol}${(amount / 100000).toFixed(1)}L`;
  }
  if (amount >= 1000) {
    return `${prefix}${symbol}${amount.toLocaleString('en-IN', { maximumFractionDigits: 0 })}`;
  }
  return `${prefix}${symbol}${amount.toFixed(0)}`;
}

/**
 * Calculate days until due date
 */
function getDaysUntil(dueDate: string): number {
  const due = new Date(dueDate);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  due.setHours(0, 0, 0, 0);
  return Math.ceil((due.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
}

/**
 * Format due date text
 */
function formatDueDate(dueDate: string): { text: string; urgency: 'normal' | 'warning' | 'urgent' } {
  const days = getDaysUntil(dueDate);

  if (days < 0) {
    return { text: `${Math.abs(days)}d overdue`, urgency: 'urgent' };
  }
  if (days === 0) {
    return { text: 'Due today', urgency: 'urgent' };
  }
  if (days === 1) {
    return { text: 'Tomorrow', urgency: 'warning' };
  }
  if (days <= 3) {
    return { text: `In ${days} days`, urgency: 'warning' };
  }
  if (days <= 7) {
    return { text: `In ${days} days`, urgency: 'normal' };
  }

  const date = new Date(dueDate);
  return {
    text: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    urgency: 'normal'
  };
}

/**
 * Get default icon component for item type
 */
function getDefaultIcon(type: 'subscription' | 'bill', category?: string): IconComponent {
  if (type === 'bill') {
    const billIcons: Record<string, IconComponent> = {
      electricity: IconBulb,
      water: IconDroplet,
      gas: IconFlame,
      internet: IconWifi,
      phone: IconPhone,
      rent: IconHome,
      insurance: IconShield,
    };
    return billIcons[category?.toLowerCase() || ''] || IconFileText;
  }

  // Subscription icons
  const subIcons: Record<string, IconComponent> = {
    entertainment: IconMovie,
    music: IconMusic,
    gaming: IconDeviceGamepad2,
    fitness: IconBarbell,
    news: IconNews,
    cloud: IconCloud,
    productivity: IconNotes,
  };
  return subIcons[category?.toLowerCase() || ''] || IconCalendar;
}

// =============================================================================
// SUB-COMPONENTS
// =============================================================================

interface UpcomingItemRowProps {
  item: UpcomingItem;
  currencySymbol: string;
  onPress?: () => void;
  isLast?: boolean;
}

const UpcomingItemRow: React.FC<UpcomingItemRowProps> = ({
  item,
  currencySymbol,
  onPress,
  isLast,
}) => {
  const colors = useThemeColors();
  const IconComponent = item.iconComponent || getDefaultIcon(item.type, item.category);
  const { text: dueText, urgency } = formatDueDate(item.dueDate);

  const urgencyColor = useMemo(() => {
    switch (urgency) {
      case 'urgent':
        return colors.error;
      case 'warning':
        return colors.warning;
      default:
        return colors.textMuted;
    }
  }, [urgency, colors]);

  return (
    <>
      <Pressable
        onPress={onPress}
        style={({ pressed }) => [
          styles.itemRow,
          { opacity: pressed ? 0.7 : 1 },
        ]}
      >
        {/* Icon */}
        <View
          style={[
            styles.iconContainer,
            { backgroundColor: colors.backgroundSecondary },
          ]}
        >
          <IconComponent size={18} color={colors.primary} strokeWidth={1.5} />
        </View>

        {/* Details */}
        <View style={styles.itemDetails}>
          <Text variant="body" weight="medium" numberOfLines={1}>
            {item.name}
          </Text>
          <Text
            variant="caption"
            style={{ color: urgencyColor }}
          >
            {dueText}
          </Text>
        </View>

        {/* Amount */}
        <View style={styles.itemAmount}>
          <Text variant="body" weight="semiBold">
            {formatAmount(item.amount, currencySymbol, item.isEstimated)}
          </Text>
          {item.type === 'subscription' && (
            <Text variant="caption" color="muted">
              /mo
            </Text>
          )}
        </View>
      </Pressable>

      {!isLast && <Divider spacing={0} style={styles.divider} />}
    </>
  );
};

// =============================================================================
// EMPTY STATE
// =============================================================================

const EmptyState: React.FC = () => {
  const colors = useThemeColors();

  return (
    <View style={styles.emptyContainer}>
      <View style={[styles.emptyIconContainer, { backgroundColor: colors.backgroundSecondary }]}>
        <IconSparkles size={24} color={colors.textMuted} strokeWidth={1.5} />
      </View>
      <Text variant="bodySmall" color="muted" align="center">
        No upcoming payments
      </Text>
    </View>
  );
};

// =============================================================================
// MAIN COMPONENT
// =============================================================================

export const UpcomingCard: React.FC<UpcomingCardProps> = ({
  items,
  currencySymbol,
  limit = 3,
  onItemPress,
  onSeeAllPress,
  title = 'Upcoming',
  showHeader = true,
}) => {
  const colors = useThemeColors();

  // Sort by due date and limit
  const displayedItems = useMemo(() => {
    return [...items]
      .sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime())
      .slice(0, limit);
  }, [items, limit]);

  const hasMore = items.length > limit;

  // Calculate total upcoming
  const totalUpcoming = useMemo(() => {
    return displayedItems.reduce((sum, item) => sum + item.amount, 0);
  }, [displayedItems]);

  if (items.length === 0) {
    return (
      <Card variant="default" padding="md">
        {showHeader && (
          <View style={styles.header}>
            <Text variant="body" weight="semiBold">
              {title}
            </Text>
          </View>
        )}
        <EmptyState />
      </Card>
    );
  }

  return (
    <Card variant="default" padding="none">
      {/* Header */}
      {showHeader && (
        <View style={styles.header}>
          <Text variant="body" weight="semiBold">
            {title}
          </Text>
          {hasMore && onSeeAllPress && (
            <Pressable onPress={onSeeAllPress}>
              <Text
                variant="bodySmall"
                weight="medium"
                style={{ color: colors.primary }}
              >
                See All
              </Text>
            </Pressable>
          )}
        </View>
      )}

      {/* Items List */}
      <View style={styles.listContainer}>
        {displayedItems.map((item, index) => (
          <UpcomingItemRow
            key={item.id}
            item={item}
            currencySymbol={currencySymbol}
            onPress={() => onItemPress?.(item.id, item.type)}
            isLast={index === displayedItems.length - 1}
          />
        ))}
      </View>

      {/* Total Footer */}
      {displayedItems.length > 1 && (
        <View style={[styles.totalFooter, { borderTopColor: colors.border }]}>
          <Text variant="bodySmall" color="muted">
            Total upcoming (7 days)
          </Text>
          <Text variant="body" weight="semiBold">
            {formatAmount(totalUpcoming, currencySymbol)}
          </Text>
        </View>
      )}
    </Card>
  );
};

// =============================================================================
// COMPACT VARIANT
// =============================================================================

export interface UpcomingCompactProps {
  items: UpcomingItem[];
  currencySymbol: string;
  onPress?: () => void;
}

export const UpcomingCompact: React.FC<UpcomingCompactProps> = ({
  items,
  currencySymbol,
  onPress,
}) => {
  const colors = useThemeColors();

  // Get next upcoming item
  const nextItem = useMemo(() => {
    if (items.length === 0) return null;
    return [...items].sort(
      (a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime()
    )[0];
  }, [items]);

  if (!nextItem) {
    return null;
  }

  const { text: dueText, urgency } = formatDueDate(nextItem.dueDate);
  const IconComponent = nextItem.iconComponent || getDefaultIcon(nextItem.type, nextItem.category);

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.compactContainer,
        {
          backgroundColor: colors.card,
          borderColor: urgency === 'urgent' ? colors.error : colors.border,
          opacity: pressed ? 0.8 : 1,
        },
      ]}
    >
      <View style={styles.compactIconContainer}>
        <IconComponent size={16} color={colors.primary} strokeWidth={1.5} />
      </View>
      <View style={styles.compactContent}>
        <Text variant="bodySmall" weight="medium" numberOfLines={1}>
          {nextItem.name}
        </Text>
        <Text
          variant="caption"
          style={{
            color: urgency === 'urgent' ? colors.error :
                   urgency === 'warning' ? colors.warning : colors.textMuted
          }}
        >
          {dueText} • {formatAmount(nextItem.amount, currencySymbol)}
        </Text>
      </View>
      {items.length > 1 && (
        <Badge variant="soft" color="secondary" size="sm">
          +{items.length - 1}
        </Badge>
      )}
    </Pressable>
  );
};

// =============================================================================
// STYLES
// =============================================================================

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing[4],
    paddingTop: spacing[4],
    paddingBottom: spacing[3],
  },
  listContainer: {
    paddingHorizontal: spacing[4],
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing[3],
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing[3],
  },
  itemDetails: {
    flex: 1,
    marginRight: spacing[3],
  },
  itemAmount: {
    alignItems: 'flex-end',
    flexDirection: 'row',
    alignSelf: 'center',
  },
  divider: {
    marginLeft: 40 + spacing[3],
  },
  totalFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[3],
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  // Empty state
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: spacing[4],
  },
  emptyIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing[2],
  },
  // Compact variant
  compactContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing[3],
    borderRadius: borderRadius.lg,
    borderWidth: 1,
  },
  compactIconContainer: {
    marginRight: spacing[2],
  },
  compactContent: {
    flex: 1,
    marginRight: spacing[2],
  },
});

// =============================================================================
// DEFAULT EXPORT
// =============================================================================

export default UpcomingCard;
