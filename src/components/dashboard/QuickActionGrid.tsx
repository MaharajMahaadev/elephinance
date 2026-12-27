/**
 * QuickActionGrid Component
 * Grid of quick action buttons for common tasks
 */

import React, { useCallback } from 'react';
import {
  View,
  Pressable,
  StyleSheet,
  ViewStyle,
} from 'react-native';
import {
  IconCash,
  IconWallet,
  IconArrowsExchange,
  IconChartBar,
} from '@tabler/icons-react-native';
import { useThemeColors } from '../../theme';
import { spacing, borderRadius } from '../../theme/tokens';
import { Text } from '../ui/Text';

// =============================================================================
// TYPES
// =============================================================================

export interface QuickAction {
  /** Unique identifier */
  id: string;
  /** Display label */
  label: string;
  /** Icon component */
  icon: React.ComponentType<{ size?: number; color?: string; strokeWidth?: number }>;
  /** Action color (optional) */
  color?: string;
  /** Whether action is disabled */
  disabled?: boolean;
}

export interface QuickActionGridProps {
  /** Array of quick actions to display */
  actions: QuickAction[];
  /** Callback when an action is pressed */
  onActionPress: (actionId: string) => void;
  /** Number of columns (default: 4) */
  columns?: number;
  /** Custom container style */
  style?: ViewStyle;
}

// =============================================================================
// DEFAULT ACTIONS
// =============================================================================

export const DEFAULT_QUICK_ACTIONS: QuickAction[] = [
  { id: 'add_expense', label: 'Add Expense', icon: IconCash },
  { id: 'add_income', label: 'Add Income', icon: IconWallet },
  { id: 'transfer', label: 'Transfer', icon: IconArrowsExchange },
  { id: 'analytics', label: 'Analytics', icon: IconChartBar },
];

// =============================================================================
// SUB-COMPONENTS
// =============================================================================

interface QuickActionButtonProps {
  action: QuickAction;
  onPress: () => void;
  width: number;
}

const QuickActionButton: React.FC<QuickActionButtonProps> = ({
  action,
  onPress,
  width,
}) => {
  const colors = useThemeColors();
  const IconComponent = action.icon;

  return (
    <Pressable
      onPress={onPress}
      disabled={action.disabled}
      style={({ pressed }) => [
        styles.actionButton,
        {
          width,
          backgroundColor: colors.card,
          opacity: action.disabled ? 0.5 : pressed ? 0.8 : 1,
        },
      ]}
    >
      <View
        style={[
          styles.iconContainer,
          {
            backgroundColor: action.color
              ? `${action.color}20`
              : colors.primaryLight,
          },
        ]}
      >
        <IconComponent size={22} color={action.color || colors.primary} strokeWidth={1.5} />
      </View>
      <Text
        variant="caption"
        weight="medium"
        color="secondary"
        numberOfLines={1}
        style={styles.label}
      >
        {action.label}
      </Text>
    </Pressable>
  );
};

// =============================================================================
// MAIN COMPONENT
// =============================================================================

export const QuickActionGrid: React.FC<QuickActionGridProps> = ({
  actions,
  onActionPress,
  columns = 4,
  style,
}) => {
  const handlePress = useCallback(
    (actionId: string) => {
      onActionPress(actionId);
    },
    [onActionPress]
  );

  // Calculate button width based on columns
  // Account for gaps and padding
  const gap = spacing[3];
  const totalGaps = (columns - 1) * gap;
  const buttonWidth = `${(100 - (totalGaps / 3.5)) / columns}%`;

  return (
    <View style={[styles.container, style]}>
      <View style={styles.grid}>
        {actions.map((action) => (
          <View
            key={action.id}
            style={[styles.gridItem, { width: buttonWidth as any }]}
          >
            <QuickActionButton
              action={action}
              onPress={() => handlePress(action.id)}
              width={100}
            />
          </View>
        ))}
      </View>
    </View>
  );
};

// =============================================================================
// HORIZONTAL VARIANT
// =============================================================================

export interface QuickActionRowProps {
  /** Array of quick actions to display */
  actions: QuickAction[];
  /** Callback when an action is pressed */
  onActionPress: (actionId: string) => void;
  /** Custom container style */
  style?: ViewStyle;
}

export const QuickActionRow: React.FC<QuickActionRowProps> = ({
  actions,
  onActionPress,
  style,
}) => {
  const colors = useThemeColors();

  return (
    <View style={[styles.rowContainer, style]}>
      {actions.map((action, index) => {
        const IconComponent = action.icon;
        return (
          <Pressable
            key={action.id}
            onPress={() => onActionPress(action.id)}
            disabled={action.disabled}
            style={({ pressed }) => [
              styles.rowButton,
              {
                backgroundColor: colors.card,
                opacity: action.disabled ? 0.5 : pressed ? 0.8 : 1,
                marginLeft: index > 0 ? spacing[3] : 0,
              },
            ]}
          >
            <View style={styles.rowIconContainer}>
              <IconComponent size={18} color={action.color || colors.primary} strokeWidth={1.5} />
            </View>
            <Text
              variant="bodySmall"
              weight="medium"
              numberOfLines={1}
              style={styles.rowLabel}
            >
              {action.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
};

// =============================================================================
// COMPACT VARIANT (Chips)
// =============================================================================

export interface QuickActionChipsProps {
  /** Array of quick actions to display */
  actions: QuickAction[];
  /** Callback when an action is pressed */
  onActionPress: (actionId: string) => void;
  /** Custom container style */
  style?: ViewStyle;
}

export const QuickActionChips: React.FC<QuickActionChipsProps> = ({
  actions,
  onActionPress,
  style,
}) => {
  const colors = useThemeColors();

  return (
    <View style={[styles.chipsContainer, style]}>
      {actions.map((action, index) => {
        const IconComponent = action.icon;
        return (
          <Pressable
            key={action.id}
            onPress={() => onActionPress(action.id)}
            disabled={action.disabled}
            style={({ pressed }) => [
              styles.chip,
              {
                backgroundColor: colors.card,
                borderColor: colors.border,
                opacity: action.disabled ? 0.5 : pressed ? 0.8 : 1,
                marginLeft: index > 0 ? spacing[2] : 0,
              },
            ]}
          >
            <View style={styles.chipIconContainer}>
              <IconComponent size={14} color={action.color || colors.primary} strokeWidth={1.5} />
            </View>
            <Text
              variant="bodySmall"
              weight="medium"
              numberOfLines={1}
            >
              {action.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
};

// =============================================================================
// STYLES
// =============================================================================

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -spacing[1.5],
  },
  gridItem: {
    paddingHorizontal: spacing[1.5],
    marginBottom: spacing[3],
  },
  actionButton: {
    alignItems: 'center',
    paddingVertical: spacing[3],
    paddingHorizontal: spacing[2],
    borderRadius: borderRadius.lg,
  },
  iconContainer: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing[2],
  },
  label: {
    textAlign: 'center',
  },
  // Row variant
  rowContainer: {
    flexDirection: 'row',
  },
  rowButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing[3],
    paddingHorizontal: spacing[3],
    borderRadius: borderRadius.lg,
  },
  rowIconContainer: {
    marginRight: spacing[2],
  },
  rowLabel: {
    flexShrink: 1,
  },
  // Chips variant
  chipsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing[2],
    paddingHorizontal: spacing[3],
    borderRadius: borderRadius.full,
    borderWidth: 1,
  },
  chipIconContainer: {
    marginRight: spacing[1.5],
  },
});

// =============================================================================
// DEFAULT EXPORT
// =============================================================================

export default QuickActionGrid;
