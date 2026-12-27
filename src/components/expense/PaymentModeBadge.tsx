/**
 * PaymentModeBadge Component
 * Professional styled badge for payment method display
 */

import React, { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import {
  IconCash,
  IconDeviceMobile,
  IconCreditCard,
  IconBuildingBank,
  IconWallet,
  IconReceipt,
  IconRepeat,
  IconDots,
} from '@tabler/icons-react-native';
import { Badge, BadgeColor } from '../ui/Badge';
import { useThemeColors } from '../../theme';
import type { PaymentMethod } from '../../types';

// =============================================================================
// TYPES
// =============================================================================

export interface PaymentModeBadgeProps {
  /** Payment method to display */
  method: PaymentMethod;
  /** Badge size */
  size?: 'sm' | 'md';
  /** Show icon only (no label) */
  iconOnly?: boolean;
}

// =============================================================================
// PAYMENT METHOD CONFIG
// =============================================================================

interface PaymentMethodConfig {
  label: string;
  shortLabel: string;
  color: BadgeColor;
  icon: React.ComponentType<{ size: number; color: string; strokeWidth?: number }>;
}

const PAYMENT_METHOD_CONFIG: Record<PaymentMethod, PaymentMethodConfig> = {
  cash: {
    label: 'Cash',
    shortLabel: 'Cash',
    color: 'warning',
    icon: IconCash,
  },
  upi: {
    label: 'UPI',
    shortLabel: 'UPI',
    color: 'info',
    icon: IconDeviceMobile,
  },
  card: {
    label: 'Card',
    shortLabel: 'Card',
    color: 'primary',
    icon: IconCreditCard,
  },
  debit_card: {
    label: 'Debit Card',
    shortLabel: 'Debit',
    color: 'success',
    icon: IconCreditCard,
  },
  credit_card: {
    label: 'Credit Card',
    shortLabel: 'Credit',
    color: 'error',
    icon: IconCreditCard,
  },
  bank_transfer: {
    label: 'Bank Transfer',
    shortLabel: 'Bank',
    color: 'primary',
    icon: IconBuildingBank,
  },
  neft: {
    label: 'NEFT',
    shortLabel: 'NEFT',
    color: 'primary',
    icon: IconBuildingBank,
  },
  rtgs: {
    label: 'RTGS',
    shortLabel: 'RTGS',
    color: 'primary',
    icon: IconBuildingBank,
  },
  imps: {
    label: 'IMPS',
    shortLabel: 'IMPS',
    color: 'info',
    icon: IconBuildingBank,
  },
  wallet: {
    label: 'Wallet',
    shortLabel: 'Wallet',
    color: 'secondary',
    icon: IconWallet,
  },
  cheque: {
    label: 'Cheque',
    shortLabel: 'Cheque',
    color: 'secondary',
    icon: IconReceipt,
  },
  auto_debit: {
    label: 'Auto Debit',
    shortLabel: 'Auto',
    color: 'warning',
    icon: IconRepeat,
  },
  other: {
    label: 'Other',
    shortLabel: 'Other',
    color: 'secondary',
    icon: IconDots,
  },
};

// =============================================================================
// COMPONENT
// =============================================================================

export const PaymentModeBadge: React.FC<PaymentModeBadgeProps> = ({
  method,
  size = 'sm',
  iconOnly = false,
}) => {
  const colors = useThemeColors();
  const config = PAYMENT_METHOD_CONFIG[method] || PAYMENT_METHOD_CONFIG.other;
  const IconComponent = config.icon;

  const iconSize = size === 'sm' ? 12 : 14;

  const content = useMemo(() => {
    if (iconOnly) {
      return (
        <IconComponent
          size={iconSize}
          color={colors[config.color] || colors.text}
          strokeWidth={2}
        />
      );
    }

    return (
      <View style={styles.content}>
        <IconComponent
          size={iconSize}
          color={colors[config.color] || colors.text}
          strokeWidth={2}
        />
        <View style={styles.labelContainer}>
          {config.shortLabel}
        </View>
      </View>
    );
  }, [iconOnly, iconSize, colors, config, IconComponent]);

  if (iconOnly) {
    return (
      <Badge variant="soft" color={config.color} size={size}>
        <IconComponent
          size={iconSize}
          color={colors[config.color] || colors.text}
          strokeWidth={2}
        />
      </Badge>
    );
  }

  return (
    <Badge variant="soft" color={config.color} size={size}>
      {config.shortLabel}
    </Badge>
  );
};

// =============================================================================
// STYLES
// =============================================================================

const styles = StyleSheet.create({
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  labelContainer: {
    marginLeft: 2,
  },
});

// =============================================================================
// HELPER EXPORTS
// =============================================================================

/**
 * Get display label for a payment method
 */
export const getPaymentMethodLabel = (method: PaymentMethod): string => {
  return PAYMENT_METHOD_CONFIG[method]?.label || 'Other';
};

/**
 * Get short label for a payment method
 */
export const getPaymentMethodShortLabel = (method: PaymentMethod): string => {
  return PAYMENT_METHOD_CONFIG[method]?.shortLabel || 'Other';
};

/**
 * Get color for a payment method
 */
export const getPaymentMethodColor = (method: PaymentMethod): BadgeColor => {
  return PAYMENT_METHOD_CONFIG[method]?.color || 'secondary';
};

// =============================================================================
// DEFAULT EXPORT
// =============================================================================

export default PaymentModeBadge;
