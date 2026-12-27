/**
 * RenewalAlert Component
 * Alert banner for upcoming or overdue subscription renewals
 */

import React from 'react';
import { View, Pressable, StyleSheet } from 'react-native';
import {
  IconAlertTriangle,
  IconBell,
  IconCalendar,
  IconX,
  IconChevronRight,
} from '@tabler/icons-react-native';
import { useThemeColors } from '../../theme';
import { spacing, borderRadius } from '../../theme/tokens';
import { Text } from '../ui/Text';
import type { UpcomingRenewal } from '../../store/slices/subscriptions/types';

// Icon component type
type IconComponent = React.ComponentType<{ size?: number; color?: string; strokeWidth?: number }>;

// =============================================================================
// TYPES
// =============================================================================

export interface RenewalAlertProps {
  /** Upcoming renewals */
  renewals: UpcomingRenewal[];
  /** Currency symbol */
  currencySymbol: string;
  /** Callback when alert is pressed */
  onPress?: () => void;
  /** Callback to dismiss alert */
  onDismiss?: () => void;
  /** Alert variant */
  variant?: 'warning' | 'urgent' | 'info';
  /** Compact mode */
  compact?: boolean;
}

// =============================================================================
// HELPERS
// =============================================================================

/**
 * Format amount
 */
function formatAmount(amount: number, symbol: string): string {
  return `${symbol}${amount.toLocaleString('en-IN', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  })}`;
}

/**
 * Get renewal urgency
 */
function getRenewalUrgency(daysUntil: number): 'urgent' | 'warning' | 'info' {
  if (daysUntil < 0) return 'urgent'; // Overdue
  if (daysUntil <= 1) return 'urgent'; // Today or tomorrow
  if (daysUntil <= 3) return 'warning'; // Within 3 days
  return 'info'; // More than 3 days
}

/**
 * Get alert message
 */
function getAlertMessage(renewals: UpcomingRenewal[]): { title: string; subtitle: string } {
  if (renewals.length === 0) {
    return { title: '', subtitle: '' };
  }

  const overdue = renewals.filter((r) => r.daysUntil < 0);
  const today = renewals.filter((r) => r.daysUntil === 0);
  const tomorrow = renewals.filter((r) => r.daysUntil === 1);
  const thisWeek = renewals.filter((r) => r.daysUntil > 1 && r.daysUntil <= 7);

  if (overdue.length > 0) {
    if (overdue.length === 1) {
      return {
        title: `${overdue[0].name} is overdue`,
        subtitle: `Payment was due ${Math.abs(overdue[0].daysUntil)} days ago`,
      };
    }
    return {
      title: `${overdue.length} subscriptions overdue`,
      subtitle: 'Tap to view and mark as renewed',
    };
  }

  if (today.length > 0) {
    if (today.length === 1) {
      return {
        title: `${today[0].name} renews today`,
        subtitle: formatAmount(today[0].amount, '₹'),
      };
    }
    const total = today.reduce((sum, r) => sum + r.amount, 0);
    return {
      title: `${today.length} subscriptions renew today`,
      subtitle: `Total: ${formatAmount(total, '₹')}`,
    };
  }

  if (tomorrow.length > 0) {
    if (tomorrow.length === 1) {
      return {
        title: `${tomorrow[0].name} renews tomorrow`,
        subtitle: formatAmount(tomorrow[0].amount, '₹'),
      };
    }
    const total = tomorrow.reduce((sum, r) => sum + r.amount, 0);
    return {
      title: `${tomorrow.length} subscriptions renew tomorrow`,
      subtitle: `Total: ${formatAmount(total, '₹')}`,
    };
  }

  if (thisWeek.length > 0) {
    const earliest = thisWeek[0];
    if (thisWeek.length === 1) {
      return {
        title: `${earliest.name} renews in ${earliest.daysUntil} days`,
        subtitle: formatAmount(earliest.amount, '₹'),
      };
    }
    const total = thisWeek.reduce((sum, r) => sum + r.amount, 0);
    return {
      title: `${thisWeek.length} subscriptions renew this week`,
      subtitle: `Total: ${formatAmount(total, '₹')}`,
    };
  }

  return { title: '', subtitle: '' };
}

// =============================================================================
// COMPONENT
// =============================================================================

export const RenewalAlert: React.FC<RenewalAlertProps> = ({
  renewals,
  currencySymbol,
  onPress,
  onDismiss,
  variant,
  compact = false,
}) => {
  const colors = useThemeColors();

  if (renewals.length === 0) {
    return null;
  }

  // Determine variant based on urgency if not provided
  const effectiveVariant = variant || getRenewalUrgency(renewals[0]?.daysUntil ?? 7);

  // Get colors based on variant
  const variantConfig: Record<string, { background: string; border: string; Icon: IconComponent }> = {
    urgent: {
      background: colors.errorLight || '#FEE2E2',
      border: colors.error,
      Icon: IconAlertTriangle,
    },
    warning: {
      background: colors.warningLight || '#FEF3C7',
      border: colors.warning,
      Icon: IconBell,
    },
    info: {
      background: colors.primaryLight || '#E0F2FE',
      border: colors.primary,
      Icon: IconCalendar,
    },
  };

  const { background, border, Icon } = variantConfig[effectiveVariant];
  const { title, subtitle } = getAlertMessage(renewals);

  if (!title) {
    return null;
  }

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.container,
        compact && styles.containerCompact,
        {
          backgroundColor: background,
          borderColor: border,
          opacity: pressed ? 0.9 : 1,
        },
      ]}
    >
      {/* Icon */}
      <View style={styles.iconContainer}>
        <Icon size={20} color={border} strokeWidth={1.5} />
      </View>

      {/* Content */}
      <View style={styles.content}>
        <Text variant={compact ? 'bodySmall' : 'body'} weight="semiBold">
          {title}
        </Text>
        {!compact && subtitle && (
          <Text variant="caption" color="secondary">
            {subtitle}
          </Text>
        )}
      </View>

      {/* Dismiss button */}
      {onDismiss && (
        <Pressable onPress={onDismiss} style={styles.dismissButton}>
          <IconX size={16} color={colors.textMuted} strokeWidth={1.5} />
        </Pressable>
      )}

      {/* Arrow */}
      {onPress && !onDismiss && (
        <IconChevronRight size={18} color={colors.textMuted} strokeWidth={1.5} />
      )}
    </Pressable>
  );
};

// =============================================================================
// RENEWAL BADGE
// =============================================================================

export interface RenewalBadgeProps {
  /** Number of upcoming renewals */
  count: number;
  /** Days until nearest renewal */
  daysUntil?: number;
}

export const RenewalBadge: React.FC<RenewalBadgeProps> = ({
  count,
  daysUntil,
}) => {
  const colors = useThemeColors();

  if (count === 0) {
    return null;
  }

  const urgency = daysUntil !== undefined ? getRenewalUrgency(daysUntil) : 'info';
  const badgeColor = urgency === 'urgent' ? colors.error :
                     urgency === 'warning' ? colors.warning : colors.primary;

  return (
    <View style={[styles.badge, { backgroundColor: badgeColor }]}>
      <Text variant="caption" weight="semiBold" style={{ color: '#FFFFFF' }}>
        {count}
      </Text>
    </View>
  );
};

// =============================================================================
// RENEWAL COUNTDOWN
// =============================================================================

export interface RenewalCountdownProps {
  /** Days until renewal */
  daysUntil: number;
  /** Show as pill */
  pill?: boolean;
}

export const RenewalCountdown: React.FC<RenewalCountdownProps> = ({
  daysUntil,
  pill = false,
}) => {
  const colors = useThemeColors();

  const urgency = getRenewalUrgency(daysUntil);
  const textColor = urgency === 'urgent' ? colors.error :
                    urgency === 'warning' ? colors.warning : colors.textMuted;

  let label: string;
  if (daysUntil < 0) {
    label = `${Math.abs(daysUntil)}d overdue`;
  } else if (daysUntil === 0) {
    label = 'Today';
  } else if (daysUntil === 1) {
    label = 'Tomorrow';
  } else {
    label = `${daysUntil}d`;
  }

  if (pill) {
    const pillBg = urgency === 'urgent' ? colors.errorLight :
                   urgency === 'warning' ? colors.warningLight : colors.backgroundSecondary;

    return (
      <View style={[styles.pill, { backgroundColor: pillBg }]}>
        <Text variant="caption" weight="medium" style={{ color: textColor }}>
          {label}
        </Text>
      </View>
    );
  }

  return (
    <Text variant="caption" style={{ color: textColor }}>
      {label}
    </Text>
  );
};

// =============================================================================
// STYLES
// =============================================================================

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[3],
    marginHorizontal: spacing[4],
    marginBottom: spacing[3],
    borderRadius: borderRadius.lg,
    borderWidth: 1,
  },
  containerCompact: {
    paddingVertical: spacing[2],
    paddingHorizontal: spacing[3],
  },
  iconContainer: {
    marginRight: spacing[3],
  },
  content: {
    flex: 1,
  },
  dismissButton: {
    padding: spacing[2],
    marginRight: -spacing[2],
  },
  // Badge
  badge: {
    minWidth: 20,
    height: 20,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 6,
  },
  // Pill
  pill: {
    paddingHorizontal: spacing[2],
    paddingVertical: spacing[1],
    borderRadius: borderRadius.full,
  },
});

// =============================================================================
// DEFAULT EXPORT
// =============================================================================

export default RenewalAlert;
