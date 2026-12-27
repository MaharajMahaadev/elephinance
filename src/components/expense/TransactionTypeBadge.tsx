/**
 * TransactionTypeBadge Component
 * Badge indicating Expense or Income transaction type
 */

import React from 'react';
import {
  IconArrowUpRight,
  IconArrowDownLeft,
  IconArrowsExchange,
} from '@tabler/icons-react-native';
import { Badge, BadgeColor } from '../ui/Badge';
import { useThemeColors } from '../../theme';
import type { TransactionType } from '../../types';

// =============================================================================
// TYPES
// =============================================================================

export interface TransactionTypeBadgeProps {
  /** Transaction type to display */
  type: TransactionType;
  /** Badge size */
  size?: 'sm' | 'md';
  /** Show icon only (no label) */
  iconOnly?: boolean;
  /** Use abbreviated label */
  abbreviated?: boolean;
}

// =============================================================================
// TRANSACTION TYPE CONFIG
// =============================================================================

interface TransactionTypeConfig {
  label: string;
  abbreviation: string;
  color: BadgeColor;
  icon: React.ComponentType<{ size: number; color: string; strokeWidth?: number }>;
}

const TRANSACTION_TYPE_CONFIG: Record<TransactionType, TransactionTypeConfig> = {
  expense: {
    label: 'Expense',
    abbreviation: 'Exp',
    color: 'expense',
    icon: IconArrowUpRight,
  },
  income: {
    label: 'Income',
    abbreviation: 'Inc',
    color: 'income',
    icon: IconArrowDownLeft,
  },
  transfer: {
    label: 'Transfer',
    abbreviation: 'Txf',
    color: 'info',
    icon: IconArrowsExchange,
  },
};

// =============================================================================
// COMPONENT
// =============================================================================

export const TransactionTypeBadge: React.FC<TransactionTypeBadgeProps> = ({
  type,
  size = 'sm',
  iconOnly = false,
  abbreviated = true,
}) => {
  const colors = useThemeColors();
  const config = TRANSACTION_TYPE_CONFIG[type] || TRANSACTION_TYPE_CONFIG.expense;
  const IconComponent = config.icon;

  const iconSize = size === 'sm' ? 12 : 14;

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

  const label = abbreviated ? config.abbreviation : config.label;

  return (
    <Badge variant="soft" color={config.color} size={size}>
      {label}
    </Badge>
  );
};

// =============================================================================
// HELPER EXPORTS
// =============================================================================

/**
 * Get display label for a transaction type
 */
export const getTransactionTypeLabel = (type: TransactionType): string => {
  return TRANSACTION_TYPE_CONFIG[type]?.label || 'Expense';
};

/**
 * Get abbreviation for a transaction type
 */
export const getTransactionTypeAbbr = (type: TransactionType): string => {
  return TRANSACTION_TYPE_CONFIG[type]?.abbreviation || 'Exp';
};

/**
 * Get color for a transaction type
 */
export const getTransactionTypeColor = (type: TransactionType): BadgeColor => {
  return TRANSACTION_TYPE_CONFIG[type]?.color || 'expense';
};

// =============================================================================
// DEFAULT EXPORT
// =============================================================================

export default TransactionTypeBadge;
